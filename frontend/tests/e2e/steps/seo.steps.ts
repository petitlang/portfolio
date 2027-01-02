import { expect } from "@playwright/test";
import { Then } from "../fixtures";

Then("the file mentions {string}", async ({ site }, text: string) => {
  expect(site.lastDownload?.body.toString("utf8")).toContain(text);
});

const meta = (property: string) => `head meta[property="${property}"]`;

Then("the file does not mention {string}", async ({ site }, text: string) => {
  expect(site.lastDownload?.body.toString("utf8")).not.toContain(text);
});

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

Then("the page description is {string}", async ({ page }, text: string) => {
  await expect(page.locator('head meta[name="description"]')).toHaveAttribute(
    "content",
    text,
  );
});

Then("the canonical address is {string}", async ({ page }, url: string) => {
  await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
    "href",
    url,
  );
});
