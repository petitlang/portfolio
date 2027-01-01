import { test as base, createBdd } from "playwright-bdd";
import { AdminPage } from "./pages/AdminPage";
import { DemoLinksPage } from "./pages/DemoLinksPage";
import { HomePage } from "./pages/HomePage";
import { JournalPage } from "./pages/JournalPage";
import { OpsPage } from "./pages/OpsPage";
import { ProjectPage } from "./pages/ProjectPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { SitePage } from "./pages/SitePage";
import { TabIconsPage } from "./pages/TabIconsPage";

type Pages = {
  site: SitePage;
  home: HomePage;
  projects: ProjectsPage;
  journal: JournalPage;
  project: ProjectPage;
  ops: OpsPage;
  admin: AdminPage;
  demoLinks: DemoLinksPage;
  tabIcons: TabIconsPage;
  /** Cuts the site off from the real API; scenarios answer for it when they need to. */
  offlineApi: undefined;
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
  journal: async ({ page }, use) => use(new JournalPage(page)),
  project: async ({ page }, use) => use(new ProjectPage(page)),
  ops: async ({ page }, use) => use(new OpsPage(page)),
  admin: async ({ page }, use) => use(new AdminPage(page)),
  demoLinks: async ({ page }, use) => use(new DemoLinksPage(page)),
  tabIcons: async ({ page }, use) => use(new TabIconsPage(page)),
  offlineApi: [
    async ({ page }, use) => {
      await page.route("**/api/v1/**", (route) => route.abort());
      await use(undefined);
    },
    { auto: true },
  ],
});

export const { Given, When, Then } = createBdd(test);
