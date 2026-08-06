import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { formatBytes, isPdfFile, mergePdfFiles, moveInArray, normalizeFilename } from "../src/merge.js";

async function makePdf(pageCount) {
  const document = await PDFDocument.create();
  for (let index = 0; index < pageCount; index += 1) document.addPage([300, 400]);
  return new File([await document.save()], `sample-${pageCount}.pdf`, { type: "application/pdf" });
}

describe("PDF utilities", () => {
  it("recognizes PDFs by MIME type or extension", () => {
    expect(isPdfFile(new File([], "one.bin", { type: "application/pdf" }))).toBe(true);
    expect(isPdfFile(new File([], "two.PDF"))).toBe(true);
    expect(isPdfFile(new File([], "image.png", { type: "image/png" }))).toBe(false);
  });

  it("normalizes safe output names", () => {
    expect(normalizeFilename("joined")).toBe("joined.pdf");
    expect(normalizeFilename("a:b?.pdf")).toBe("a-b-.pdf");
    expect(normalizeFilename("", "fallback.pdf")).toBe("fallback.pdf");
  });

  it("formats file size for both locales", () => {
    expect(formatBytes(1536, "en")).toBe("1.5 KB");
    expect(formatBytes(1536, "sk")).toContain("1,5");
  });

  it("moves an item without mutating the source", () => {
    const source = ["a", "b", "c"];
    expect(moveInArray(source, 2, 0)).toEqual(["c", "a", "b"]);
    expect(source).toEqual(["a", "b", "c"]);
  });

  it("merges PDFs in the requested order", async () => {
    const result = await mergePdfFiles([await makePdf(1), await makePdf(2)]);
    const merged = await PDFDocument.load(result);
    expect(merged.getPageCount()).toBe(3);
  });
});
