import {
  createFormatter,
  createTranslator,
  NextIntlClientProvider,
} from "next-intl";
import type { ComponentProps } from "react";
import { prerender } from "react-dom/static";
import { expect, test, vi } from "vitest";
import { ProjectDetail } from "@/features/projects/ProjectDetail";
import { getContentSource } from "@/lib/content";
import en from "../../messages/en.json";

// Outside Next.js, server translations and localized links need stand-ins.
vi.mock("next-intl/server", () => ({
  getTranslations: async ({ namespace }: { namespace: "projects" }) =>
    createTranslator({ locale: "en", namespace, messages: en }),
  getFormatter: async () =>
    createFormatter({ locale: "en", timeZone: "Europe/Paris" }),
}));
vi.mock("@/i18n/navigation", () => ({
  Link: (props: ComponentProps<"a">) => <a {...props} />,
}));

/*
 * No project has both screenshots and a journal yet, so the end-to-end tests
 * cannot show their order: this page is AgendaX with another project's journal.
 */
test("screenshots come before the story, and the journal before the technical sections", async () => {
  const source = getContentSource();
  const project = await source.getProject("agendax", "en");
  if (!project) throw new Error("AgendaX is missing");
  const { prelude } = await prerender(
    <NextIntlClientProvider locale="en" messages={en} timeZone="Europe/Paris">
      <ProjectDetail
        project={project}
        journal={await source.getJournal("petitlang-fyi", "en")}
        locale="en"
        contactEmail="someone@example.com"
      />
    </NextIntlClientProvider>,
  );
  const main = (await new Response(prelude).text()).split("<aside")[0];
  const titles = [...main.matchAll(/<h([12])[^>]*>([\s\S]*?)<\/h\1>/g)].map(
    ([, , title]) => title.replace(/<[^>]*>/g, ""),
  );
  expect(titles).toEqual([
    project.title,
    en.projects.screenshots,
    en.projects.role,
    en.projects.context,
    en.journal.title,
    ...project.sections.map((section) => section.heading),
  ]);
});
