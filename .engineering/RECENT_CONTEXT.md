# Recent Context

- **Last Completed Milestone:** `WP-001-mvp` (Stage 2 M1–M5 implementation, Gate 1 `audit=0` / `typecheck=0` / `lint=0` / `test=60/60` / `build=0` / `e2e=9/9`, Gate 2 Cold-Start Reviewer PASS + Empirical Challenger PASS w/ 4 permanent regression tests, `/ship-readiness` **READY WITH KNOWN RISKS**, `/update-system-memory` complete).
- **Repo State:** `c:\AubbiesAppetite` on branch `main` (pre-commit working tree; ready for final `/browser` visual pass, initial `git commit`, pre-flight leak scan, and `bootstrap-github-repo.ps1` publish to `MeRideBike/AubbiesAppetite`).
- **Key Constraints to Remember:**
  - `vite.config.ts` must keep `injectRegister: false`, `manifest: false`, `base: './'` so `<meta>` CSP (`script-src 'self'`) never breaks SW registration.
  - 4 moderate dev-build-only `glob`/`minimatch` advisories exist inside `vite-plugin-pwa`/`workbox-build` (`npm audit --audit-level=high` exits `0`; browser bundle unaffected).
  - Never add external runtime APIs, inline `<script>`/`<style>`, or `dangerouslySetInnerHTML`.
