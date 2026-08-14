# Phase 10 — Launch and production readiness

Status: implementation complete for repository-controlled launch work (2026-08-14).

## Implemented

- Release identity is embedded in both applications through build-time environment values: release version, commit, release channel, and schema-registry identity.
- The public site exposes a no-store `/healthz` endpoint with non-sensitive service and release metadata. It is explicitly excluded from robots crawling and marked noindex.
- The public deployment includes `/.well-known/security.txt` with the security mailbox, policy URL, language, and canonical URL.
- The workspace footer displays the release version and channel without exposing file or financial data.
- The published browser-support page now matches the measured runtime limits: 50 MiB desktop, 20 MiB mobile, and a 25 MiB desktop warning threshold.
- Tagged releases have a GitHub Actions verification workflow. It installs from the lockfile, runs the full check suite, builds both applications, records release metadata, and uploads immutable build artifacts.
- Launch checks cover health metadata, release identity, security.txt, robots exclusion, and the documented environment contract.
- Public metadata includes a web manifest, icon, generated share image, Open Graph/Twitter cards, and recoverable route/root error states.
- A Chrome CDP smoke harness exercises the production public site and private workspace without adding a browser-test dependency.
- The changelog records the launch-hardening release boundary.

## Verified locally

- All tests pass across 13 workspaces; the 10,000-entry benchmark completes within its 15-second reference budget.
- Both production builds pass; the public site generates 65 static/SSG pages plus dynamic health and search endpoints.
- Typecheck, lint, content/link, security-header/no-network, boundary, schema-provenance, workspace-privacy, and launch checks pass.
- The built route manifest includes `/healthz`. `npm run test:browser` is ready for CI/preview execution; this managed sandbox denied listener binding and its Chrome approval service timed out twice, so no browser-pass claim is recorded here.

## Deployment handoff

The repository now produces the release artifact and verification evidence, but external account actions remain operator-owned: DNS/registrar hardening, Vercel or static-host deployment, Search Console and Bing verification, IndexNow submission, mailbox configuration, monitoring integration, and launch-day rollback selection. No credentials or real statement data are stored in this repository.
