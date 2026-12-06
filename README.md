# CAMT Tools

Browser-local utilities for inspecting, converting, and validating ISO 20022 bank account-reporting XML files (`camt.052`, `camt.053`, and `camt.054`). All file parsing stays in the browser without uploading financial statements to a server.

## Stack

- pnpm workspace (`pnpm@10.24.0`, Node `>=22.12.0`)
- Turborepo apps & packages under `apps/` and `packages/`

## Development

```bash
pnpm install
pnpm dev
```

Additional scripts:

```bash
pnpm build
pnpm lint
pnpm typecheck
```

See [docs/SPECIFICATION.md](docs/SPECIFICATION.md) and [SECURITY.md](SECURITY.md) for architecture and security notes.
