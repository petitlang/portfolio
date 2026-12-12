# petitlang.fyi

Personal website of Mouzheng LI: a LinkedIn-style profile, live demos of projects running on a home server, and an ops panel showing how it all fits together. French, English and Chinese.

Live at **https://petitlang.fyi** (once deployed).

## Architecture

```mermaid
flowchart LR
  visitor[Visitor] -->|HTTPS| cf[Cloudflare<br/>static pages + CDN]
  cf -->|tunnel| api[Spring Boot API]
  api --> db[(PostgreSQL)]
  api -->|PromQL| prom[Prometheus]
  prom --> node[node_exporter]
  prom --> cadvisor[cAdvisor]
  cf -->|subdomains| demos[Project demos]
```

- `frontend/` — Next.js static export in three languages, served by Cloudflare. Content comes from a `ContentSource`: local JSON files today, the Spring Boot API later, with no page changes.
- `backend/` — Spring Boot API (next phase).
- `infra/` — deployment files for the home server (next phase).

## Stack

Next.js 16 (App Router, static export), React 19, TypeScript, Tailwind CSS 4, next-intl, React Flow, Zod · Vitest, Playwright + playwright-bdd (Gherkin), Biome · Cloudflare Workers static assets, GitHub Actions.

## Run it locally

Requires Node 22+ and pnpm.

```bash
cd frontend
pnpm install
pnpm dev            # http://localhost:3000/fr/
pnpm lint && pnpm typecheck && pnpm test
pnpm build          # static site in out/
pnpm test:e2e       # Gherkin scenarios against out/, served by wrangler dev
```

Watch the browser during end-to-end tests with `HEADLESS=false SLOWMO=500 pnpm test:e2e`. Every scenario saves a trace in `test-results/`; open one with `pnpm exec playwright show-trace <file>.zip`.

## How it is built

Test first, in small cycles, each phase in its own commit:

- `BDD:` acceptance scenarios in Gherkin (`frontend/tests/e2e/features/`) with page objects and step definitions;
- `RED:` a failing unit test;
- `GREEN:` the smallest change that makes the tests pass;
- `BLUE:` refactoring with the tests still green.

Expected values in tests come from the specification, never from what the page currently shows.

## Configuration

Secrets never go in this repository. `frontend/.env.example` lists the variables; real values live in a `.env` on the server and in GitHub Actions secrets (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`).
