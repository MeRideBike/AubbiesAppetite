# Architecture Overview — Aubbie's Appetite

**Status:** Approved Pre-Coding Architecture (Stage 1C)  
**ADRs:** [ADR-0001](./adr/0001-licensing-and-repository-governance.md) through [ADR-0005](./adr/0005-culinary-data-matching-and-api-strategy.md)  
**Detailed Reviews:** [Architecture, Security, API/Contracts & Ops](./reviews/architecture-security-ops-review.md) | [Accessibility & Semantic Testing](./reviews/accessibility-and-semantic-testing-review.md)

---

## 1. Architectural Style & Core Principles

Aubbie's Appetite is a **local-first, zero-login, offline-capable Responsive Progressive Web Application (PWA)** built with **Vite + React 19 + TypeScript + Zod + Workbox (`vite-plugin-pwa`)**.

Key architectural choices (all 4–0 unanimous across the Stage 1B Expert Panel):
1. **Zero-Server / Zero-PII Client Execution (`ADR-0002`, `ADR-0005`):** All ingredient matching, ROI ranking, Top-9 allergen + Vegetarian/Vegan filtering, quantity scaling, and Cook Mode checklists execute deterministically in the browser against a curated, build-verified culinary catalog (`catalog.v1`). No accounts, no backend database, no third-party tracking, and no client-bundled API keys.
2. **Single-Codebase Web & Mobile Parity (`ADR-0003`, `R4`):** Semantic HTML5 + modern CSS (`@container`, `100dvh`, `env(safe-area-inset-*)`, `clamp()`) delivers identical capabilities across desktop Web (`>=1280px`) and mobile browsers/installed PWAs (`320px`–`430px`) with `>=48px` touch targets, PNG PWA icons (`192x192`, `512x512`, maskable, Apple touch icon), and WCAG 2.2 AA contrast.
3. **3-Lane ROI & Safety Architecture (`ADR-0004`, `ADR-0005`):** Every featured niche leftover ingredient supports **5-Minute Flavor Pivots**, **Preserve & Stretch** (freezing/compound butters/herb oils with explicit chill/freeze limits), and **Low-Friction Meals**, grounded in **USDA FoodKeeper** storage timelines and verified Top-9 allergen & dietary propagation. View state uses React state + bounded `?i=` query params (no path routing, preserving `./` relative PWA compatibility).

---

## 2. Module Boundaries & Data Flow

```text
[Untrusted: Search Input / URL ?i=... / localStorage / JSON Backup]
                         │
                         ▼ (Zod validation + length/char bounds)
               [src/state/ & src/contracts/]
                         │
                         ▼ (MatchQuery + UserLocalState)
      [src/engine/ — Deterministic Matcher, Normalizer, Scaler]
                         ▲
                         │ (CatalogV1 + FoodKeeper provenance)
            [src/data/ — Curated Verified Dataset]
                         │
                         ▼ (MatchResult + fallback + safeSwaps)
      [src/components/ & src/styles/ — Escaped React VDOM + Cook Mode]
```

| Layer | Directory | Responsibility |
|---|---|---|
| **Contracts** | `src/contracts/` | Authoritative Zod schemas & TypeScript types (`Ingredient`, `IdeaItem`, `SwapRule`, `FoodSafetyGuidance`, `UserLocalState`, `MatchQuery`, `MatchResult`, `CatalogV1`). |
| **Catalog Data** | `src/data/` | Curated 24+ niche/leftover ingredients, conservative pantry basics & editable staples, 72+ verified 3-lane ideas, inline swaps, and USDA FoodKeeper storage records. |
| **Domain Engine** | `src/engine/` | Pure functions: diacritic/plural/alias/bounded-Levenshtein normalization (no dynamic `RegExp`), Top-9 allergen hard exclusion (ideas + swaps), ROI ranking, scaling, honest empty fallback. |
| **Client State** | `src/state/` | Validated `localStorage` (`aubbies_appetite_state_v1`) with corrupt-data recovery, bounded `?i=` URL share parser/serializer, `<=64 KB` JSON backup export/import, and 8s Undo stack. |
| **Kitchen UI** | `src/components/`, `src/styles/` | Accessible 4-view thumb-zone/top-nav shell (`Match`, `Saved`, `Pantry`, `Safety & Prefs`), Idea Detail & Cook Mode (`navigator.wakeLock`, persisted step checks), `UndoToast`, `ErrorBoundary`. |

---

## 3. Trust Boundaries, Security & Food-Safety Controls

- **XSS & Injection (`SEC-01`):** Zero `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or raw HTML interpolation; URL `?i=` IDs are allowlisted against `CatalogV1` (`<=15` items, `<=512` query bytes). Static `<meta>` CSP enforces `default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'; base-uri 'self'; connect-src 'self'`. *(Reverse-proxy deployments should additionally emit HTTP `frame-ancestors 'none'` and `X-Content-Type-Options: nosniff` headers.)*
- **ReDoS & Corrupt State (`SEC-02`, `SEC-03`):** Search normalization uses linear tokenization and length-capped (`<=60` chars) Damerau-Levenshtein matching—never `new RegExp(userInput)`. Persisted/imported JSON rejects prototype-pollution keys and resets cleanly to safe defaults if corrupted.
- **Food Safety & Allergens (`SEC-06`, `ADV-05`, `ADV-06`):** Automated CI contract tests verify exact Top-9 allergen propagation across all ingredients, ideas, and swaps, enforce USDA FoodKeeper provenance, verify zero ghost ingredients, and ban unsafe room-temperature oil/meat/rice rescue advice.

---

## 4. Offline PWA & Deployment Operations

- **Workbox Precache (`vite-plugin-pwa`):** Single-bundle coupling imports `CatalogV1` into the content-hashed JS chunk graph so app logic and culinary/safety data are always version-locked. Configured with `injectRegister: false` (registered via `virtual:pwa-register/react` with zero inline `<script>` tags to satisfy `script-src 'self'` CSP), `manifest: false` (using `public/manifest.webmanifest` cleanly), `cleanupOutdatedCaches: true`, `clientsClaim: true`, and `registerType: 'prompt'` so mid-cook users are never unexpectedly reloaded.
- **Static Hosting & CI/CD (`ADR-0001`):** GitHub Actions (`ci.yml`, `codeql.yml`, `pages.yml`, `release.yml`) use strictly SHA-pinned `actions/*` and `github/*` steps (zero third-party actions), `npm ci`, `npm audit --audit-level=high`, Vitest (unit + contract + component), Playwright + `@axe-core/playwright` across desktop & mobile viewports, and SLSA build provenance attestations on immutable `v*` release tags.
