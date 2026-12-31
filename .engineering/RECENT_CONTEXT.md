# Recent Context

- **Last Completed Milestone:** `WP-001-mvp` (Stage 2 M1–M5 implementation, Gate 1 `audit=0` / `typecheck=0` / `lint=0` / `test=63/63` / `build=0` / `e2e=9/9`, Gate 2 Cold-Start Reviewer PASS + Empirical Challenger PASS w/ 4 regression tests, interactive `/browser` visual QA & 5 post-QA polish/WCAG 2.5.3 fixes re-verified on `1280x800` & `375x812`, `/ship-readiness` **READY WITH KNOWN RISKS**, `/update-system-memory` complete, and published to GitHub).
- **Repo State:** `c:\AubbiesAppetite` on branch `main`, pushed to `https://github.com/MeRideBike/AubbiesAppetite` (initial commit `31ded23` + post-QA polish commit).
- **Key Constraints to Remember:**
  - `vite.config.ts` must keep `injectRegister: false`, `manifest: false`, `base: './'` so `<meta>` CSP (`script-src 'self'`) never breaks SW registration.
  - 4 moderate dev-build-only `glob`/`minimatch` advisories exist inside `vite-plugin-pwa`/`workbox-build` (`npm audit --audit-level=high` exits `0`; browser bundle unaffected).
  - Never add external runtime APIs, inline `<script>`/`<style>`, or `dangerouslySetInnerHTML`.
