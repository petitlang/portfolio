// Draws the site's bitmap icons from src/app/icon.svg, the one drawing:
//   src/app/favicon.ico     16, 32 and 48 px PNGs, rounded corners transparent
//   src/app/apple-icon.png  180 px, square and opaque: phones round it themselves
// Run `pnpm icons` after changing icon.svg and commit what it writes.
// PW_CHANNEL=chrome draws with the installed Chrome instead of Playwright's.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const app = new URL("../src/app/", import.meta.url);
const svg = readFileSync(new URL("icon.svg", app), "utf8");

const browser = await chromium.launch({
  channel: process.env.PW_CHANNEL || undefined,
});
try {
  const page = await browser.newPage();

  /** icon.svg drawn on a size x size canvas, as PNG bytes. */
  const draw = async (size, { square = false } = {}) => {
    const dataUrl = await page.evaluate(
      async ({ svg, size, square }) => {
        const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
        const root = doc.documentElement;
        root.setAttribute("width", String(size));
        root.setAttribute("height", String(size));
        // The first rect is the background: square corners for phones.
        if (square) root.querySelector("rect").setAttribute("rx", "0");
        const image = new Image();
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
          new XMLSerializer().serializeToString(doc),
        )}`;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        canvas.getContext("2d").drawImage(image, 0, 0, size, size);
        return canvas.toDataURL("image/png");
      },
      { svg, size, square },
    );
    return Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
  };

  const favicon = [];
  for (const size of [16, 32, 48]) {
    favicon.push({ size, png: await draw(size) });
  }
  const appleIcon = await draw(180, { square: true });

  writeFileSync(new URL("favicon.ico", app), ico(favicon));
  writeFileSync(new URL("apple-icon.png", app), appleIcon);
  console.log(
    `make-icons: favicon.ico (${favicon.map((i) => i.size).join(", ")} px), apple-icon.png (180 px)`,
  );
} finally {
  await browser.close();
}

/**
 * An .ico file whose images are PNGs: a 6-byte header, a 16-byte directory
 * entry per image, then the PNG bytes one after another.
 */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // 1 = icon
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(size % 256, entry); // width, 0 means 256
    header.writeUInt8(size % 256, entry + 1); // height
    header.writeUInt8(0, entry + 2); // no palette
    header.writeUInt8(0, entry + 3); // reserved
    header.writeUInt16LE(1, entry + 4); // colour planes
    header.writeUInt16LE(32, entry + 6); // bits per pixel
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map((i) => i.png)]);
}
