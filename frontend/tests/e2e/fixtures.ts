import { test as base, createBdd } from "playwright-bdd";
import { HomePage } from "./pages/HomePage";
import { OpsPage } from "./pages/OpsPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { SitePage } from "./pages/SitePage";

type Pages = {
  site: SitePage;
  home: HomePage;
  projects: ProjectsPage;
  ops: OpsPage;
};

/**
 * Like the tutorial's UiTestBase: every scenario gets a fresh browser context
 * and page (Playwright's default), a trace (see playwright.config.ts), and
 * ready-made page objects.
 */
export const test = base.extend<Pages>({
  site: async ({ page }, use) => use(new SitePage(page)),
  home: async ({ page }, use) => use(new HomePage(page)),
  projects: async ({ page }, use) => use(new ProjectsPage(page)),
  ops: async ({ page }, use) => use(new OpsPage(page)),
});

export const { Given, When, Then } = createBdd(test);
