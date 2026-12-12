import { expect } from "@playwright/test";
import { Then } from "../fixtures";

Then("the file mentions {string}", async ({ site }, text: string) => {
  expect(site.lastDownload?.body.toString("utf8")).toContain(text);
});

const meta = (property: string) => `head meta[property="${property}"]`;

Then("the link preview is titled {string}", async ({ page }, title: string) => {
  await expect(page.locator(meta("og:title"))).toHaveAttribute(
    "content",
    title,
  );
});

Then("the link preview has a description", async ({ page }) => {
  await expect(page.locator(meta("og:description"))).toHaveAttribute(
    "content",
    /\S{10,}/,
  );
});

Then("the link preview image is {string}", async ({ page }, url: string) => {
  await expect(page.locator(meta("og:image"))).toHaveAttribute("content", url);
});

Then("the link preview address is {string}", async ({ page }, url: string) => {
  await expect(page.locator(meta("og:url"))).toHaveAttribute("content", url);
});
