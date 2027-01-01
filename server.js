import express from "express";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, createHash, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { PNG } from "pngjs";
import { inspect, stamp } from "./src/stamp.js";

const {
  OWNER_KEY,
  DATA_DIR: dir = "./data",
  S3_BUCKET: Bucket,
  S3_ENDPOINT: endpoint,
  PORT = 8080,
} = process.env;
if (!OWNER_KEY || OWNER_KEY.length < 24)
  throw Error("Set OWNER_KEY to at least 24 random characters");
await mkdir(dir, { recursive: true });
const db = new DatabaseSync(dir + "/requests.sqlite");
db.exec(
  "CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY, token TEXT UNIQUE, kind TEXT, name TEXT, field TEXT, expires INTEGER, done INTEGER DEFAULT 0)",
);
const sql = (s) => db.prepare(s);
const s3 =
  Bucket &&
  new S3Client({
    endpoint,
    forcePathStyle: true,
    requestChecksumCalculation: "WHEN_REQUIRED",
  });
async function store(Key, Body) {
  if (!s3) return writeFile(dir + "/" + Key, Body);
  return s3.send(new PutObjectCommand({ Bucket, Key, Body }));
}
async function load(Key) {
  if (!s3) return readFile(dir + "/" + Key);
  const result = await s3.send(new GetObjectCommand({ Bucket, Key }));
  return Buffer.from(await result.Body.transformToByteArray());
}
async function erase(id) {
  transfers.delete(id);
  if (sql("SELECT kind FROM jobs WHERE id=?").get(id)?.kind === "pdf")
    for (const Key of [id, id + ".signed"]) {
      if (s3) await s3.send(new DeleteObjectCommand({ Bucket, Key }));
      else await rm(dir + "/" + Key, { force: true });
    }
  sql("DELETE FROM jobs WHERE id=?").run(id);
}
setInterval(async () => {
  for (const { id } of sql("SELECT id FROM jobs WHERE expires<=?").all(
    Date.now(),
  )) {
    if (!busy.has(id)) await erase(id).catch((e) => console.error(e.name));
  }
}, 60000).unref();
const hash = (s) => createHash("sha256").update(s).digest();
const random = () => randomBytes(32).toString("hex");
const busy = new Set();
const transfers = new Map();
sql("DELETE FROM jobs WHERE kind='ink'").run();
const app = express();
app.use((req, res, next) => {
  res.set({
    "Referrer-Policy": "no-referrer",
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store",
  });
  next();
});
app.use("/api/owner", (req, res, next) => {
  if (
    !timingSafeEqual(
      hash(req.headers.authorization || ""),
      hash("Bearer " + OWNER_KEY),
    )
  )
    return res.sendStatus(401);
  next();
});
app.get("/api/owner", (req, res) =>
  res.json(
    sql(
      "SELECT id,name,expires,done FROM jobs WHERE kind='pdf' AND expires>? ORDER BY expires DESC",
    ).all(Date.now()),
  ),
);
app.post(
  "/api/owner/:kind",
  express.raw({ type: "application/pdf", limit: "20mb" }),
  async (req, res) => {
    const { kind } = req.params;
    if (!["pdf", "ink"].includes(kind)) return res.sendStatus(400);
    const id = random(),
      token = random();
    const field = req.get("X-Field") || "{}";
    const name = decodeURIComponent(req.get("X-Name") || "").slice(0, 160);
    const days = Number(req.get("X-Days") || 7);
    if (!Number.isInteger(days) || days < 1 || days > 30)
      return res.sendStatus(400);
    if (kind === "pdf") {
      await inspect(req.body, JSON.parse(field));
      await store(id, req.body);
    }
    const expires = Date.now() + (kind === "pdf" ? days * 86400000 : 300000);
    sql(
      "INSERT INTO jobs(id,token,kind,name,field,expires) VALUES (?,?,?,?,?,?)",
    ).run(id, hash(token).toString("hex"), kind, name, field, expires);
    res.json({ id, token, expires });
  },
);
app.get("/api/owner/:id", async (req, res) => {
  const job = sql("SELECT * FROM jobs WHERE id=? AND expires>?").get(
    req.params.id,
    Date.now(),
  );
  if (!job) return res.sendStatus(410);
  if (!job.done) return res.status(204).end();
  if (job.kind === "ink") {
    const ink = transfers.get(job.id);
    if (!ink) return res.sendStatus(410);
    return res.type("png").send(ink);
  }
  res.type("pdf").send(await load(job.id + ".signed"));
});
app.delete("/api/owner/:id", async (req, res) => {
  const { id } = req.params;
  if (!sql("SELECT id FROM jobs WHERE id=?").get(id))
    return res.sendStatus(404);
  if (busy.has(id)) return res.sendStatus(409);
  sql("UPDATE jobs SET expires=0 WHERE id=?").run(id);
  await erase(id);
  res.status(204).end();
});
app.use("/api/guest", (req, res, next) => {
  const token = hash(req.get("X-Invitation") || "").toString("hex");
  req.job = sql(
    "SELECT * FROM jobs WHERE token=? AND expires>? AND done=0",
  ).get(token, Date.now());
  if (!req.job) return res.sendStatus(410);
  next();
});
app.get("/api/guest", async (req, res) => {
  const { id, field, kind, name } = req.job;
  if (kind === "ink") return res.status(204).end();
  res
    .set({ "X-Field": field, "X-Name": encodeURIComponent(name) })
    .type("pdf")
    .send(await load(id));
});
app.post(
  "/api/guest",
  express.raw({ type: "image/png", limit: "1mb" }),
  async (req, res) => {
    const { id, kind, field } = req.job;
    if (
      busy.has(id) ||
      !sql("SELECT id FROM jobs WHERE id=? AND done=0 AND expires>?").get(
        id,
        Date.now(),
      )
    )
      return res.sendStatus(410);
    busy.add(id);
    try {
      const b = req.body;
      if (b.readUInt32BE(16) > 1600 || b.readUInt32BE(20) > 800)
        return res.sendStatus(400);
      const img = PNG.sync.read(b);
      if (!img.data.some((v, i) => i % 4 === 3 && v > 0))
        return res.sendStatus(400);
      const ink = PNG.sync.write(img);
      const result =
        kind === "pdf"
          ? Buffer.from(await stamp(await load(id), JSON.parse(field), ink))
          : ink;
      if (kind === "ink") transfers.set(id, result);
      else await store(id + ".signed", result);
      sql("UPDATE jobs SET done=1 WHERE id=?").run(id);
      if (kind === "pdf") res.type("pdf").send(result);
      else res.status(204).end();
    } finally {
      busy.delete(id);
    }
  },
);
app.get("/sign.html", async (req, res) => {
  const html = await readFile("dist/sign.html", "utf8");
  res.type("html").send(html.replace("<html", '<html data-server="true"'));
});
app.use(express.static("dist"));
app.use((err, req, res, next) => {
  console.error(err.name);
  res.sendStatus(err.status || 400);
});
app.listen(PORT, process.env.HOST || "127.0.0.1", () =>
  console.log("PDF Tools listening on " + PORT),
);
