import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { decodePng, isPng, readIco } from "./image-files";

// create-next-app's favicon.ico: the "N" the browser tab showed at first.
const NEXT_DEFAULT_FAVICON =
  "c28fdd2a4f31e2dc64f653962286da5c82a4cdfc518b242d32812c624e9a19a4";

const appFile = (name: string) => readFileSync(`src/app/${name}`);

describe("icon.svg, the drawing every icon is made from", () => {
  test("is drawn on a 32 by 32 grid", () => {
    const svg = appFile("icon.svg").toString("utf8");
    expect(svg).toMatch(/<svg\b[^>]*\bviewBox="0 0 32 32"/);
  });
});

describe("favicon.ico", () => {
  test("is no longer create-next-app's default", () => {
    const sha256 = createHash("sha256")
      .update(appFile("favicon.ico"))
      .digest("hex");
    expect(sha256).not.toBe(NEXT_DEFAULT_FAVICON);
  });

  test("holds 16, 32 and 48 pixel images, each a PNG of the size it states", () => {
    const images = readIco(appFile("favicon.ico"));
    expect(images.map((i) => i.width).sort((a, b) => a - b)).toEqual([
      16, 32, 48,
    ]);
    for (const { width, height, image } of images) {
      expect(isPng(image), `${width}x${height}`).toBe(true);
      const png = decodePng(image);
      expect([png.width, png.height]).toEqual([width, height]);
    }
  });

  test("keeps the rounded corners transparent around an opaque square", () => {
    for (const { width, image } of readIco(appFile("favicon.ico"))) {
      const png = decodePng(image);
      const last = width - 1;
      expect(png.alpha(0, 0), `${width}px corner`).toBe(0);
      expect(png.alpha(last, last), `${width}px corner`).toBe(0);
      expect(png.alpha(width >> 1, 1), `${width}px top edge`).toBe(255);
    }
  });
});

describe("apple-icon.png", () => {
  test("is a 180 by 180 PNG", () => {
    const png = decodePng(appFile("apple-icon.png"));
    expect([png.width, png.height]).toEqual([180, 180]);
  });

  test("fills its whole square: phones round the corners themselves", () => {
    const png = decodePng(appFile("apple-icon.png"));
    for (const [x, y] of [
      [0, 0],
      [179, 0],
      [0, 179],
      [179, 179],
    ]) {
      expect(png.alpha(x, y), `pixel ${x},${y}`).toBe(255);
    }
  });
});
