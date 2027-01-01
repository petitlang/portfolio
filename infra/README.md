# infra

How the API runs on the home server: five containers from `compose.yaml`.

| Container | Image | Memory | Network |
| --- | --- | --- | --- |
| `portfolio-api` | `ghcr.io/petitlang/portfolio-api:<git sha>` | 1 GB (Java heap: 576 MB) | back, monitoring |
| `portfolio-postgres` | `postgres:18` | 512 MB | back |
| `portfolio-prometheus` | `prom/prometheus:v3.13.7` (LTS, 30 days kept) | 512 MB | monitoring |
| `portfolio-node-exporter` | `prom/node-exporter:v1.13.1` | 64 MB | monitoring |
| `portfolio-cadvisor` | `ghcr.io/google/cadvisor:v0.61.1` | 256 MB | monitoring |

Only the API publishes a port, on `127.0.0.1:${API_PORT}`; Cloudflare Tunnel
forwards `api.petitlang.fyi` to it. The `monitoring` network has no Internet
access. Actuator answers on the API's internal port 8081, which Prometheus
scrapes and nothing publishes.

## First setup (owner)

1. Copy `.env.example` to `.env` next to `compose.yaml` and fill in real values.
   `.env` is never committed.
2. Cloudflare Tunnel: route `api.petitlang.fyi` to `http://127.0.0.1:<API_PORT>`.
3. Cloudflare R2:
   - a bucket for uploads, with a public custom domain (put it in `ASSETS_PUBLIC_BASE_URL`)
     and an API token limited to that bucket (`R2_*`);
   - a bucket for backups with its own token (`BACKUP_R2_*`) and a lifecycle rule that
     deletes objects under `postgres/` after 14 days.
4. GitHub: a fine-grained token with "Contents: read and write" on `petitlang/portfolio`
   (`GITHUB_DISPATCH_TOKEN`), so saving content in `/admin` rebuilds the site.
5. Demos behind Cloudflare Access (CampusMart at `ctf2.petitlang.fyi`): a service token
   allowed by the application's Access policy (`OPS_ACCESS_CLIENT_ID`, `OPS_ACCESS_CLIENT_SECRET`),
   so the status checks reach the demo rather than the Access login. Only the hosts in
   `OPS_ACCESS_HOSTS` get it; without it, a check that lands on the login counts as down.
6. If the GHCR package is private: `docker login ghcr.io` on the server with a read-only token.
7. Start everything: `docker compose up -d`, then `./deploy.sh <git sha>` for the API.
8. Open `https://petitlang.fyi/admin/`, use "First visit" with `ADMIN_SETUP_TOKEN` to
   register a passkey, then empty `ADMIN_SETUP_TOKEN` in `.env` and redeploy.
9. Nightly backup, with cron:

   ```
   0 3 * * * <checkout>/infra/backup.sh >> <checkout>/infra/backup.log 2>&1
   ```

9. Once the API is live, set the repository variables `CONTENT_SOURCE=api`,
   `API_BASE_URL=https://api.petitlang.fyi` and `LIVE_STATUS=on`, so the site is
   built from the API and the ops panel shows live status. Until `LIVE_STATUS` is
   `on`, the deployed site never calls the API from the browser.

## Deploying a new version

CI pushes `ghcr.io/petitlang/portfolio-api:<sha>` for every commit on `main`.

```
./deploy.sh <sha>
```

It pulls and starts that image, waits up to 90 s for `/readyz`, and on failure
starts the previous version again (kept in `.deployed-tag`) and exits with 1.

## Tests

```
node --test "infra/tests/*.test.mjs"
```

They check the compose rules (limits, ports, networks, pinned images) with
`docker compose config`, and run `deploy.sh` against stub `docker` and `curl`.
