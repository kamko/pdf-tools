import { expect, test } from "vitest";
import { PDFDocument, degrees } from "pdf-lib";
import { PNG } from "pngjs";
import { stamp, inspect } from "../src/stamp.js";
const field = { x: 0.4, y: 0.5, w: 0.3, page: 1 };
test.each([0, 90, 180, 270])(
  "embeds a PNG on a cropped page rotated %i degrees",
  async (angle) => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([600, 800]);
    page.setRotation(degrees(angle));
    page.setCropBox(10, 20, 480, 600);
    doc.addPage();
    const png = new PNG({ width: 4, height: 2 });
    png.data.fill(255);
    const result = await PDFDocument.load(
      await stamp(await doc.save(), field, PNG.sync.write(png)),
    );
    expect(result.getPageCount()).toBe(2);
    expect(result.getPage(0).node.Contents()).toBeDefined();
    expect(result.getPage(1).node.Contents()).toBeUndefined();
  },
);
test("rejects invalid page and out-of-bounds placement", async () => {
  const doc = await PDFDocument.create();
  doc.addPage();
  const bytes = await doc.save();
  for (const bad of [{ x: -1 }, { x: 0.9 }, { y: 0.99 }, { w: 0 }, { page: 2 }])
    await expect(inspect(bytes, { ...field, ...bad })).rejects.toThrow(
      "Invalid placement",
    );
});
