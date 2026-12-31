# Known Failures & Edge Cases

Records known edge cases, failure modes, and regression risks.

- **Dev-Build-Only `glob`/`minimatch` Moderate Advisories:** `vite-plugin-pwa@2.0.0` -> `workbox-build` pulls `glob` / `minimatch` versions with 4 moderate advisories (`npm audit --audit-level=high` exits `0`). Browser runtime and `dist/` are unaffected; monitor via Dependabot grouped `npm` updates rather than downgrading to incompatible `vite-plugin-pwa@1.1.0`.
- **Transient `npm audit` `ECONNRESET`:** Registry network hiccups can cause `npm audit` to fail transiently; retry cleanly without ignoring genuine high/critical findings.
- **Combobox Blur Dismissal (`BUG-3`):** Search combobox listboxes must close cleanly when focus moves to external filter buttons (`onBlur` / focus-outside handling), not only on `Escape` or option click.
- **Static GitHub Pages `frame-ancestors` Limitation (`SEC-05`):** `<meta>` CSP cannot enforce `frame-ancestors 'none'` per HTML specification; reverse-proxy/edge deployments must emit HTTP security headers separately.
