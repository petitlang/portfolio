# Migrations

`V1`–`V5` have been frozen since the first production deploy on 2026-12-13,
and `V6` since its deploy the same day: production has applied them, so never
edit them (Flyway would refuse to start). A migration freezes as soon as it is deployed.

- every schema change is a new migration (`V7__...`, `V8__...`);
- content changes go in a new migration or through `/admin`: content now lives
  in the database, so `V2__seed_content.sql` is no longer regenerated from
  `frontend/content/*.json` and CI no longer runs the seed `--check`;
- a content migration also updates `frontend/content/*.json`, so the fixture
  equivalence tests keep checking the API against what the static site shows.
