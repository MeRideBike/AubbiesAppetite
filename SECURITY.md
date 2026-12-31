# Security Policy

## Supported Versions

| Version | Supported |
|---|---|
| `0.1.0` | Yes |

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

Use **GitHub Private Vulnerability Reporting** to submit a confidential report:
<https://github.com/MeRideBike/AubbiesAppetite/security/advisories/new>

Include, if possible:
- Affected version and commit SHA
- Minimal reproduction steps or failing test case
- Expected vs. actual behavior

## Scope

In-scope reports for `aubbies-appetite` include:
- DOM XSS, URL/storage/backup injection, prototype pollution, or ReDoS flaws in client code
- Content Security Policy (CSP) or Service Worker cache-integrity weaknesses
- Allergen propagation omissions or unsafe food-preservation guidance in the culinary catalog
- Build/release workflow supply-chain vulnerabilities

## Security Posture & Static Hosting Headers

`index.html` enforces a strict `<meta http-equiv="Content-Security-Policy">` (`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self';`).

Note: Per the HTML specification, `frame-ancestors 'none'` cannot be enforced via `<meta>` tags. When deploying behind a custom reverse proxy or edge host (Cloudflare, Netlify, Vercel, Nginx), configure HTTP response headers:
- `Content-Security-Policy: frame-ancestors 'none'; ...`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), geolocation=(), microphone=()`

## Response Targets

- **Initial acknowledgment:** within 5 business days
- **Triage & fix timeline:** prioritized based on severity; patched releases published via GitHub Releases with updated `SHA256SUMS.txt` and SLSA build provenance attestations.
