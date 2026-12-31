# ADR-0001: Licensing and Repository Governance

- **Status:** Accepted (Pre-Coding Democratic Consensus)
- **Date:** 2026-12-30
- **Decision Makers:** 4-Seat Expert Panel (Frontend/Mobile PWA Architect, API & Security Engineer, Culinary Data Systems Engineer, DevSecOps/Operations Lead)
- **Supersedes / Aligns With:** `ORIGINAL_REQUEST.md` (R5), `.engineering/PROJECT_PROFILE.md`, `C:\PGG-Repos\_template-dotnet\docs\adr\0001-polyform-noncommercial-licensing.md`, `C:\PGG-Repos\bootstrap-github-repo.ps1`

---

## 1. Decision & Context

Requirement **R5** mandates inspecting local git configuration to determine the target GitHub account (`MeRideBike`), recent project standards/templates, and publishing the completed repository following those standards. Observed evidence from `C:\PGG-Repos\_template-dotnet` and `C:\PGG-Repos\bootstrap-github-repo.ps1` establishes a strict baseline for `MeRideBike` repositories:
- `PolyForm-Noncommercial-1.0.0` licensing (`LICENSE` + `NOTICE` + DCO in `CONTRIBUTING.md`);
- Comprehensive governance files (`README.md`, `CHANGELOG.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `.editorconfig`, `.gitattributes`, `.github/CODEOWNERS`, `.github/dependabot.yml`, issue/PR templates);
- Hardened GitHub security posture (SHA-pinned Actions, `persist-credentials: false`, least-privilege `permissions`, CodeQL, dependency vulnerability auditing, SLSA build provenance attestations on `v*` tags, `ruleset-main.json` and `ruleset-tags.json`).

This ADR decides the licensing, attribution, and GitHub governance standard for **Aubbie's Appetite**, which is a web/mobile application rather than a NuGet library.

---

## 2. Constraints & Quality Attributes

- **REQUIRED:** Match `MeRideBike` (`ethanbianchi@gmail.com`) repository governance, security rulesets, and licensing conventions observed locally.
- **REQUIRED:** Zero hardcoded secrets or external registry API tokens in workflows.
- **REQUIRED:** Reproducible builds, automated vulnerability auditing, and verifiable release artifacts.
- **Simplicity & Stack Fit:** Templates designed for `.NET` NuGet packages (`.nupkg`/`.snupkg`) must be adapted cleanly to the chosen Web/PWA stack (ADR-0003) without diluting any security or governance control.

---

## 3. Options Considered

### Option A: PolyForm Noncommercial 1.0.0 + DCO + `MeRideBike` Hardened GitHub Standards (Stack-Adapted)
Adopt verbatim **PolyForm Noncommercial License 1.0.0** (`LICENSE` + `NOTICE`), DCO-under-PolyForm contribution terms (`CONTRIBUTING.md`), `SECURITY.md` with GitHub Private Vulnerability Reporting, `.github/ruleset-main.json`, `.github/ruleset-tags.json`, Dependabot, CodeQL (`actions` + `javascript-typescript`), SHA-pinned workflows, and `release.yml` publishing a reproducible `dist` archive + `SHA256SUMS.txt` + SLSA attestation (plus optional GitHub Pages deployment).

### Option B: Permissive Open Source (MIT or Apache-2.0) + Minimal CI
Use MIT/Apache-2.0 so commercial forks/re-hosting are permitted freely, with standard branch protection and lightweight CI.

### Option C: Strong Copyleft (AGPL-3.0) + Standard GitHub Governance
Use AGPL-3.0 to permit commercial use only if hosted modifications are source-released, paired with standard GitHub workflows.

---

## 4. Comparative Scoring Matrix (1 = Weak, 5 = Strong)

| Criterion | Option A: PolyForm NC 1.0.0 + `MeRideBike` Standards | Option B: MIT / Apache-2.0 | Option C: AGPL-3.0 |
|---|---|---|---|
| **Rule / R5 Template Fidelity** | **5** (Exact match to `MeRideBike` standards) | **1** (Contradicts `MeRideBike` template) | **2** (Diverges from owner standard) |
| **Security & Supply-Chain Integrity** | **5** (SHA pinning, CodeQL, rulesets, SLSA) | **3** (If minimal CI) | **3** |
| **Simplicity** | **4** (Reuses proven local templates) | **5** | **4** |
| **Testability (CI Verification)** | **5** (Required status checks in `ruleset-main.json`) | **4** | **4** |
| **Maintainability** | **5** (Dependabot + Conventional Commits + Changelog) | **4** | **4** |
| **Reliability / Operations** | **5** (Immutable `v*` tag ruleset + checksums) | **3** | **3** |
| **Performance / Scale** | **5** (Zero runtime overhead) | **5** | **5** |
| **Dependencies / Lock-In** | **5** (Standard GitHub Actions primitives) | **5** | **5** |
| **Migration / Rollback** | **4** (Copyright holder can relicense future releases) | **2** (Irrevocably grants commercial rights) | **3** |
| **Cost / Effort** | **4** (Upfront template adaptation, free on GitHub) | **5** | **4** |
| **Total (Max 50)** | **47 / 50** | **39 / 50** | **38 / 50** |

---

## 5. Panel Votes & Minority Notes

| Panelist | Vote | Rationale & Notes |
|---|---|---|
| **Frontend / Mobile PWA Architect** | **Option A** | Protects the author's creative culinary dataset and UX craft from commercial scraper clones. *Minority/Nuance Note:* GitHub's license badge renders as `Other` for PolyForm Noncommercial 1.0.0; mitigate by stating the SPDX identifier and noncommercial summary clearly at the top of `README.md` and `NOTICE`. |
| **API & Security Engineer** | **Option A** | SHA-pinned Actions (`actions/checkout`, `actions/setup-node`, `github/codeql-action`), `persist-credentials: false`, `ruleset-main.json`, and Private Vulnerability Reporting satisfy strict supply-chain hygiene. |
| **Culinary Data Systems Engineer** | **Option A** | Prevents third-party commercial apps from scraping the curated niche-ingredient and preservation catalog without permission, while letting home cooks and contributors inspect/learn freely. |
| **DevSecOps / Operations Lead** | **Option A** | Directly aligns with `bootstrap-github-repo.ps1`. Adapts `ci.yml`, `codeql.yml`, and `release.yml` from NuGet `.nupkg` checks to `npm ci` + `npm audit` + Playwright/Vitest + `dist.tar.gz` + `SHA256SUMS.txt` + SLSA attestation. |

**Consensus:** **4–0 Unanimous for Option A.**

---

## 6. Consequences & Rollback / Reversibility

- **Positive:** Full compliance with R5 and `MeRideBike` security/release standards; zero external registry credentials; verifiable supply chain.
- **Trade-off:** Noncommercial restriction prevents third parties from monetizing forks without a separate written agreement with `ethanbianchi@gmail.com`.
- **Reversibility:** As sole copyright holder (with DCO preserving noncommercial contribution terms), `MeRideBike` retains full authority to issue separate commercial licenses or relicense future versions if desired; conversely, switching *from* MIT to PolyForm later cannot revoke prior MIT grants.
- **Evidence That Would Change Choice:** Explicit instruction from the repository owner to release under a permissive OSI license (MIT/Apache-2.0).
