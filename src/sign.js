import "@fontsource-variable/manrope/wght.css";
import "./styles.css";
import "./sign.css";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import worker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import QRCode from "qrcode";
import { stamp } from "./stamp";
GlobalWorkerOptions.workerSrc = worker;
const $ = (id) => document.getElementById(id);
const token = location.hash.slice(1);
window.addEventListener("hashchange", () => location.reload());
const labels = new Map();
const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (walk.nextNode())
  if (walk.currentNode.data.includes("|"))
    labels.set(walk.currentNode, walk.currentNode.data);
let lang =
  new URLSearchParams(location.search).get("lang") ||
  (navigator.language.startsWith("en") ? "en" : "sk");
const t = (s) => s.split("|")[lang === "en" ? 1 : 0];
function language(l) {
  lang = l;
  document.documentElement.lang = l;
  for (const [node, label] of labels) node.data = t(label);
  for (const id of ["en", "sk"])
    $(id).setAttribute("aria-pressed", String(l === id));
  if (token) $("finish").textContent = t("Odoslať podpis|Submit signature");
}
language(lang);
for (const l of ["en", "sk"]) $(l).onclick = () => language(l);
let bytes,
  doc,
  name,
  key,
  job,
  timer,
  ink,
  view = 1,
  field = { page: 1, x: 0.55, y: 0.75, w: 0.3 };
const status = (s) => ($("status").textContent = t(s));
const show = (id, on = true) => ($(id).hidden = !on);
function run(fn) {
  return async (e) => {
    const button = e?.currentTarget;
    if (button) button.disabled = true;
    status("");
    try {
      await fn(e);
    } catch (err) {
      console.error(err.message);
      status(
        err.user ||
          "Operácia zlyhala. Skontrolujte súbor a dostupnosť servera.|Operation failed. Check the file and server connection.",
      );
    } finally {
      if (button) button.disabled = false;
    }
  };
}
async function api(path, options = {}) {
  const guest = path === "guest";
  if (!guest && !key) {
    $("auth").showModal();
    await new Promise((resolve) => ($("auth").onclose = resolve));
    if (!key) throw { user: "Zrušené|Cancelled" };
  }
  const r = await fetch("./api/" + path, {
    ...options,
    headers: {
      ...options.headers,
      ...(guest
        ? { "X-Invitation": token }
        : { Authorization: "Bearer " + key }),
    },
  });
  if (r.status === 401) {
    key = null;
    throw { user: "Nesprávny kľúč|Invalid key" };
  }
  if (r.status === 410)
    throw { user: "Odkaz už nie je platný.|This link is no longer valid." };
  if (!r.ok || r.headers.get("Content-Type")?.includes("text/html"))
    throw {
      user: "Potrebujete vlastný server PDF Tools. Skontrolujte prístup a veľkosť PDF (max. 20 MB).|Requires a PDF Tools server. Check access and PDF size (20 MB max).",
    };
  return r;
}
$("unlock").onclick = () => {
  key = $("key").value.trim();
  $("key").value = "";
  $("auth").close();
};
$("back").onclick = () => $("auth").close();
function place() {
  const box = $("box");
  field.x = Math.max(0, Math.min(1 - field.w, field.x));
  field.y = Math.max(0, Math.min(1 - field.w / 3, field.y));
  Object.assign(box.style, {
    left: field.x * 100 + "%",
    top: field.y * 100 + "%",
    width: field.w * 100 + "%",
    height: (field.w * 100) / 3 + "%",
  });
  show("box", field.page === view && job?.kind !== "pdf");
  box.style.visibility = job?.kind === "ink" ? "visible" : "";
  box.querySelector("img").hidden = !ink;
  box.querySelector("span").hidden = !!ink;
  if (ink) box.querySelector("img").src = ink;
  $("finish").disabled = !ink;
}
let rendering;
async function render() {
  const page = await doc.getPage(view);
  const viewport = page.getViewport({
    scale: 1500 / page.getViewport({ scale: 1 }).width,
  });
  const canvas = $("pdf");
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  rendering = page.render({ canvasContext: canvas.getContext("2d"), viewport });
  await rendering.promise;
  $("page").textContent = view + " / " + doc.numPages;
  if (!token && !job) field.page = view;
  place();
}
async function open(data, filename) {
  bytes = data;
  name = filename;
  doc = await getDocument({ data: bytes.slice(), isEvalSupported: false })
    .promise;
  view = field.page;
  await render();
  $("title").textContent = name;
  $("info").textContent = t(
    token
      ? "Skontrolujte dokument a podpíšte ho nižšie.|Review the document and sign below."
      : "PDF zostáva v prehliadači, kým nevytvoríte žiadosť.|The PDF stays in your browser until you create a request.",
  );
  show("start", false);
  show("work");
}
for (const [id, d] of [
  ["prev", -1],
  ["next", 1],
])
  $(id).onclick = run(async () => {
    if (view + d < 1 || view + d > doc.numPages) return;
    await rendering.promise;
    view += d;
    await render();
  });
const choose = run(async (file) =>
  open(new Uint8Array(await file.arrayBuffer()), file.name),
);
$("file").onchange = (e) => choose(e.target.files[0]);
$("drop").ondragover = (e) => e.preventDefault();
$("drop").ondrop = (e) => {
  e.preventDefault();
  choose(e.dataTransfer.files[0]);
};
$("size").oninput = (e) => {
  field.w = e.target.value / 100;
  place();
};
function move(e) {
  if (token || job) return;
  const b = $("sheet").getBoundingClientRect();
  field.x = (e.clientX - b.left) / b.width - field.w / 2;
  field.y = (e.clientY - b.top) / b.height - field.w / 6;
  place();
}
$("pdf").onclick = move;
$("box").onpointerdown = (e) => $("box").setPointerCapture(e.pointerId);
$("box").onpointermove = (e) => {
  if ($("box").hasPointerCapture(e.pointerId)) move(e);
};
$("box").onkeydown = (e) => {
  if (token || job || !e.key.startsWith("Arrow")) return;
  e.preventDefault();
  field.x += { ArrowRight: 0.01, ArrowLeft: -0.01 }[e.key] || 0;
  field.y += { ArrowDown: 0.01, ArrowUp: -0.01 }[e.key] || 0;
  place();
};
const pad = $("pad"),
  ctx = pad.getContext("2d");
function point(e) {
  const b = pad.getBoundingClientRect();
  return [
    ((e.clientX - b.left) * 900) / b.width,
    ((e.clientY - b.top) * 360) / b.height,
  ];
}
pad.onpointerdown = (e) => {
  pad.setPointerCapture(e.pointerId);
  ctx.beginPath();
  ctx.moveTo(...point(e));
  ctx.strokeStyle = "#142e69";
  ctx.lineWidth = 7;
  ctx.lineCap = ctx.lineJoin = "round";
};
pad.onpointermove = (e) => {
  if (!pad.hasPointerCapture(e.pointerId)) return;
  ctx.lineTo(...point(e));
  ctx.stroke();
};
function capture() {
  const pixels = ctx.getImageData(0, 0, 900, 360).data;
  let left = 900,
    right = 0,
    top = 360,
    bottom = 0;
  for (let i = 3; i < pixels.length; i += 4)
    if (pixels[i]) {
      const x = (i >> 2) % 900,
        y = Math.floor(i / 3600);
      left = Math.min(x, left);
      right = Math.max(x, right);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  if (right <= left || bottom <= top) ink = null;
  else {
    const cut = document.createElement("canvas");
    cut.width = right - left + 1;
    cut.height = bottom - top + 1;
    cut.getContext("2d").drawImage(pad, -left, -top);
    ink = cut.toDataURL();
  }
  place();
}
pad.onpointerup = capture;
$("clear").onclick = () => {
  ctx.clearRect(0, 0, 900, 360);
  capture();
  $("image").value = "";
};
$("png").onclick = () => $("image").click();
async function draw(blob) {
  const img = await createImageBitmap(blob);
  const s = Math.min(880 / img.width, 340 / img.height);
  ctx.clearRect(0, 0, 900, 360);
  ctx.drawImage(
    img,
    (900 - img.width * s) / 2,
    (360 - img.height * s) / 2,
    img.width * s,
    img.height * s,
  );
  img.close();
  capture();
}
$("image").onchange = run((e) => draw(e.target.files[0]));
function download(blob, filename) {
  const a = $("download");
  if (a.href) URL.revokeObjectURL(a.href);
  a.href = URL.createObjectURL(blob);
  a.download = "signed-" + filename;
  show("download");
  a.click();
}
$("finish").onclick = run(async () => {
  const png = Uint8Array.from(atob(ink.split(",")[1]), (c) => c.charCodeAt(0));
  if (!token)
    return download(
      new Blob([await stamp(bytes, field, png)], { type: "application/pdf" }),
      name,
    );
  const r = await api("guest", {
    method: "POST",
    body: png,
    headers: { "Content-Type": "image/png" },
  });
  show("work", false);
  show("info", false);
  status("Podpis bol odoslaný.|Signature submitted.");
  if (bytes) download(await r.blob(), name);
});
async function historyList() {
  const rows = await (await api("owner")).json();
  $("list").replaceChildren();
  if (!rows.length)
    $("list").textContent = t("Zatiaľ žiadne žiadosti.|No requests yet.");
  for (const row of rows) {
    const div = document.createElement("div");
    div.className = "row";
    const label = document.createElement("span");
    label.textContent =
      row.name +
      " · " +
      t(row.done ? "Podpísané|Signed" : "Čaká na podpis|Pending");
    div.append(label);
    const button = document.createElement("button");
    button.textContent = t(row.done ? "Stiahnuť|Download" : "Obnoviť|Refresh");
    button.onclick = run(async () =>
      row.done
        ? download(await (await api("owner/" + row.id)).blob(), row.name)
        : historyList(),
    );
    const remove = document.createElement("button");
    remove.textContent = t("Odstrániť|Delete");
    remove.onclick = run(async () => {
      if (confirm(t("Odstrániť dokument a odkaz?|Delete document and link?"))) {
        await api("owner/" + row.id, { method: "DELETE" });
        if (job?.id === row.id) restore();
        await historyList();
      }
    });
    div.append(button, remove);
    $("list").append(div);
  }
}
$("refresh").onclick = run(historyList);
function restore() {
  clearTimeout(timer);
  $("info").textContent = t(
    "Ďalší podpis môžete pridať lokálne.|You can add a signature locally.",
  );
  job = null;
  show("share", false);
  show("position");
  show("modes");
  show("ink");
  field.page = view;
  place();
}
async function poll(current) {
  if (job !== current) return;
  if (Date.now() > current.expires) {
    restore();
    status("Platnosť odkazu vypršala.|Link expired.");
    return;
  }
  const r = await api("owner/" + current.id);
  if (job !== current) return;
  if (r.status === 204) {
    timer = setTimeout(
      run(() => poll(current)),
      2500,
    );
    return;
  }
  restore();
  if (current.kind === "ink") {
    await draw(await r.blob());
    await api("owner/" + current.id, { method: "DELETE" });
    $("finish").className = "primary";
    $("finish").scrollIntoView({ block: "nearest" });
    status(
      "Podpis prijatý. Stiahnite PDF.|Signature received. Download the PDF.",
    );
  } else {
    await historyList();
    $("history").scrollIntoView({ block: "nearest" });
    status(
      "Dokument je podpísaný. Stiahnite ho v žiadostiach.|Signed. Download the file under requests.",
    );
  }
}
async function share(kind) {
  const pdf = kind === "pdf";
  if (pdf && !$("days").reportValidity()) return;
  const r = await api("owner/" + kind, {
    method: "POST",
    body: pdf ? bytes : null,
    headers: pdf
      ? {
          "Content-Type": "application/pdf",
          "X-Days": $("days").value,
          "X-Field": JSON.stringify(field),
          "X-Name": encodeURIComponent(name),
        }
      : {},
  });
  job = { ...(await r.json()), kind };
  const url = new URL("sign.html?lang=" + lang, location.href);
  url.hash = job.token;
  $("url").value = url.href;
  $("qr").src = await QRCode.toDataURL(url.href, { margin: 2, width: 320 });
  $("expiry").textContent =
    t("Odkaz platí do |Link expires ") +
    new Date(job.expires).toLocaleString(lang);
  $("mode").textContent = pdf ? "Offline sign" : "Online sign";
  $("hint").textContent = t(
    pdf
      ? "Pošlite odkaz príjemcovi. Počítač môžete vypnúť.|Share this link with the signer. You can turn off your computer."
      : "Naskenujte QR kód mobilom. Nezatvárajte túto stránku. Podpis sa prenesie cez pamäť servera.|Scan with your phone. Keep this page open. The signature passes through server memory.",
  );
  $("info").textContent = t(
    pdf
      ? "PDF je uložené na vašom serveri.|Your PDF is stored on your server."
      : "PDF zostáva na tomto zariadení.|The PDF stays on this device.",
  );
  show("position", false);
  show("modes", false);
  show("ink", false);
  show("share");
  place();
  $("share").scrollIntoView({ block: "nearest" });
  if (pdf) await historyList();
  await poll(job);
}
$("request").onclick = run(() => share("pdf"));
$("phone").onclick = run(() => share("ink"));
$("copy").onclick = run(async () => {
  $("url").select();
  await navigator.clipboard.writeText($("url").value);
  status("Skopírované|Copied");
});
$("cancel").onclick = run(async () => {
  await api("owner/" + job.id, { method: "DELETE" });
  restore();
  await historyList();
});
if (!token) {
  show("start");
  const hosted = !!document.documentElement.dataset.server;
  show("history", hosted);
  show("modes", hosted);
  if (!hosted)
    $("info").textContent = t(
      "Podpíšte PDF priamo v prehliadači.|Sign this PDF in your browser.",
    );
} else {
  for (const id of ["tabs", "position", "modes", "reset", "info"])
    show(id, false);
  $("finish").className = "primary";
  $("title").textContent = t("Žiadosť o podpis|Signature request");
  run(async () => {
    const r = await api("guest");
    if (r.status === 204) {
      $("title").textContent = "Online sign";
      $("work").className = "mobile";
      show("viewer", false);
      show("work");
      $("info").textContent = t(
        "Na počítač odošlete iba obrázok podpisu.|Send only a signature image to your computer.",
      );
      show("info");
    } else {
      field = JSON.parse(r.headers.get("X-Field"));
      await open(
        new Uint8Array(await r.arrayBuffer()),
        decodeURIComponent(r.headers.get("X-Name")),
      );
      show("info");
    }
  })();
}
