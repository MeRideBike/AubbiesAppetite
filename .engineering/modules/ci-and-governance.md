# Module: PWA Build, GitHub Governance & CI/CD (`vite.config.ts`, `index.html`, `.github/*`)

- **Status:** `CURRENT` (Pre-commit working tree; local build, lint, audit, and secret scan passed; GitHub remote push pending final R5 step)
- **Owned Files:**
  - `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `src/vite-env.d.ts`, `index.html`, `public/{manifest.webmanifest,icons/*}`
  - Governance: `LICENSE`, `NOTICE`, `.editorconfig`, `.gitattributes`, `.gitignore`, `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `CHANGELOG.md`, `README.md`
  - `.github/{CODEOWNERS,dependabot.yml,pull_request_template.md,ruleset-main.json,ruleset-tags.json,ISSUE_TEMPLATE/*,workflows/{ci,codeql,release,pages}.yml}`
- **Security & Governance Controls:**
  - `PolyForm-Noncommercial-1.0.0` (`LICENSE` + `NOTICE` w/ `Required Notice:`) + DCO (`CONTRIBUTING.md`), SemVer `0.1.0` synced across `package.json`, `CHANGELOG.md`, and `SECURITY.md`.
  - Strict `<meta>` CSP (`script-src 'self'`, `style-src 'self'`, `connect-src 'self'`), `injectRegister: false`, `manifest: false`, `base: './'`, Workbox `cleanupOutdatedCaches: true` & `clientsClaim: true`, PNG icons (`192`, `512`, `maskable-512`, `apple-touch-icon`) + `favicon.svg`.
  - Workflows use strictly SHA-pinned `actions/*` & `github/*` steps (`npx playwright install --with-deps chromium`), `persist-credentials: false`, least-privilege `permissions`, `ruleset-main.json` checks matching `build-and-test`, `Analyze (actions)`, and `Analyze (javascript-typescript)`, and `release.yml` w/ `SHA256SUMS.txt` + SLSA provenance (`actions/attest-build-provenance`).
- **Invalidation:** Re-verify `npm audit`, `vite build`, offline E2E, and workflow/ruleset context parity on any dependency or `.github/` edit.
