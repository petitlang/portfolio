# 项目开发日记（时间线）前端 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 每个项目有一条能点进去的时间线：项目卡片上看到缩略，项目页看到每个节点的梗概，节点页左边时间线常驻、右边看细节。

**Architecture:** 内容在 `frontend/content/journal.json`，构建时用 Zod 校验，经 `ContentSource` 的两个新方法读取；`ProjectSummary` 和 `ProjectDetail` 不变，因为 `contract-check.ts` 要求它们等于 API。页面仍是静态导出。滚动动效用 CSS `view()` 时间线，换页动效用 React `<ViewTransition>`，不加动画库。

**Tech Stack:** Next.js 16.5（静态导出）、React 19.3、Tailwind 4.3、next-intl 4、Zod 4、Vitest 5、Playwright 1.66 + playwright-bdd。

**Spec:** 用户 2027-01-01 选定的做法 C「时间线常驻，右边看细节」，要点都写在下面。

## Global Constraints

- 只改 `frontend/` 和本计划；`backend/`、`contracts/`、`infra/` 不动。只在本地提交。
- 名称：FR「Journal de bord」、EN「Build journal」、ZH「开发日记」。界面文字进 `messages/{fr,en,zh}.json`。
- 分类固定四种：`feedback`、`problem`、`decision`、`milestone`，用图标和文字区分，不加新颜色。
- 项目少于 3 个节点：卡片、项目页、节点页、sitemap 都当作没有时间线。
- 保密项目（`confidential: true`）的节点不能带 `links`，校验直接报错。
- 只写公开资料里有的事实；没有依据的 `reasoning`、`lesson`、`date` 写 `null`，界面整段不显示。
- `prefers-reduced-motion` 时全部静态；没有 JS 时文字可读、链接可用；不支持新 CSS 的浏览器显示全部点亮的静态版本。
- 提交分 `BDD:` / `RED:` / `GREEN:` / `BLUE:`，每个 RED 先看到它因为功能缺失而失败。

## Review Focus

1. 线上用 `CONTENT_SOURCE=api` 构建时没有任何节点：Next 16.5 的静态导出遇到空的 `generateStaticParams` 会报错，网站就发不出去。用占位参数加构建后清理解决，Task 5 用假 API 实际构建一次。
2. 没有日期的节点：不能显示空的日期或「Invalid Date」，也不能在卡片上被说成「最近」。Task 1、Task 2 有测试。
3. 长的法语标题在 375 px 手机上：时间线、节点页、上一个和下一个都不能撑出横向滚动。Task 3、4 的 e2e 覆盖。
4. 在筛选框或输入框里按左右方向键：不能换页。Ctrl、Alt 加方向键是浏览器的快捷键，也不能拦。Task 2 有单元测试。
5. 连续快速按「下一个」：每次都要到正确的节点，不能卡在动效里。Task 4 的 e2e 连按两次。

## 文件

```
content/journal.json                       节点内容（三语）
public/journal/petitlang-fyi/*.webp        外观前后对比
src/lib/content/types.ts schema.ts         JournalEntry 等类型；journalFile(projects) 校验
src/lib/content/fixture-source.ts api-source.ts
src/lib/journal-pages.ts                   哪些节点有自己的页面（页面和 sitemap 共用）
src/lib/dates.ts                           + formatDay
src/features/journal/journal.ts            纯函数：筛选、前后、方向、按键
src/features/journal/kinds.ts              分类图标
src/features/journal/JournalStrip.tsx      卡片上的小时间线
src/features/journal/JournalTimeline.tsx   项目页时间线
src/features/journal/JournalRail.tsx       节点页左侧时间线，手机上变成横向进度条
src/features/journal/JournalEntryView.tsx  节点页正文
src/features/journal/JournalPager.tsx      上一个、下一个、方向键
src/features/journal/FigureBar.tsx         前后值长条
src/app/[locale]/projects/[slug]/journal/layout.tsx
src/app/[locale]/projects/[slug]/journal/[entry]/page.tsx
src/app/journal.css                        走线、信号、换页动效
scripts/drop-placeholder-pages.mjs         删除没有节点时的占位页
```

### Task 1: 内容和读取

**Interfaces — Produces:**
- `JOURNAL_KINDS`, `JournalKind`；`JournalEntrySummary { id, date: string | null, kind, title, gist }`；`JournalEntry extends JournalEntrySummary { situation, reasoning: string | null, action, result: string | null, lesson: string | null, highlight: JournalHighlight | null, images, links, tags }`
- `JournalHighlight = { label; value: string } | { label; before: JournalFigure; after: JournalFigure }`，`JournalFigure { amount: number; text: string }`（`amount` 决定长条长度，`text` 是显示的文字）
- `ContentSource.getJournal(projectSlug, locale): Promise<JournalEntrySummary[]>`（按 `sortOrder`）；`getJournalEntry(projectSlug, id, locale): Promise<JournalEntry | null>`
- `journalFile(projects: { slug: string; confidential: boolean }[])` 返回 Zod schema

- [x] RED `tests/unit/journal-content.test.ts`：三语缺一被拒；未知 `projectSlug` 被拒；同一项目重复 `id` 被拒，不同项目可以同名；`id` 只能小写和连字符；日期接受 `2026-12-12`、`2026-12`、`null`，拒绝 `2026`、`2026-13`、`2026-02-30`、`12/12/2026`；保密项目带链接被拒、不带通过；3 张图被拒；图片文件存在；`petitlang-fyi` 和 `gogodgo` 各 5 个节点；GOGODGO 节点没有链接、`reasoning` 和 `lesson` 为空；`api-source` 返回 `[]` 和 `null` 且不发请求
- [x] GREEN 类型、schema、两个 source、`journal.json`、图片

### Task 2: 纯函数

**Interfaces — Produces**（`src/features/journal/journal.ts`）：
- `hasTimeline(entries: unknown[]): boolean`（≥ 3）
- `latestEntry(entries): JournalEntrySummary | null`（最后一个有日期的；都没有日期时取最后一个）
- `kindsOf(entries): JournalKind[]`（出现过的分类，按固定顺序）
- `isDimmed(entry, kind: JournalKind | null): boolean`
- `neighbours(entries, id): { index: number; previous; next }`
- `directionTo(entries, fromId: string | null, toId): "journal-next" | "journal-prev"`
- `stepForKey(event): "previous" | "next" | null`
- `isOngoing(period: string, presentWord: string): boolean`（现有类型里没有结束日期，只能看期间文字是否以「至今」结尾）
- `entryPath(slug, id): string`；`formatDay(date, locale)` 在 `lib/dates.ts`

- [x] RED `tests/unit/journal.test.ts`、`dates.test.ts` → GREEN

### Task 3: 项目卡片和项目页

- [x] BDD `journal.feature`：卡片显示「Build journal · 5 entries」和最近标题，仍只有一个链接；项目页显示 5 个节点的梗概和「进行中」；筛选后节点变暗但还在；没有日记的项目页没有时间线
- [x] GREEN `JournalStrip`、`JournalTimeline`，接入 `ProjectCard`、`ProjectGrid`、`FeaturedProjects`、`ProjectDetail`

### Task 4: 节点页

- [x] BDD：从卡片到项目页到节点到下一个；切换语言留在同一节点；方向键切换，焦点在语言链接上也能用；手机无横向滚动；GOGODGO 节点没有 `github.com`；左侧时间线在切换时是同一个 DOM 节点；减少动态效果；没有 JS 时正文和链接都在
- [x] GREEN `JournalRail`、`JournalEntryView`、`JournalPager`、`FigureBar`、layout、page、`<ViewTransition>`

### Task 5: SEO 和空内容构建

**Interfaces — Produces:** `journalPages(source): Promise<{ slug: string; entry: string }[]>`；`sitemapEntries(projectSlugs, journalPages = [])`

- [x] RED sitemap 单元测试、清理脚本测试；BDD sitemap 场景 → GREEN
- [x] 用假 API（返回 fixtures 的项目数据）跑 `CONTENT_SOURCE=api pnpm build`，成功，且 `out/` 里没有节点页（只留下 `public/journal/` 的图片）

### Task 6: 看效果并交付

- [x] 截图和录像，逐项检查走线、悬停、换页、长条、手机、减少动态效果，改到满意
- [x] 完整跑 lint、typecheck、unit、build、e2e；`out/` 用默认 fixtures 构建
- [x] 交付文件放进 `Stage_A3\_preview\journal\`，停下等用户确认

## 实施中发现

- 在 Windows 上构建时，Next.js 把预取文件写成子文件夹，浏览器按带点的文件名去取，全部 404，有些点击会停在空白页。Linux 上的构建没有这个问题。`scripts/name-prefetch-files.mjs` 在构建后改名，在 Linux 上什么都不做。
- 从滚动过的项目页点进节点时，React 不触发节点页的 `enter` 动画。所以正文的淡入写在 CSS 里（`@starting-style` 加 `:active-view-transition-type`）。
