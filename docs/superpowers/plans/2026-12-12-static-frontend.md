# 静态前端 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 做出 petitlang.fyi 的完整静态前端（法英中三语的首页、项目列表和详情、CV、运维面板的静态拓扑），数据先来自本地内容文件，等后端上线后换成 API，页面不改。

**Architecture:** Next.js App Router 静态导出（`output: "export"`），构建时由服务端组件经 `ContentSource` 接口取数据生成 HTML。本阶段 `ContentSource` 的实现读 `frontend/content/*.json`（形状和设计里的数据表一致，三语字段是 `{fr,en,zh}`），之后加一个读 Spring Boot API 的实现即可。部署到 Cloudflare Workers 静态资源。

**Tech Stack:** Next.js 16.5、React 19.3、TypeScript、Tailwind CSS 4.3 + shadcn/ui、next-intl 4、@xyflow/react 13.1、Zod 4、Biome 2.6、Vitest 5、Playwright 1.66、pnpm、wrangler。

**Spec:** 设计文档（Claude Doc，私有）https://claude.ai/artifact/7ai6Y78b44XSCT8pND2tDm ，以其中「页面结构」「技术栈」「数据模型」「项目结构」四节为准。文档含服务器细节，不放进本仓库。

## Global Constraints

- 只做静态导出：`output: "export"`、`trailingSlash: true`、`images.unoptimized: true`；不用 Next.js 的 proxy（原 middleware）、Route Handlers 的动态功能和服务端运行时。
- 语言：`fr`（默认）、`en`、`zh`，URL 一律带前缀：`/fr/`、`/en/`、`/zh/`；`<html lang>` 分别是 `fr`、`en`、`zh-Hans`。
- 界面文字只放 `frontend/messages/{fr,en,zh}.json`；个人信息、经历、项目等内容只经 `ContentSource` 取，不写死在组件里。
- 联系方式：邮箱 `mouzheng.li@petitlang.fyi`；LinkedIn `https://www.linkedin.com/in/mouzheng-li`；GitHub `https://github.com/petitlang`。LinkedIn 上公开的个人信息都可以放。
- GOGODGO：只写架构和成果；不放原理图、BOM、客户资料，不放任何仓库链接。
- 团队项目的组员只写名字或 GitHub 账号。
- 其他项目（CampusMart、agendax-test 等）只放公网链接，不改它们。
- 仓库公开：不提交密钥，只提交 `.env.example`。
- 完成标准：三种语言的首页和项目页 Lighthouse 性能、SEO 都 ≥ 90；375 px 宽的手机上没有横向滚动。

## Review Focus

1. 某种语言漏了翻译：页面会出现空白。由 Task 2 的内容校验测试拦住（每个三语字段的 fr/en/zh 都必须非空）。
2. 直接访问 `/`、`/fr`（不带斜杠）：应该到法语首页，而不是 404。由 Task 3 的根页面和 Task 8 的 e2e 测试覆盖。
3. 访问不存在的项目地址：应该显示带导航的 404 页，状态码 404。Task 8 的 e2e 测试覆盖。
4. 手机窄屏加长法语或中文文本：不能出现横向滚动。Task 8 的 e2e 测试在 375 px 宽度下检查每种语言的首页和一个项目页。
5. GOGODGO 页面误放仓库链接：Task 2 测试要求 `confidential: true` 的项目没有 `repoUrl`，Task 8 的 e2e 测试检查 GOGODGO 页面没有指向 `github.com` 的链接。

## 测试与开发流程（按本人的 TDD/BDD 仓库和 Playwright 教程）

- 提交分阶段，照 `petitlang/isep-lab4-mouzheng-yuefan`：`RED:` 只加失败的测试；`GREEN:` 让它通过的最少代码；`BLUE:` 重构（有东西可整理时才有）。验收行为先写成 Gherkin 场景，提交为 `BDD:`，再写 GREEN。每个阶段单独提交。从 Task 3 起执行（Task 1、2 已是单个提交，不改历史）。
- 单元测试：Vitest，放 `tests/unit/`。
- 端到端（照 Playwright 教程和 `testautomation` 仓库的做法，换成 TypeScript）：
  - `.feature` 文件放 `tests/e2e/features/`，用 `playwright-bdd` 转成 Playwright 测试；步骤定义放 `tests/e2e/steps/`，只调用页面对象。
  - 页面对象放 `tests/e2e/pages/`（同 battle-arena 的 `SetupPage`、`BattlePage`）：构造时定义定位器，动作方法返回下一个页面对象。
  - 共用的 fixture 等于教程的 `UiTestBase`：每个测试新的 browser context；每个测试都保存 trace（通过和失败都存），目录 `test-results/`；`HEADLESS=false`、`SLOWMO=500` 环境变量切到有界面的慢速模式，不改代码。
  - 测试自己起站点：Playwright 的 `webServer` 先用静态服务器起 `out/`，随机空闲端口，不依赖手动启动。
  - 定位器优先级：用户可见的角色和文字（`getByRole`、`getByLabel`），其次 `data-testid`，再次 id，最后短 CSS；不用依赖布局的长选择器。
  - 只用 web-first 断言（`expect(locator).toHaveText` 等会重试的断言），不用固定等待。最能说明规则的断言放第一条。
  - 期望值先从规格写出来，不从页面上抄。同一流程的多组数据写成 Scenario Outline 的 Examples 表，不复制场景。
  - 每个新场景先把期望值故意改错跑一次，确认它会失败、报错信息看得懂，再改回。
- 后端（之后的阶段）直接用 lab4 的组合：JUnit 5 + Cucumber（`cucumber-junit-platform-engine`），UI 测试同样一测试一 context、一测试一 trace。

---

## 文件结构

```
frontend/
├── content/                         本阶段的数据（形状同数据库）
│   ├── profile.json  experience.json  education.json  skills.json
│   ├── projects.json                项目、指标、组员
│   └── ops-topology.json            运维面板的节点和连线
├── messages/  fr.json  en.json  zh.json
├── public/  cv/CV_MouzhengLI_2027_FR.pdf  cv/CV_MouzhengLI_2027_EN.pdf  og.png
├── src/
│   ├── app/
│   │   ├── layout.tsx               只返回 children
│   │   ├── page.tsx                 根页面：跳到 /fr/，并给三种语言的链接
│   │   ├── not-found.tsx            全站 404
│   │   ├── sitemap.ts  robots.ts
│   │   └── [locale]/
│   │       ├── layout.tsx           <html lang>、页头、语言切换、页脚
│   │       ├── page.tsx             首页
│   │       ├── projects/page.tsx
│   │       ├── projects/[slug]/page.tsx
│   │       ├── cv/page.tsx
│   │       └── ops/page.tsx
│   ├── features/
│   │   ├── profile/                 Hero、Timeline、SkillsGrid、DemoCards
│   │   ├── projects/                ProjectCard、ProjectGrid、ProjectDetail
│   │   └── ops/                     TopologyDiagram（客户端组件）、StatusLegend
│   ├── components/ui/               shadcn/ui
│   ├── components/layout/           SiteHeader、LanguageSwitcher、SiteFooter
│   ├── lib/content/
│   │   ├── types.ts                 对外的已本地化类型
│   │   ├── schema.ts                内容文件的 Zod 结构
│   │   ├── localize.ts
│   │   ├── fixture-source.ts        读 content/*.json
│   │   └── index.ts                 ContentSource 接口和 getContentSource()
│   ├── lib/seo.ts                   alternates、JSON-LD
│   └── i18n/  routing.ts  request.ts  navigation.ts
├── tests/unit/                      Vitest
├── tests/e2e/                       Playwright，对 out/ 运行
├── next.config.ts  biome.json  vitest.config.ts  playwright.config.ts
├── wrangler.jsonc
└── .env.example
.github/workflows/frontend.yml
README.md
```

---

### Task 1: 仓库和前端骨架

**Files:**
- Create: `README.md`、`.gitignore`、`frontend/`（create-next-app 生成后精简）、`frontend/next.config.ts`、`frontend/biome.json`、`frontend/vitest.config.ts`、`frontend/.env.example`
- Test: `frontend/tests/unit/smoke.test.ts`

**Interfaces:**
- Produces: `pnpm build` 输出到 `frontend/out/`；脚本 `pnpm lint`（`biome check .`）、`pnpm test`（vitest run）、`pnpm test:e2e`（playwright test）、`pnpm typecheck`（`tsc --noEmit`）。

- [ ] **Step 1:** 用 create-next-app 16.5 生成 `frontend/`（TypeScript、Tailwind、App Router、`src/`、Biome，不要 ESLint），`packageManager` 固定 pnpm。
- [ ] **Step 2:** `next.config.ts` 设 `output: "export"`、`trailingSlash: true`、`images: { unoptimized: true }`，接上 next-intl 插件（`createNextIntlPlugin("./src/i18n/request.ts")`）。
- [ ] **Step 3:** 装 Vitest 5，写 `smoke.test.ts`（`expect(1 + 1).toBe(2)`），运行 `pnpm test`，期望 1 passed。
- [ ] **Step 4:** `.env.example` 写 `CONTENT_SOURCE=fixtures` 和 `NEXT_PUBLIC_API_BASE_URL=https://api.petitlang.fyi`；`.gitignore` 排除 `.env*` 但保留 `.env.example`，排除 `out/`、`.next/`。
- [ ] **Step 5:** 运行 `pnpm lint && pnpm typecheck && pnpm build`，期望都成功且生成 `out/index.html`。
- [ ] **Step 6:** 提交 `chore: scaffold Next.js static frontend`。

### Task 2: 内容模型、内容文件和 ContentSource

**Files:**
- Create: `frontend/src/lib/content/{types,schema,localize,fixture-source,index}.ts`、`frontend/content/*.json`
- Test: `frontend/tests/unit/content.test.ts`

**Interfaces:**
- Produces（`src/lib/content/index.ts` 导出）：

```ts
export const LOCALES = ["fr", "en", "zh"] as const;
export type Locale = (typeof LOCALES)[number];
export type I18nText = Record<Locale, string>;

export interface Profile { fullName: string; headline: string; about: string; location: string;
  openTo: string; email: string; phone: string; linkedinUrl: string; githubUrl: string;
  photo: { src: string; alt: string } | null; languages: { name: string; level: string }[] }
export interface Experience { id: string; organization: string; organizationNote: string; role: string;
  location: string; start: string /* YYYY-MM */; end: string | null; bullets: string[] }
export interface Education { id: string; school: string; degree: string; detail: string; start: string; end: string }
export interface SkillGroup { id: string; name: string; items: string[] }
export interface ProjectSummary { slug: string; title: string; tagline: string; period: string; tags: string[];
  kind: "live-demo" | "case-study"; featured: boolean; demoUrl: string | null }
export interface ProjectDetail extends ProjectSummary { role: string; context: string;
  sections: { heading: string; paragraphs: string[] }[]; metrics: { label: string; value: string }[];
  repoUrl: string | null; team: { name: string; githubHandle: string | null }[]; confidential: boolean }
export type NodeStatus = "unknown" | "up" | "degraded" | "down" | "not-deployed";
export interface ServiceNode { id: string; label: string; sublabel: string;
  kind: "edge" | "backend" | "database" | "monitoring" | "demo" | "external";
  publicUrl: string | null; position: { x: number; y: number }; status: NodeStatus }
export interface ServiceEdge { id: string; source: string; target: string; label: string }

export interface ContentSource {
  getProfile(locale: Locale): Promise<Profile>;
  getExperiences(locale: Locale): Promise<Experience[]>;   // start 倒序
  getEducation(locale: Locale): Promise<Education[]>;      // start 倒序
  getSkillGroups(locale: Locale): Promise<SkillGroup[]>;
  getProjects(locale: Locale): Promise<ProjectSummary[]>;  // sortOrder 升序
  getProject(slug: string, locale: Locale): Promise<ProjectDetail | null>;
  getProjectSlugs(): Promise<string[]>;
  getOpsTopology(locale: Locale): Promise<{ nodes: ServiceNode[]; edges: ServiceEdge[] }>;
}
export function getContentSource(): ContentSource; // CONTENT_SOURCE 未设或为 "fixtures" → fixture 实现；其他值 throw new Error(`Unknown CONTENT_SOURCE: ${value}`)
export function localize(text: I18nText, locale: Locale): string;
```

内容文件里需要三语的字段都是 `I18nText`；`schema.ts` 用 Zod 描述每个文件，`I18nText` 的三个值都要求 `min(1)`。拓扑节点的 `status` 在内容文件里没有，本阶段一律返回 `"unknown"`。

- [ ] **Step 1: 写失败的测试** `content.test.ts`：
  - `every fixture file parses with its schema`：对 6 个文件 `schema.parse` 不抛错。
  - `localize returns the requested language`：`localize({fr:"a",en:"b",zh:"c"}, "zh") === "c"`。
  - `projects are sorted by sortOrder`、`experiences are newest first`。
  - `getProject returns null for unknown slug`：`await src.getProject("nope","fr") === null`。
  - `confidential projects have no repo link`：所有 `confidential` 为 true 的项目 `repoUrl === null`。
  - `team members carry only name and github handle`：`Object.keys(member)` 等于 `["name","githubHandle"]`。
  - `getContentSource rejects unknown source`：`CONTENT_SOURCE="api"` 时抛 `Unknown CONTENT_SOURCE: api`。
- [ ] **Step 2:** 运行 `pnpm test`，期望以上测试因模块不存在而失败。
- [ ] **Step 3:** 实现 `types.ts`、`schema.ts`、`localize.ts`、`fixture-source.ts`、`index.ts`。
- [ ] **Step 4: 写内容文件**，来源是 CV 素材和 2027 版 CV：个人信息（Vanves，巴黎地区；求 2027 年 2–4 月开始、至少 6 个月、9 月底前结束的实习）、经历 4 段（GOGODGO、AgendaX、成都 A2 实习、2024 技术支持）、教育 2 段、技能 7 组、语言 3 种；项目 10 个（GOGODGO、AgendaX、petitlang.fyi、CampusMart、zooKeeperLab、Merkle 审计日志、Inclusive Mobility、pixAnime、心率监测、手写识别），其中 `live-demo`：CampusMart（`demoUrl` 暂为 null）、agendax-test（`https://agendax-test.petitlang.fyi`）、petitlang.fyi 的运维面板；拓扑 9 个节点（访客、Cloudflare、cloudflared、Spring Boot、PostgreSQL、Prometheus、node_exporter、cAdvisor、两个演示项目）。法语和英语按 CV 写，中文我写初稿。
- [ ] **Step 5:** 运行 `pnpm test`，期望全部通过。
- [ ] **Step 6:** 提交 `feat(content): content model, fixtures and ContentSource`。

### Task 3: 三语路由、根页面和公共布局

**Files:**
- Create: `src/i18n/{routing,request,navigation}.ts`、`messages/*.json`、`src/app/layout.tsx`、`src/app/page.tsx`、`src/app/[locale]/layout.tsx`、`src/components/layout/{SiteHeader,LanguageSwitcher,SiteFooter}.tsx`
- Test: `tests/unit/i18n.test.ts`

**Interfaces:**
- Consumes: `LOCALES`、`Locale`（Task 2）。
- Produces: `routing`（`defineRouting({ locales: LOCALES, defaultLocale: "fr", localePrefix: "always" })`）；`Link`、`usePathname` 来自 `src/i18n/navigation.ts`；`htmlLang(locale: Locale): "fr" | "en" | "zh-Hans"`；每个 `[locale]` 页面都调用 `setRequestLocale(locale)`，`[locale]/layout.tsx` 的 `generateStaticParams` 返回三种语言。

- [ ] **Step 1: 写失败的测试** `i18n.test.ts`：`messages have identical key sets`（三个 JSON 展开后的键集合相同）；`htmlLang maps zh to zh-Hans`。
- [ ] **Step 2:** 运行，期望失败。
- [ ] **Step 3:** 实现路由配置、三个 messages 文件（导航、按钮、各区块标题、404、运维面板说明）、`[locale]/layout.tsx`（页头：名字 + 首页/项目/运维/CV + 语言切换；页脚：邮箱、LinkedIn、GitHub、仓库链接）。语言切换在当前路径上只换语言前缀。
- [ ] **Step 4:** 根 `app/page.tsx` 输出 `<meta http-equiv="refresh" content="0; url=/fr/">` 和三种语言的普通链接（Cloudflare 规则没生效时也能到首页）。
- [ ] **Step 5:** 运行 `pnpm test && pnpm build`，期望通过，`out/fr/index.html`、`out/en/index.html`、`out/zh/index.html` 都存在。
- [ ] **Step 6:** 提交 `feat(i18n): fr/en/zh routing and site layout`。

### Task 4: 首页（像 LinkedIn 的个人页）

**Files:**
- Create: `src/app/[locale]/page.tsx`、`src/features/profile/{Hero,DemoCards,ExperienceTimeline,EducationList,SkillsGrid}.tsx`、`src/lib/seo.ts`
- Test: `tests/unit/seo.test.ts`

**Interfaces:**
- Consumes: `getContentSource()`、`localize`（Task 2）；`Link`（Task 3）。
- Produces: `personJsonLd(profile: Profile, locale: Locale): Record<string, unknown>`；`alternates(path: string): { canonical: string; languages: Record<"fr" | "en" | "zh" | "x-default", string> }`，站点根是 `https://petitlang.fyi`，`x-default` 指向 `/fr/…`。

- [ ] **Step 1: 写失败的测试** `seo.test.ts`：`alternates("/projects/gogodgo/")` 的 `languages.en === "https://petitlang.fyi/en/projects/gogodgo/"`、`languages["x-default"]` 指向 fr；`personJsonLd` 的 `@type === "Person"`、`email === "mailto:mouzheng.li@petitlang.fyi"`、`sameAs` 含 LinkedIn 和 GitHub。
- [ ] **Step 2:** 运行，期望失败。
- [ ] **Step 3:** 实现 `seo.ts` 和首页：Hero（照片或姓名首字母头像、姓名、定位、城市、求职说明、邮箱/LinkedIn/GitHub/CV 按钮）→ 可在线试用（3 张卡片，状态点本阶段显示灰色“未知”，`demoUrl` 为 null 时显示“链接即将开放”）→ 经历时间线 → 精选项目（`featured` 为 true 的项目卡片）→ 教育 → 技能 → 语言。页面带 `generateMetadata`（标题、描述、`alternates`）和 Person JSON-LD。
- [ ] **Step 4:** 运行 `pnpm test && pnpm build`，期望通过。
- [ ] **Step 5:** 提交 `feat(home): LinkedIn-style profile page`。

### Task 5: 项目列表和项目详情

**Files:**
- Create: `src/app/[locale]/projects/page.tsx`、`src/app/[locale]/projects/[slug]/page.tsx`、`src/features/projects/{ProjectCard,ProjectGrid,ProjectDetail}.tsx`、`src/app/not-found.tsx`

**Interfaces:**
- Consumes: `getProjects`、`getProject`、`getProjectSlugs`（Task 2）；`alternates`（Task 4）。
- Produces: 详情页 `generateStaticParams` 返回 `LOCALES × slugs`；`getProject` 返回 null 时调用 `notFound()`。

- [ ] **Step 1:** 列表页：按标签筛选的卡片网格（筛选在浏览器端，默认全部）。
- [ ] **Step 2:** 详情页：标题、一句话介绍、时间、角色、背景、分节正文、关键数字、技术标签、在线演示按钮（有 `demoUrl` 时）、代码链接（有 `repoUrl` 时）、组员（名字，有账号时链接到 GitHub 主页）。
- [ ] **Step 3:** 404 页沿用站点布局，给出回首页的三种语言链接。
- [ ] **Step 4:** 运行 `pnpm build`，期望 `out/{fr,en,zh}/projects/<slug>/index.html` 各 10 个、`out/404.html` 存在。
- [ ] **Step 5:** 提交 `feat(projects): project list and detail pages`。

### Task 6: CV 页和运维面板的静态拓扑

**Files:**
- Create: `src/app/[locale]/cv/page.tsx`、`src/app/[locale]/ops/page.tsx`、`src/features/ops/{TopologyDiagram,StatusLegend}.tsx`、`public/cv/*.pdf`

**Interfaces:**
- Consumes: `getOpsTopology`（Task 2）；`NodeStatus`。
- Produces: `TopologyDiagram({ nodes, edges }: { nodes: ServiceNode[]; edges: ServiceEdge[] })`，`"use client"`，用 `@xyflow/react` 渲染；节点颜色按 `kind`，状态点按 `status`（unknown 灰、up 绿、degraded 黄、down 红、not-deployed 虚线框）。之后接实时数据时只换 `status` 来源。

- [ ] **Step 1:** CV 页：简介、法语和英语 PDF 的下载按钮和内嵌预览（中文页面同样提供这两份）。PDF 用 2026-12-12 的最新版。
- [ ] **Step 2:** 运维面板：深色画布、archify 风格的节点和连线（连线有流动动画），不可拖动，适配手机（窄屏时缩放到适合宽度）；上方说明“实时状态在后端上线后接入”，下方图例。
- [ ] **Step 3:** 运行 `pnpm build`，打开 `out/fr/ops/index.html` 截图检查图能显示。
- [ ] **Step 4:** 提交 `feat(ops,cv): static ops topology and CV page`。

### Task 7: SEO 收尾

**Files:**
- Create: `src/app/sitemap.ts`、`src/app/robots.ts`、`public/og.png`
- Modify: 各页面的 `generateMetadata`

- [ ] **Step 1:** `sitemap.ts`（`export const dynamic = "force-static"`）列出三种语言的所有页面，每条带 `alternates.languages`；`robots.ts` 允许全部并指向 sitemap。
- [ ] **Step 2:** 每个页面都有独立标题和描述、canonical、hreflang、Open Graph（用 `og.png`）。
- [ ] **Step 3:** `pnpm build` 后检查 `out/sitemap.xml` 含 `https://petitlang.fyi/zh/projects/gogodgo/`，`out/robots.txt` 含 `Sitemap:`。
- [ ] **Step 4:** 提交 `feat(seo): sitemap, robots and per-page metadata`。

### Task 8: 端到端测试、部署配置和 CI

**Files:**
- Create: `playwright.config.ts`、`tests/e2e/features/site.feature`、`tests/e2e/steps/*.ts`、`tests/e2e/pages/*.ts`、`tests/e2e/fixtures.ts`、`wrangler.jsonc`、`.github/workflows/frontend.yml`
- Modify: `README.md`

**Interfaces:**
- Consumes: 全部页面。
- Produces: `wrangler.jsonc`：`name: "petitlang-portfolio"`，`assets: { directory: "./out", not_found_handling: "404-page", html_handling: "auto-trailing-slash" }`。CI 在 `frontend/**` 变动时跑 lint、typecheck、unit、build、e2e；main 分支上有 `CLOUDFLARE_API_TOKEN` 时再 `wrangler deploy`。

- [ ] **Step 1: 写场景**（`BDD:` 提交）`site.feature`，用 Given/When/Then：
  - 首页在每种语言下显示（Scenario Outline：`/fr/`、`/en/`、`/zh/` 显示 “Mouzheng LI”，`html[lang]` 分别为 `fr`、`en`、`zh-Hans`）。
  - 首页有 4 条 hreflang 链接（fr、en、zh、x-default）。
  - 访问 `/` 最终到 `/fr/`。
  - 在 `/fr/projects/gogodgo/` 点 “English”，到 `/en/projects/gogodgo/`。
  - `/fr/projects/does-not-exist/` 返回 404，显示 404 页文字和导航。
  - 375×812 视口下，三种语言的首页和 `/projects/agendax/` 都没有横向滚动（`scrollWidth <= 375`）。
  - `/en/projects/gogodgo/` 的正文（`main`）里没有指向 `github.com` 的链接。
- [ ] **Step 2:** 写页面对象、fixture 和步骤，先跑一次确认失败（`RED:`），再修到全部通过（`GREEN:`）。命令 `pnpm build && pnpm test:e2e`（`bddgen && playwright test`）。
- [ ] **Step 3:** 写 `wrangler.jsonc` 和 `frontend.yml`（Node 26、pnpm、缓存依赖；部署步骤只在 main 且令牌存在时执行）。
- [ ] **Step 4:** 用 Chrome 跑 Lighthouse（移动端）测 `/fr/`、`/zh/` 和一个项目页，期望性能和 SEO 都 ≥ 90，不到就修。
- [ ] **Step 5:** README（英文）：一句话介绍、架构图、在线地址、技术栈、本地运行命令。
- [ ] **Step 6:** 提交 `ci: e2e tests, Cloudflare config and frontend workflow`。
