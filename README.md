<div align="center">
  <br />
  <img src="web/public/icon.svg" width="84" height="84" alt="Autofit" />
  <h1>Autofit</h1>
  <p><em>An opinionated, self-hosted tracker for strength, health, and daily habits — unified into one evolving score.</em></p>
  <p>
    <img src="https://img.shields.io/badge/version-v0.1.0-0b7f6b?style=flat-square" alt="v0.1.0" />
    <img src="https://img.shields.io/badge/go-single_binary-1f2937?style=flat-square" alt="Go single binary" />
    <img src="https://img.shields.io/badge/storage-SQLite_WAL-1f2937?style=flat-square" alt="SQLite WAL" />
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-1f2937?style=flat-square" alt="MIT License" /></a>
  </p>
</div>

<br />

**Autofit** goes beyond workout logging, bringing strength, cardio, sleep, body composition, mobility, and daily habits into an evolving composite score computed on demand from raw data you own.

---

## Core Ideas

- **Evolving composite, raw ground truth:** Derived scores are never persisted. Update your targets, weights, or focus phase and your entire history recalculates immediately from immutable raw data.
- **Phases & calm focus:** Push 1–2 pillars while holding the rest above a floor, and feature-flag off everything you aren't actively tracking yet.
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

CLI utilities:

```bash
./autofit version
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
