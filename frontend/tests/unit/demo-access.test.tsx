import { createTranslator, NextIntlClientProvider } from "next-intl";
import type { ComponentProps, ReactNode } from "react";
import { prerender } from "react-dom/static";
import { describe, expect, test, vi } from "vitest";
import { ServiceDetails } from "@/features/ops/ServiceDetails";
import { DemoCards } from "@/features/profile/DemoCards";
import { ProjectDetail } from "@/features/projects/ProjectDetail";
import { getContentSource } from "@/lib/content";
import type { DemoAccess, Locale } from "@/lib/content/types";
import { QueryProvider } from "@/lib/ops/QueryProvider";
import en from "../../messages/en.json";
import fr from "../../messages/fr.json";
import zh from "../../messages/zh.json";

/*
 * What visitors see when a demo sits behind a sign-in. No project on the site
 * has one right now, so the end-to-end tests cannot show it: these tests draw
 * the real components with AgendaX's demo put on request.
 */
const MESSAGES = { fr, en, zh };
const EMAIL = "someone@example.com";

// Outside Next.js, server translations and localized links need stand-ins.
vi.mock("next-intl/server", () => ({
  getTranslations: async ({
    locale,
    namespace,
  }: {
    locale: Locale;
    namespace: "projects";
  }) => createTranslator({ locale, namespace, messages: MESSAGES[locale] }),
}));
vi.mock("@/i18n/navigation", () => ({
  Link: (props: ComponentProps<"a">) => <a {...props} />,
}));

async function html(locale: Locale, children: ReactNode): Promise<string> {
  const { prelude } = await prerender(
    <NextIntlClientProvider
      locale={locale}
      messages={MESSAGES[locale]}
      timeZone="Europe/Paris"
    >
      <QueryProvider>{children}</QueryProvider>
    </NextIntlClientProvider>,
  );
  return new Response(prelude).text();
}

/** The link that leads to `href`, tag and content. */
function link(page: string, href: string): string {
  const found = page.match(/<a [^>]*>[\s\S]*?<\/a>/g) ?? [];
  const links = found.filter((a) => a.includes(`href="${href}"`));
  expect(links, `links to ${href}`).toHaveLength(1);
  return links[0];
}

async function agendax(locale: Locale, demoAccess: DemoAccess) {
  const project = await getContentSource().getProject("agendax", locale);
  if (!project?.demoUrl) throw new Error("AgendaX has no demo to open");
  return { ...project, demoUrl: project.demoUrl, demoAccess };
}

const EXPECTED: [Locale, string, string][] = [
  [
    "fr",
    "Accès sur demande",
    "Démo protégée : écrivez-moi pour obtenir un accès.",
  ],
  ["en", "Access on request", "Protected demo: email me for access."],
  ["zh", "需申请访问", "受保护的演示：发邮件给我获取访问权限。"],
];

describe("a demo behind a sign-in", () => {
  test.each(EXPECTED)(
    "%s: its home card has a lock and a note to email",
    async (locale, marker, note) => {
      const project = await agendax(locale, "on-request");
      const page = await html(
        locale,
        <DemoCards projects={[project]} locale={locale} contactEmail={EMAIL} />,
      );
      const demo = link(page, project.demoUrl);
      expect(demo).toContain(`title="${marker}"`);
      expect(demo).toContain('data-testid="access-lock"');
      expect(link(page, `mailto:${EMAIL}`)).toContain(note);
    },
  );

  test.each(EXPECTED)(
    "%s: its project page has a lock and a note to email",
    async (locale, marker, note) => {
      const project = await agendax(locale, "on-request");
      const page = await html(
        locale,
        <ProjectDetail
          project={project}
          journal={[]}
          locale={locale}
          contactEmail={EMAIL}
        />,
      );
      const demo = link(page, project.demoUrl);
      expect(demo).toContain(`title="${marker}"`);
      expect(demo).toContain('data-testid="access-lock"');
      expect(link(page, `mailto:${EMAIL}`)).toContain(note);
    },
  );

  test.each([true, false])(
    "the ops details mark its link only when it is on request (%s)",
    async (onRequest) => {
      const { nodes } = await getContentSource().getOpsTopology("en");
      const service = nodes.find((n) => n.id === "agendax");
      if (!service?.publicUrl) throw new Error("agendax-test has no link");
      const page = await html(
        "en",
        <ServiceDetails
          service={service}
          onRequest={onRequest}
          connections={[]}
          names={{}}
          labels={{
            ...en.ops.details,
            kinds: en.ops.kinds,
            status: en.status,
            onRequest: en.demoAccess.onRequest,
          }}
          onSelect={() => {}}
          onClose={() => {}}
        />,
      );
      const demo = link(page, service.publicUrl);
      expect(demo.includes('title="Access on request"')).toBe(onRequest);
      expect(demo.includes('data-testid="access-lock"')).toBe(onRequest);
    },
  );
});

test("a public demo has no lock and asks for no email", async () => {
  const project = await agendax("en", "public");
  for (const page of [
    await html(
      "en",
      <DemoCards projects={[project]} locale="en" contactEmail={EMAIL} />,
    ),
    await html(
      "en",
      <ProjectDetail
        project={project}
        journal={[]}
        locale="en"
        contactEmail={EMAIL}
      />,
    ),
  ]) {
    expect(link(page, project.demoUrl)).not.toContain("title=");
    expect(page).not.toContain("access-lock");
    expect(page).not.toContain("mailto:");
  }
});

test.each<[Locale, string]>([
  ["fr", "Site officiel"],
  ["en", "Official website"],
  ["zh", "产品官网"],
])(
  "%s: a case study links its official website, not a demo",
  async (locale, label) => {
    const project = await getContentSource().getProject("gogodgo", locale);
    if (!project?.demoUrl) throw new Error("GOGODGO has no website to open");
    const page = await html(
      locale,
      <ProjectDetail
        project={project}
        journal={[]}
        locale={locale}
        contactEmail={EMAIL}
      />,
    );
    const site = link(page, project.demoUrl);
    expect(site).toContain(label);
    expect(site).not.toContain(MESSAGES[locale].projects.openDemo);
    expect(site).toContain('target="_blank"');
  },
);

describe("a demo on another website opens in a new tab, one on this site does not", () => {
  test.each([
    ["agendax", true],
    ["campusmart", true],
    ["petitlang-fyi", false],
  ])("%s: new tab %s", async (slug, newTab) => {
    const project = await getContentSource().getProject(slug, "fr");
    if (!project?.demoUrl) throw new Error(`${slug} has no demo to open`);
    const places = {
      "project page": (
        <ProjectDetail
          project={project}
          journal={[]}
          locale="fr"
          contactEmail={EMAIL}
        />
      ),
      "home card": (
        <DemoCards projects={[project]} locale="fr" contactEmail={EMAIL} />
      ),
    };
    for (const [place, children] of Object.entries(places)) {
      const demo = link(await html("fr", children), project.demoUrl);
      expect(demo.includes('target="_blank"'), place).toBe(newTab);
      expect(demo.includes('rel="noopener"'), place).toBe(newTab);
    }
  });
});
