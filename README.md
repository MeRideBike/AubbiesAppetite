# Aubbie's Appetite

[![CI](https://github.com/MeRideBike/AubbiesAppetite/actions/workflows/ci.yml/badge.svg)](https://github.com/MeRideBike/AubbiesAppetite/actions/workflows/ci.yml)
[![CodeQL](https://github.com/MeRideBike/AubbiesAppetite/actions/workflows/codeql.yml/badge.svg)](https://github.com/MeRideBike/AubbiesAppetite/actions/workflows/codeql.yml)
[![Release](https://img.shields.io/github/v/release/MeRideBike/AubbiesAppetite?include_prereleases&label=release)](https://github.com/MeRideBike/AubbiesAppetite/releases)
[![License: PolyForm Noncommercial 1.0.0](https://img.shields.io/badge/License-PolyForm%20Noncommercial%201.0.0-orange)](https://polyformproject.org/licenses/noncommercial/1.0.0)

**High-ROI ideas for leftover & niche ingredients — zero login, zero tracking, 100% offline-capable.**

Aubbie's Appetite is a fast, mobile-first Progressive Web App designed for busy home cooks staring at half a jar of miso, harissa, tahini, buttermilk, ricotta, fresh dill, or leftover roasted squash. Instead of forcing a full-fridge inventory or pitching dinner-only recipes that require extra shopping, it delivers practical ideas across **three high-ROI lanes** in seconds:

- **5-Min Pivot** — immediate zero-shopping upgrades (glazes, pan sauces, dressings, spreads, snack bowls) using small leftover amounts (`1–3 tbsp`).
- **Preserve & Stretch** — safe, USDA FoodKeeper-grounded freezing and fridge-extension techniques (compound butters, portioned paste dollops, quick pickles) with zero unsafe room-temperature oil infusions.
- **Full Meals** — low-friction sheet-pan, one-pan, or stovetop meals filtered by what is actually in your pantry (`Only What I Have` vs. `+1–2 Easy Extras`).

[Architecture](https://github.com/MeRideBike/AubbiesAppetite/blob/main/docs/architecture.md) · [ADRs](https://github.com/MeRideBike/AubbiesAppetite/blob/main/docs/adr/README.md) · [Security](https://github.com/MeRideBike/AubbiesAppetite/blob/main/SECURITY.md)

## Key Guarantees

- **Zero Login & Zero Telemetry:** Opens directly to the matcher. All pantry staples, allergen/dietary exclusions, saved ideas, and Cook Mode progress live strictly in your browser (`localStorage`) with manual JSON export/import.
- **Allergen & Dietary Integrity:** Hard-excludes Top-9 FDA allergens and vegetarian/vegan conflicts across every idea, ingredient line, and suggested swap.
- **USDA FoodKeeper Grounding:** Every featured niche ingredient includes opened fridge, freezer, and food-safety vs. quality notes with USDA FSIS provenance.
- **Offline Kitchen Ready:** Bundled deterministic catalog (`catalog.v1`) precached via Workbox Service Worker with `cleanupOutdatedCaches` and a non-disruptive update prompt.
- **WCAG 2.2 AA Ergonomics:** `>= 48px` touch targets, `>= 16px` inputs, `100dvh` safe-area layout, Cook Mode (`>= 17px` steps, `0.5x / 1x / 2x` scaling, progressive Screen Wake Lock), and zero hover-only disclosures.

## Development & Verification Commands

Requires Node.js 22+:

```bash
npm ci
npm run dev
npm audit --audit-level=high
npm run typecheck
npm run lint
npm run test
npm run build
npm run test:e2e
```

## Project Structure

```text
AubbiesAppetite/
├── src/
│   ├── contracts/          # Zod schemas & canonical types (catalog, matcher, state)
│   ├── data/               # Curated 24+ niche ingredients, 72+ ideas, USDA FoodKeeper data
│   ├── engine/             # Deterministic fuzzy/alias matcher, ROI ranker & batch scaler
│   ├── state/              # Validated localStorage, ?i= URL share parser, JSON backup, Undo
│   ├── styles/             # WCAG 2.2 AA design tokens & responsive kitchen CSS
│   └── components/         # Accessible 4-view UI + Cook Mode + ErrorBoundary
├── tests/                  # Vitest (unit, contract, component) + Playwright E2E & axe-core
├── public/                 # Web App Manifest & PWA icons
├── docs/                   # Research, architecture, security/a11y reviews & ADRs
└── .github/                # SHA-pinned CI, CodeQL, Release (SLSA), Pages, rulesets & templates
```

## Security & Contributing

- **Security vulnerabilities:** Report privately via [GitHub Private Vulnerability Reporting](https://github.com/MeRideBike/AubbiesAppetite/security/advisories/new) — see [SECURITY.md](https://github.com/MeRideBike/AubbiesAppetite/blob/main/SECURITY.md).
- **Contributing:** See [CONTRIBUTING.md](https://github.com/MeRideBike/AubbiesAppetite/blob/main/CONTRIBUTING.md) (DCO + PolyForm Noncommercial 1.0.0) and [CODE_OF_CONDUCT.md](https://github.com/MeRideBike/AubbiesAppetite/blob/main/CODE_OF_CONDUCT.md).
- **Changelog:** See [CHANGELOG.md](https://github.com/MeRideBike/AubbiesAppetite/blob/main/CHANGELOG.md).

## License

Licensed under the **PolyForm Noncommercial License 1.0.0** (`SPDX: PolyForm-Noncommercial-1.0.0`):
<https://polyformproject.org/licenses/noncommercial/1.0.0>

See `LICENSE` and `NOTICE` for full terms. Commercial use requires prior written approval from the copyright holder (`ethanbianchi@gmail.com`).
