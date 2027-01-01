# petitlang.fyi

Personal website of Mouzheng LI: a LinkedIn-style profile, live demos of projects running on a home server, and an ops panel showing how it all fits together. French, English and Chinese.

Live at **https://petitlang.fyi** (once deployed).

## Architecture

```mermaid
flowchart LR
  visitor[Visitor] -->|HTTPS| cf[Cloudflare<br/>static pages + CDN]
  cf -->|tunnel, api.petitlang.fyi| api[Spring Boot API]
  api --> db[(PostgreSQL 18)]
  api -->|PromQL| prom[Prometheus]
  prom --> node[node_exporter]
  prom --> cadvisor[cAdvisor]
  api -->|repository_dispatch| gh[GitHub Actions]
  gh -->|rebuild| cf
  api -->|uploads| r2[Cloudflare R2]
  cf -->|subdomains| demos[Project demos]
```

- `frontend/` — Next.js static export in three languages, served by Cloudflare. Pages read content through a `ContentSource`: the JSON files in `frontend/content/` (the default, and what tests use) or the API (`CONTENT_SOURCE=api`). In the browser, the ops panel and the live demos poll the API's status every 10 seconds (unless the build sets `NEXT_PUBLIC_LIVE_STATUS=off`); `/admin/` is the owner's editor.
- `backend/` — Spring Boot API: site content in three languages, live status of the home-server services, and the admin API (passkey sign-in).
- `infra/` — five containers for the home server (`compose.yaml`), Prometheus configuration, deploy with rollback, nightly backups. See [`infra/README.md`](infra/README.md).
- `contracts/openapi.json` — the API contract, written by the backend tests; the frontend generates its types from it.

### Backend modules

Package by feature with Spring Modulith; each module's `internal` package is private to it, and a test verifies the module boundaries.

| Module | What it does |
| --- | --- |
| `profile` | Profile, experiences, education, skills: public reads and admin edits |
| `project` | Projects, their metrics and their build journals (drafts are seen only by the admin): public reads and admin edits |
| `ops` | Service diagram; checks every service each 15 s, applies the status rules, records incidents; status, uptime and metric series endpoints |
| `assets` | Image and PDF uploads to Cloudflare R2 |
| `publish` | After a burst of saves, asks GitHub Actions to rebuild the site |
| `security` | Filter chains, passkeys, CSRF, the one-time first-passkey setup |
| `shared` | Translated text, languages, problem details, the `ContentChanged` event |

## Stack

- **Backend:** Java 25, Spring Boot 4.2 (Spring MVC on virtual threads), Spring Modulith 2.2, Spring Data JPA, Flyway, PostgreSQL 18, Spring Security passkeys, springdoc-openapi, Micrometer + Prometheus, AWS SDK (S3 API for R2) · JUnit 6, Cucumber, Testcontainers.
- **Frontend:** Next.js 16 (App Router, static export), React 19, TypeScript, Tailwind CSS 4, next-intl, React Flow, TanStack Query, openapi-fetch, Zod · Vitest, Playwright + playwright-bdd (Gherkin), Biome.
- **Infrastructure:** Docker Compose, Prometheus, node_exporter, cAdvisor, Cloudflare (Workers static assets, Tunnel, R2), GitHub Actions and GHCR.

## Run it locally

Frontend — requires Node 22+ and pnpm:

```bash
cd frontend
pnpm install
pnpm dev            # http://localhost:3000/fr/
pnpm lint && pnpm typecheck && pnpm test
pnpm build          # static site in out/
pnpm test:e2e       # Gherkin scenarios against out/, served by wrangler dev
pnpm gen:api        # regenerate src/lib/api/schema.d.ts from contracts/openapi.json
pnpm icons          # redraw favicon.ico and apple-icon.png from src/app/icon.svg
```

Watch the browser during end-to-end tests with `HEADLESS=false SLOWMO=500 pnpm test:e2e`, or use an installed Chrome with `PW_CHANNEL=chrome`. Every scenario saves a trace in `test-results/`; open one with `pnpm exec playwright show-trace <file>.zip`.

Backend — requires JDK 25 and Docker (PostgreSQL runs in a container):

```bash
cd backend
./mvnw spring-boot:test-run -Dspring-boot.run.main-class=fyi.petitlang.portfolio.TestPortfolioApplication
                    # API on http://localhost:8080 with a throwaway PostgreSQL 18
./mvnw verify       # JUnit + Cucumber scenarios, writes contracts/openapi.json
```

Build the frontend from the running API with `CONTENT_SOURCE=api NEXT_PUBLIC_API_BASE_URL=http://localhost:8080 pnpm build`. Next.js keeps the API's answers between builds on the same machine: delete `frontend/.next/cache/fetch-cache` first, or the site shows old content.

Other checks:

```bash
node --test "backend/scripts/*.test.mjs" "infra/tests/*.test.mjs"
```

## How it is built

Test first, in small cycles, each phase in its own commit:

- `BDD:` acceptance scenarios in Gherkin (`frontend/tests/e2e/features/`, `backend/src/test/resources/features/`) with page objects and step definitions;
- `RED:` a failing test, watched failing for the right reason;
- `GREEN:` the smallest change that makes the tests pass;
- `BLUE:` refactoring with the tests still green.

Expected values in tests come from the specification or the content files, never from what the code currently returns. The public API is checked field by field against `frontend/content/*.json` in all three languages, and a compile-time check fails `pnpm typecheck` when the API contract and the frontend's content types drift apart.

## Configuration

Secrets never go in this repository; only `.env.example` files with example values do.

| Where | Variables |
| --- | --- |
| `frontend/.env.example` | `CONTENT_SOURCE`, `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_LIVE_STATUS` |
| `infra/.env.example` | API port, database, passkeys and the one-time setup token, GitHub dispatch token, R2 for uploads and backups, the Cloudflare Access service token for checks of protected demos |
| GitHub Actions secrets | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` |
| GitHub Actions variables | `CONTENT_SOURCE` (`api` once the API is live), `API_BASE_URL`, `LIVE_STATUS` (`on` once the API is live; off by default) |
