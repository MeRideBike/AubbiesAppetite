# Project Profile — Aubbie's Appetite

## System Overview
- **Name:** Aubbie's Appetite (`aubbies-appetite` / `AubbiesAppetite`)
- **Version:** `0.1.0`
- **Workspace Path:** `c:\AubbiesAppetite`
- **Git Branch:** `main` (pre-commit working tree ready for final `/browser` verification and `MeRideBike` GitHub publish)
- **Target GitHub Repository:** `MeRideBike/AubbiesAppetite` (`ethanbianchi@gmail.com`; `gh` CLI authenticated as `MeRideBike`)
- **Primary Stack (ADR-0003 & ADR-0005):** Vite `7.3.8` + React `19.1.0` + TypeScript `5.8.3` (strict) + Zod `4.6.7` + `vite-plugin-pwa` `2.0.0` (Workbox); Vitest `5.1.2` + Testing Library + Playwright `1.66.1` + `@axe-core/playwright` `4.14.1`
- **Architecture Pattern:** Local-First Zero-Login Responsive PWA with Curated Verified Culinary Catalog (`catalog.v1`: 45 ingredients, 27 niche orphans, 101 ideas, `USDA-FoodKeeper-2024.1`) and Pure Deterministic Matching/ROI Engine (`src/engine/`)

## Local Runtime & Tooling (OBSERVED)
- **OS:** Windows (`10.0.26300`, `win-x64`), PowerShell 5.1
- **Git:** `c:\AubbiesAppetite` on branch `main`; `user.name=Luci`, `user.email=ethanbianchi@gmail.com`
- **GitHub CLI (`gh`):** `2.103.3` (authenticated as `MeRideBike`, scopes: `gist`, `read:org`, `repo`, `workflow`)
- **Node.js / npm:** `v22.15.1` / `11.5.2`

## Canonical Build, Check & Test Commands (VERIFIED)
- **Install (deterministic):** `npm ci`
- **Local Dev Server:** `npm run dev` (`vite`)
- **Preview Built PWA:** `npm run preview` (`vite preview`)
- **Security Audit:** `npm audit --audit-level=high` (Exit `0`; 4 moderate dev-build-only `glob`/`minimatch` advisories)
- **Typecheck:** `npm run typecheck` (`tsc --noEmit`)
- **Lint:** `npm run lint` (`eslint .`)
- **Unit + Contract + Component Tests:** `npm run test` (`vitest run` — 6 files, 60/60 passed)
- **Production PWA Build:** `npm run build` (`vite build` — 10 precache entries, 596.54 KiB)
- **E2E Desktop + Mobile + Accessibility (`axe-core`):** `npm run test:e2e` (`playwright test` — 9/9 passed across `1280x800`, `375x812`, `320x568`)

## Target GitHub Repository Standards (`MeRideBike`)
Implemented in `c:\AubbiesAppetite` matching `C:\PGG-Repos\_template-dotnet` and `C:\PGG-Repos\bootstrap-github-repo.ps1`:
- **Licensing & Governance:** Verbatim `PolyForm-Noncommercial-1.0.0` `LICENSE` + `NOTICE` (`Required Notice:`), `docs/adr/`, `docs/architecture.md`, `SECURITY.md`, `CONTRIBUTING.md` (Conventional Commits + DCO), `CODE_OF_CONDUCT.md`, `CHANGELOG.md` (`0.1.0`), `.editorconfig`, `.gitattributes`.
- **`.github/` Hardening:** `CODEOWNERS` (`* @MeRideBike`), `dependabot.yml` (`github-actions` + `npm`), issue/PR templates, SHA-pinned `actions/*` & `github/*` workflows (`ci.yml`, `codeql.yml`, `release.yml` w/ `SHA256SUMS.txt` + SLSA attestation, `pages.yml`), `ruleset-main.json` (`build-and-test`, `Analyze (actions)`, `Analyze (javascript-typescript)`), `ruleset-tags.json`.

## Quality & Rigor Classification
- **Default Rigor Mode:** **STANDARD** (elevated verification on **food-safety/USDA FoodKeeper accuracy**, **Top-9 allergen + Vegetarian/Vegan propagation**, **XSS/ReDoS/storage boundaries**, **WCAG 2.2 AA accessibility**, and **desktop/mobile parity**).
- **Assurance Register:** Tracked across 38 semantic units in `.engineering/ASSURANCE.md`.
