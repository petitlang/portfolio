import { expect } from "@playwright/test";
import { Then } from "../fixtures";

Then("the tab icon is the SVG {string}", async ({ tabIcons }, path: string) => {
  await expect(tabIcons.svgTabIcon).toHaveCount(1);
  const address = new URL(await tabIcons.address(tabIcons.svgTabIcon));
  expect(address.pathname).toBe(path);
});

Then(
  "the home-screen icon is a {int} by {int} PNG",
  async ({ tabIcons }, width: number, height: number) => {
    await expect(tabIcons.homeScreenIcon).toHaveCount(1);
    await expect(tabIcons.homeScreenIcon).toHaveAttribute("type", "image/png");
    await expect(tabIcons.homeScreenIcon).toHaveAttribute(
      "sizes",
      `${width}x${height}`,
    );
  },
);

Then(
  "every icon the page declares downloads as an image",
  async ({ tabIcons }) => {
    const links = await tabIcons.allIcons.all();
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      const address = await tabIcons.address(link);
      const response = await tabIcons.download(address);
      expect(response.status(), address).toBe(200);
      expect(response.headers()["content-type"], address).toMatch(/^image\//);
    }
  },
);
