import { PDFDocument, degrees } from "pdf-lib";

export async function inspect(bytes, field) {
  const doc = await PDFDocument.load(bytes);
  const { page, x, y, w } = field;
  if (
    !Number.isInteger(page) ||
    page < 1 ||
    page > doc.getPageCount() ||
    ![x, y, w].every(Number.isFinite) ||
    w < 0.1 ||
    w > 0.65 ||
    x < 0 ||
    y < 0 ||
    x + w > 1.00001 ||
    y + w / 3 > 1.00001
  )
    throw Error("Invalid placement");
  return doc;
}

export async function stamp(bytes, field, png) {
  const doc = await inspect(bytes, field);
  const page = doc.getPage(field.page - 1);
  const image = await doc.embedPng(png);
  const { x, y, width: W, height: H } = page.getCropBox();
  const angle = ((page.getRotation().angle % 360) + 360) % 360;
  const [vw, vh] = angle % 180 ? [H, W] : [W, H];
  const bw = field.w * vw,
    bh = (field.w * vh) / 3;
  const { width, height } = image.scaleToFit(bw, bh);
  // Bottom-left of the centered signature in the rotated, top-down preview.
  const u = field.x * vw + (bw - width) / 2,
    v = field.y * vh + (bh + height) / 2;
  const [dx, dy] = {
    0: [u, H - v],
    90: [v, u],
    180: [W - u, v],
    270: [W - v, H - u],
  }[angle];
  page.drawImage(image, {
    x: x + dx,
    y: y + dy,
    width,
    height,
    rotate: degrees(angle),
  });
  return doc.save();
}
