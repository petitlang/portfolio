# 项目开发日记（时间线）后端 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 开发日记存进数据库，由公开接口提供，在 `/admin` 里编辑；用接口构建出的网站和用 JSON 文件构建出的完全一样。

**Architecture:** 新代码全部放在 `project` 模块的新文件里，写法照项目和指标：公开的 record 与 service，`internal` 里的实体、仓库和 mapper，保存后发 `ContentChanged`。`ProjectSummary` 和 `ProjectDetail` 不变，时间线有自己的两个地址。前端只换 `api-source` 的两个方法，并在现有的 `ResourceEditor` 里加一种资源。

**Tech Stack:** Java 25、Spring Boot 4.2、PostgreSQL 18、Flyway、Cucumber、Testcontainers；Next.js 16.5、openapi-fetch、Vitest、playwright-bdd。

**Spec:** 用户 2027-01-01 选定「效果可以，开始做后端」；要点都写在下面。前端部分见 `2027-01-01-project-journal-frontend.md`。

## Global Constraints

- 只在本地分支 `project-journal` 提交：不 push，不部署，线上网站、n100 和 Cloudflare 不动。
- 迁移编号：V8 和 V9 属于 `claude/project-thread-6wc141`（CampusMart 公开、项目截图），这里用 **V10**（结构）和 **V11**（内容）。那个分支必须先部署，否则 Flyway 会拒绝补上更小的编号。
- 仓库是公开的：迁移和 JSON 里只有能公开的内容。草稿只存在数据库里。
- 草稿、未发布的项目、不存在的节点：同样的 404，看不出草稿存在。
- 字段规则和 `frontend/src/lib/content/schema.ts` 的 `journalEntry` 一致：可空的是 `date`、`reasoning`、`result`、`lesson`、`highlight`，其余必填；翻译要么三种语言都有，要么整段为 null；最多两张图，地址以 `/` 或 `https://` 开头；链接只能是 `https://`。
- 保密项目的节点不能带链接；已有带链接的节点（草稿也算）时，项目不能改成保密。
- 只有访客能看到的变化才触发网站重建。
- 提交分 `BDD:` / `RED:` / `GREEN:` / `BLUE:`，每个 RED 先看到它因为功能缺失而失败。

## Review Focus

1. 直接打开草稿的地址：除了地址本身，回答必须和不存在的节点逐字相同。Task 2。
2. 项目没有发布，但它的节点是已发布：公开接口 404，修改它也不触发重建。Task 2、3。
3. 数字原样进出：`24` 不能变成 `24.0`，否则页面上的条形图和 JSON 版不同。Task 2。
4. `2026-02-30` 这种格式对、但不存在的日期：后台拒绝，说明原因。Task 3。
5. 新网站构建时线上还是旧版 API（列表 404）：构建成功，只是没有时间线；500 则构建失败。Task 4。

## 文件

```
backend/src/main/resources/db/migration/V10__project_journal.sql   表 project_entry
backend/src/main/resources/db/migration/V11__journal_content.sql   由脚本生成
backend/scripts/generate-journal.mjs  generate-journal.test.mjs
backend/src/main/java/.../project/
  JournalKind  JournalEntrySummary  JournalEntry  JournalHighlight  JournalService  JournalController
  JournalStatus  AdminJournalEntry  JournalAdminService  JournalAdminController
  ProjectAdminService                    + 有链接时不能改成保密
  internal/JournalEntryEntity  JournalEntryRepository  JournalMapper  JournalAdminMapper
backend/src/main/java/.../shared/Patterns.java                     + 三个格式
backend/src/test/java/.../project/JournalFixtureEquivalenceTest  JournalDraftLeakTest  JournalAdminTest
backend/src/test/resources/features/projects/journal.feature  features/admin/journal.feature
contracts/openapi.json  frontend/src/lib/api/{schema.d.ts,contract-check.ts}
frontend/src/lib/content/{api-source,schema}.ts  frontend/content/journal.json（CampusMart 的文字）
frontend/src/features/admin/{resources.ts,ResourceEditor.tsx,AdminApp.tsx}
```

### Task 1: 表和内容（V10、V11）

**Produces:** 表 `project_entry(id, project_slug, entry_id, sort_order, entry_date, kind, title, gist, situation, reasoning, action, result, lesson, highlight, images, links, tags, status)`；`generateJournal(): string`。

- [ ] CampusMart 的文字先改（三种语言），e2e 里写的英文梗概一起改。
- [ ] 测试：`SeedTest` 里 `project_entry` 有 10 行；`generate-journal.test.mjs`：每个节点一行、状态 published、撇号转义、只有 LF。看到失败。
- [ ] `node backend/scripts/generate-journal.mjs` 写出 V11。README 写明编号、重新生成的命令和冻结的时间。

### Task 2: 公开接口

**Produces:** `GET /api/v1/projects/{slug}/journal?lang=` → `JournalEntrySummary[]`；`GET /api/v1/projects/{slug}/journal/{entry}?lang=` → `JournalEntry`。

- [ ] BDD：`features/projects/journal.feature`：列表按顺序、单个节点、没有日记的项目是空列表、草稿和未知节点都是 404、未发布的项目 404。
- [ ] RED：`JournalFixtureEquivalenceTest`（三种语言，列表和每个节点都等于 `journal.json`）；`JournalDraftLeakTest`（草稿里放一个记号，读遍每个公开的 GET 地址，记号不能出现；草稿的 404 和不存在的 404 逐字相同）；`OpenApiContractTest` 加两个地址。
- [ ] GREEN；`contracts/openapi.json` 由测试写出，`pnpm gen:api`，`contract-check.ts` 加 `JournalEntrySummary` 和 `JournalEntry`。

### Task 3: 后台接口

**Produces:** `/api/v1/admin/projects/{slug}/journal`（GET 列表、POST）和 `/{entry}`（GET、PUT、DELETE）；形状是 `journal.json` 的一项，去掉 `projectSlug`，加上 `status`。

- [ ] BDD：`features/admin/journal.feature`：新节点默认草稿、发布后出现、撤回后消失、保密规则两个方向、草稿不触发重建而发布触发、没有登录是 401。
- [ ] RED：`JournalAdminTest`：每个节点 GET 再 PUT 不变；409、404、400 各种规则；哪些修改触发重建，逐个数。
- [ ] GREEN。

### Task 4: 前端接上接口

- [ ] RED：`api-source` 的列表和单个节点：200、404、500；`journalFile` 拒绝 `http://` 链接，接受 `https://` 图片。GREEN。

### Task 5: 后台编辑页

- [ ] BDD：`admin.feature`：选项目、打开节点、改成已发布、保存；草稿在列表里看得出来。
- [ ] RED：`admin-resources.test.ts`：日记表单往返不变；可空的翻译三格全空就是 null，只填一格照样发给 API 让它指出缺哪种语言；新节点的列表从 `[]` 开始。GREEN。

### Task 6: 用接口构建并比较，完整测试

- [ ] 本地起 API 和临时 PostgreSQL，`CONTENT_SOURCE=api` 构建，和默认构建逐页比较。
- [ ] 在真实的本地 API 上用后台页走一遍：新建草稿、公开接口看不到、发布、看得到。截图。
- [ ] `mvnw clean verify`、`node --test`、前端 lint、typecheck、unit、build、e2e 各一次。停掉临时程序。
