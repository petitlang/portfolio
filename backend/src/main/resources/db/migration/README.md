# Migrations

`V1`–`V5` have been frozen since the first production deploy on 2026-12-13,
and `V6`–`V9` since their own deploys: production has applied them, so never
edit them (Flyway would refuse to start). A migration freezes as soon as it is deployed.

- every schema change is a new migration, numbered after the last one;
- `V9_1` ships before `V10` and `V11`, which the project timelines bring: once
  production has a higher version, Flyway refuses a lower one that is new;
- content changes go in a new migration or through `/admin`: content now lives
  in the database, so `V2__seed_content.sql` is no longer regenerated from
  `frontend/content/*.json` and CI no longer runs the seed `--check`;
- a content migration also updates `frontend/content/*.json`, so the fixture
  equivalence tests keep checking the API against what the static site shows.

## The project journals

- `V10__project_journal.sql` is the table. `V11__journal_content.sql` holds the
  published entries and is generated from `frontend/content/journal.json`.
  Until `V11` is deployed, change the JSON and run

  ```
  node backend/scripts/generate-journal.mjs
  ```

  If you forget, `JournalFixtureEquivalenceTest` fails. Once `V11` is deployed it
  is frozen like the others: delete the generator and its test.
- This repository is public. A draft exists only in the database, written
  through `/admin`: never put one in a migration or in the JSON.
