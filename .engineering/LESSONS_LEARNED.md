# Lessons Learned

Records operational, architectural, and defect-prevention discoveries.

- **2026-12-30 — CSP `script-src 'self'` vs. `vite-plugin-pwa`:** Default `injectRegister: 'auto'` injects an inline `<script>` that strict `<meta>` CSP blocks silently; always use `injectRegister: false` + `virtual:pwa-register/react` and `manifest: false` with a static `public/manifest.webmanifest`.
- **2026-12-30 — Undo Snapshot Isolation (`BUG-1`):** Restoring a whole-state snapshot on Undo clobbers concurrent state edits (like enabling an allergen exclusion) made during the 8-second toast window. Undo actions must revert only the targeted operation's delta.
- **2026-12-30 — Windows Playwright Preview Host Binding:** Binding `playwright.config.ts` `webServer` explicitly to `http://127.0.0.1:4173` (`--host 127.0.0.1 --strictPort`) avoids Windows IPv6 `::1` vs `127.0.0.1` connection hangs, and offline PWA tests must wait for `navigator.serviceWorker.ready` + controller before `context.setOffline(true)`.
- **2026-12-30 — Shared Badge Formatters (`BUG-4`):** Computing derived presentation labels (like `amountBadgeLabel`) in a single shared helper prevents subtle copy divergence between primary (`MatchView`) and secondary (`SavedView`) card lists.
