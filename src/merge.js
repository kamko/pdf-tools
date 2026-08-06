import { PDFDocument } from "pdf-lib";

export function isPdfFile(file) {
  return file?.type === "application/pdf" || file?.name?.toLowerCase().endsWith(".pdf");
}
export function formatBytes(bytes, locale = "sk") {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** index;
  return `${new Intl.NumberFormat(locale === "sk" ? "sk-SK" : "en-US", {
    maximumFractionDigits: index === 0 ? 0 : 1,
  }).format(value)} ${units[index]}`;
}

export function normalizeFilename(value, fallback = "merged.pdf") {
  const cleaned = String(value ?? "")
    .replace(/[\\/:*?"<>|\u0000-\u001F]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
  const name = cleaned || fallback;
  return name.toLowerCase().endsWith(".pdf") ? name : `${name}.pdf`;
}

export async function getPdfPageCount(file) {
  const document = await PDFDocument.load(await file.arrayBuffer());
  return document.getPageCount();
}

export async function mergePdfFiles(files, onProgress = () => {}) {
  if (!files.length) throw new Error("NO_FILES");

  const merged = await PDFDocument.create();

  for (let index = 0; index < files.length; index += 1) {
    const source = await PDFDocument.load(await files[index].arrayBuffer());
    const pages = await merged.copyPages(source, source.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
    onProgress(index + 1, files.length);
  }

  return merged.save({ useObjectStreams: true });
}

export function moveInArray(items, fromIndex, toIndex) {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return [...items];
  }
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}
