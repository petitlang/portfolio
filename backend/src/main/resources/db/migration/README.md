# Migrations

`V1`–`V5` may still change until the first production deploy: only throwaway
test databases have applied them so far.

From the first production deploy on, they are frozen:

- every schema change is a new migration (`V6__...`);
- stop regenerating `V2__seed_content.sql`: content then lives in the database
  and is edited in `/admin`, so `frontend/content/*.json` is no longer the truth;
- at the same time, drop the seed `--check` step from `.github/workflows/backend.yml`.
