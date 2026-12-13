# Staging browser checks

These Node CommonJS scripts exercise real browser workflows; they are test tooling
and are not bundled into the Next.js application. Run commands from the client repo.

```powershell
npm install --prefix .cache/browser-e2e --no-save --package-lock=false --ignore-scripts playwright@1.58.2
node scripts/e2e/staging/documents.cjs
node scripts/e2e/staging/skin.cjs
node scripts/e2e/staging/litellm.cjs
node scripts/e2e/staging/care-agent.cjs
node scripts/e2e/staging/grafana.cjs
```

Requires installed Chrome and the corresponding running isolated staging services.
The default AI checkout is the sibling `medicalcare-ai`; set `MEDICALCARE_AI_ROOT`
for another checkout location. Runtime fixtures, credentials, and evidence retain
their existing AI cache locations. No credentials or model artifacts are copied
into this repo. The installed Playwright cache is ignored by Git.

Prepare fresh Care fixtures with the AI staging API E2E runner before the booking
browser test; rerunning on an occupied fixture slot can fail. The Core fixture
script lives in `medicalcare-core/scripts/staging/seed.cjs` and is piped into the
isolated Core container by the AI E2E runners; do not run it against other databases.
