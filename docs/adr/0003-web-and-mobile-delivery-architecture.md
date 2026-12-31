# ADR-0003: Web and Mobile Delivery Architecture

- **Status:** Accepted (Pre-Coding Democratic Consensus)
- **Date:** 2026-12-30
- **Decision Makers:** 4-Seat Expert Panel
- **Reconciles:** `ORIGINAL_REQUEST.md` (R4, R5), `BR-08`, `SAHM-UX-02`, `SAHM-UX-10`, `SAHM-UX-14`, `ADV-09`, `ADV-10`, `ADV-11`, `ADV-12`, `.engineering/PROJECT_PROFILE.md`

---

## 1. Decision & Context

Requirement **R4** requires Aubbie's Appetite to work identically across Web and Mobile using golden-standard mobile-friendly development and accessibility practices, and **R5** requires automated multi-layer testing plus a real `/browser` verification pass across desktop and mobile viewports before GitHub delivery. `PROJECT_PROFILE.md` confirms the local environment has both **Node.js v22.15.1** and **.NET SDK 10.0.401** (with `maui-windows`/`maccatalyst`).

This ADR evaluates 4 materially distinct delivery architectures to determine the single best v1 stack for identical Web & Mobile UX, offline kitchen resilience, `>=48px` touch ergonomics, accessibility, CI speed, and zero-key deployment.

---

## 2. Constraints & Quality Attributes

- **REQUIRED (`R4`, `BR-08`, `SAHM-UX-14`):** Identical feature set, navigation, and workflow parity on desktop Web (`>=1280px`) and Mobile (`320px`–`430px`) with zero horizontal overflow.
- **REQUIRED (`SAHM-UX-02`, `ADV-09`, `ADV-11`):** `>=48x48px` touch targets, `>=16px` form inputs, `100dvh` + `env(safe-area-inset-*)`, WCAG 2.1/2.2 AA contrast & screen-reader semantics, Screen Wake Lock progressive enhancement (`SAHM-UX-10`).
- **REQUIRED (`ADV-10`):** Offline resilience on spotty kitchen Wi-Fi via Service Worker precaching.
- **REQUIRED (`R5`):** Automated Playwright/browser verification across desktop & mobile viewports, fast GitHub Actions CI, and zero-key static/CDN deployment (e.g., GitHub Pages / static artifact release).

---

## 3. Options Considered

### Option A: Vite + React + TypeScript Responsive PWA (`vite-plugin-pwa` / Workbox)
Single-codebase semantic HTML5 + modern CSS (`@container` queries, `dvh`, `safe-area-inset-*`, `forced-colors`) + TypeScript + React 19 SPA compiled to static assets with Workbox Service Worker precaching (`NetworkFirst` HTML, `CacheFirst` hashed bundles/catalog), Web App Manifest (`standalone` installable on iOS/Android/Desktop), Vitest + Testing Library + `axe-core` + Playwright desktop/mobile E2E.

### Option B: Next.js App Router (React SSR / Hybrid)
Full-stack React framework with Node/Edge SSR, file-system routing, and server components.

### Option C: .NET 10 Blazor WebAssembly + .NET MAUI Hybrid
C#/.NET 10 shared Razor UI compiled to WebAssembly for Web and wrapped in `.NET MAUI BlazorWebView` for native desktop/mobile shells.

### Option D: Expo / React Native Web
React Native primitives (`View`, `Text`, `Pressable`) compiled via `react-native-web` for browser and Metro/EAS for native iOS/Android binaries.

---

## 4. Comparative Scoring Matrix (1 = Weak, 5 = Strong)

| Criterion | Option A: Vite + React + TS PWA | Option B: Next.js App Router | Option C: .NET 10 Blazor WASM + MAUI | Option D: Expo / React Native Web |
|---|---|---|---|---|
| **Web & Mobile Parity & Accessibility (`R4`, `ADV-11`)** | **5** (Native `<search>`, `<dialog>`, `<label>`, ARIA, `@container`) | **5** (Same React/HTML primitives) | **3** (Razor/WASM hydration delay; heavy DOM interop for Wake Lock) | **2** (`react-native-web` abstracts HTML semantics; flaky a11y landmarks) |
| **Security & Static CSP Fit** | **5** (Zero SSR injection surface; static hash CSP / strict static hosting) | **3** (Requires Node/Edge server for per-request nonce CSP or loses SSR) | **4** (WASM CSP often requires `'wasm-unsafe-eval'`) | **4** |
| **Simplicity** | **5** (One build, one router, zero server runtime) | **3** (Server/client boundary ceremony unneeded for local-first v1) | **2** (Dual WASM + MAUI workload complexity; iOS build requires macOS) | **2** (Native/Web polyfill divergence) |
| **Testability (Vitest + Playwright + axe)** | **5** (Sub-second Vitest + instant Playwright desktop/mobile + `axe`) | **4** (Needs server start or export step) | **3** (Slow WASM cold boot in Playwright; MAUI UI tests need emulators) | **2** (RN Web test quirks + Detox/Maestro for native) |
| **Maintainability** | **5** (Ubiquitous TS + strict schema types + minimal moving parts) | **4** | **3** | **3** |
| **Reliability & Offline Kitchen PWA (`ADV-10`)** | **5** (Workbox precaches ~150KB app + catalog for instant offline boot) | **3** (SSR routes complicate offline-first fallback) | **2** (Multi-MB `.NET` WASM runtime download on first mobile load) | **3** (PWA support secondary to native) |
| **Performance / CWV (LCP / INP)** | **5** (Tiny bundle, instant static FCP/LCP, zero server TTFB) | **4** | **2** (Heavy WASM download & Mono/Interpreter startup latency) | **3** (RN-Web runtime overhead) |
| **Dependencies / Vendor Lock-In** | **5** (Standard Web APIs + React/Vite; portable to any static host) | **3** (Vercel-optimized SSR conventions) | **3** (Microsoft MAUI workload coupling) | **3** (Expo EAS ecosystem) |
| **Migration / Rollback** | **5** (Immutable static dist directories; instant rollback) | **4** | **3** | **3** |
| **CI Speed & Zero-Key Deploy (`R5`)** | **5** (~90s CI; zero-key GitHub Pages + Release tarball) | **3** (Needs SSR host or static export workarounds) | **2** (Slow SDK + workload restore; iOS store keys needed for mobile binary) | **2** (App Store/Play Store developer keys & signing required) |
| **Total (Max 50)** | **50 / 50** | **36 / 50** | **27 / 50** | **27 / 50** |

---

## 5. Panel Votes & Minority Notes

| Panelist | Vote | Rationale & Notes |
|---|---|---|
| **Frontend / Mobile PWA Architect** | **Option A** | Native semantic HTML (`<search>`, `<form>`, `<dialog>`, `<label for>`), `@container` queries, `100dvh`, `env(safe-area-inset-bottom)`, and `navigator.wakeLock` work cleanly without RN-Web or Blazor JS-interop friction. Installable on iOS/Android home screens as a standalone PWA. |
| **API & Security Engineer** | **Option A** | Eliminates SSR/server attack surfaces and `'wasm-unsafe-eval'` CSP relaxations; integrates directly with `modern-web-guidance` security, accessibility, and form guidelines. |
| **Culinary Data Systems Engineer** | **Option A** | TypeScript + Zod/strict types share the exact culinary catalog contract between build-time validation tests and runtime deterministic matching with zero serialization mismatch. |
| **DevSecOps / Operations Lead** | **Option A** | *Note on `.NET` template heritage:* Evaluated Option C carefully because `C:\PGG-Repos\_template-dotnet` uses `.NET 10`. Concluded Option A is far superior for a browser/mobile PWA: ~90s CI vs multi-minute MAUI/WASM builds, no App Store signing secrets needed for R5, and trivial adaptation of all `MeRideBike` GitHub governance, SHA-pinning, CodeQL (`javascript-typescript` + `actions`), Dependabot (`npm` + `github-actions`), and SLSA release attestations. |

**Consensus:** **4–0 Unanimous for Option A.**

---

## 6. Consequences & Rollback / Reversibility

- **Positive:** Identical Web & Mobile UX from one responsive PWA; sub-second repeat loads offline; fast Playwright desktop + mobile verification; zero-key GitHub Pages / static release deployment.
- **Trade-off:** Installed mobile experience is a standards-based PWA ("Add to Home Screen") rather than a binary App Store / Play Store listing (no native push notifications or barcode camera SDK in v1—both already out of scope per `ADV-13`).
- **Reversibility:** Pure TypeScript domain/matching core (`src/domain/`) and curated catalog (`src/data/`) are completely framework-agnostic; if native app store binaries are ever wanted in v2, Capacitor can wrap the exact Vite PWA dist bundle in <1 day without rewriting UI or logic.
- **Evidence That Would Change Choice:** Requirement for Apple App Store / Google Play binary distribution or native OS background alarms.
