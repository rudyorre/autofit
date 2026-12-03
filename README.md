<p align="left">
  <img src="web/public/icon.svg" width="52" height="52" alt="Autofit logo" />
</p>

# Autofit

An opinionated, self-hosted personal fitness function. Like an objective function in machine learning, Autofit models fitness as an evolving composite across multiple aspects of life — strength, cardio, sleep, body composition, mobility, and daily habits — computed transparently on demand from raw logs you own.

## Core Ideas

- **Evolving composite, raw ground truth:** Derived scores are never persisted. Change your targets, formulas, or focus phase and your entire history recalculates immediately from immutable raw data.
- **Phases & calm focus:** Pick 1–2 pillars to push while holding the rest above a floor, and feature-flag off everything you aren't actively tracking yet.
- **Honest longitudinal trends:** Multi-horizon history (`1M`, `3M`, `YTD`, `1Y`, `ALL`) with explicit no-data gaps, plateau detection, and separate equipment curves (45 lb barbell vs. Smith machine vs. dumbbells).
- **Zero lock-in:** Single static pure-Go binary (`CGO_ENABLED=0`), embedded TypeScript PWA, SQLite in WAL mode, automatic pre-migration snapshots, and one-click CSV/JSON export.

## Quick Start

```bash
# Build frontend assets into internal/ui/dist
npm --prefix web install && npm --prefix web run build

# Build static Go binary
CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o autofit ./cmd/autofit

# Run locally (creates SQLite WAL database automatically)
./autofit serve -addr :8080 -db ./data/local/autofit.db
```

Optional CLI utilities:

```bash
./autofit import-xlsx <file.xlsx | google-sheet-url>
./autofit backup -db ./data/local/autofit.db
./autofit export-csv -db ./data/local/autofit.db ./exports
```

## Homelab / Tailscale

```bash
cp .env.example .env
docker compose up -d --build
```

Supports automatic Tailscale identity headers (`AUTOFIT_TAILSCALE_AUTH=true`) or single-owner passphrase auth (`AUTOFIT_OWNER_SECRET`).

## Tests

```bash
CGO_ENABLED=0 go test ./...
```

## License

[MIT](./LICENSE)
