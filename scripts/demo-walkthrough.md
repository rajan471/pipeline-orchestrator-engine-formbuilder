# Demo walkthrough

Prereqs (in separate terminals):

1. Postgres: `docker compose -f pipeline_runner/engine/docker-compose.dev.yml up -d`
2. Engine: `cd pipeline_runner/engine && DATABASE_URL=postgres://engine:engine@localhost:5440/engine pnpm dev`
3. Cockpit dev: `cd pipeline_runner/engine && pnpm cockpit:dev`  (or use the built-in /cockpit served by engine after `pnpm cockpit:build`)
4. HDFC mock: `cd pipeline_runner/mock-financier-services && pnpm hdfc`
5. SBI mock (optional): `cd pipeline_runner/mock-financier-services && pnpm sbi`
6. Form builder: `cd pipeline_runner/formbuilder && pnpm dev`

## Walkthrough

1. Open cockpit at http://localhost:5173/cockpit (or http://localhost:3000/cockpit if using built assets).
2. Create an Integration: `externalRefId=hdfc-uuid`, `name=HDFC`.
3. Add a secret `hdfc.apiKey` = `hdfc-test-key` for that integration.
4. Author a JobConfig `loan-apply` with fields and an HTTP_REQUEST step targeting `http://localhost:4001/v1/applications`. Activate it.
5. Open form builder at http://localhost:5174/builder.
6. Pick HDFC → loan-apply → v1. Drag fields into steps and groups. Save & Activate.
7. Open http://localhost:5174/submit-flow/hdfc-uuid/loan-apply.
8. Fill the form. Submit. Observe RunProgress updating until status COMPLETED.
9. Back in cockpit at /cockpit/runs, find the run and inspect the timeline.

## What this demonstrates

- Catalog authoring + lint
- Form builder driven by JobConfig available-fields
- Form rendered dynamically
- POST /jobs/start triggering the runtime
- HTTP_REQUEST executor calling the HDFC mock
- Cockpit run inspector with masked snapshot
