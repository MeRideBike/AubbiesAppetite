# Architecture Decision Records (ADRs) — Aubbie's Appetite

This directory records the pre-coding democratic Architecture Decision Records produced by the **Stage 1B Expert Panel** for **Aubbie's Appetite**, reconciling `ORIGINAL_REQUEST.md` (R1–R5), `docs/research/competitive-research-report.md` (R1), `docs/research/sahm-ux-and-adversarial-report.md` (R2), and `.engineering/BUSINESS_RULES.md`.

## Expert Panel Composition

| Seat | Role | Primary Lens |
|---|---|---|
| **Seat 1** | Frontend / Mobile PWA Architect | Web & mobile parity (`R4`), touch ergonomics (`>=48px`), modern HTML/CSS/ARIA, offline PWA, CWV |
| **Seat 2** | API & Security Engineer | Trust boundaries, CSP/Trusted Types, XSS/ReDoS, zero secrets, schema/contract validation, privacy |
| **Seat 3** | Culinary Data Systems Engineer | Niche-ingredient ROI ranking, zero ghost ingredients, Top-9 allergen propagation, USDA FoodKeeper provenance |
| **Seat 4** | DevSecOps / Operations Lead | `MeRideBike` GitHub governance, PolyForm Noncommercial 1.0.0, SHA-pinned CI/CodeQL, cache lifecycle, rollback |

## ADR Index & Voting Record

| ADR | Title | Chosen Option | Panel Vote | Status | File |
|---|---|---|---|---|---|
| **ADR-0001** | Licensing and Repository Governance | PolyForm Noncommercial 1.0.0 + DCO + `MeRideBike` Hardened GitHub Standards | **4–0 Unanimous** | Accepted (Pre-Coding) | [0001-licensing-and-repository-governance.md](./0001-licensing-and-repository-governance.md) |
| **ADR-0002** | Target Audience and Zero-Login Privacy Posture | Local-First Zero-Login v1 + Client JSON Backup & Bounded URL Share-State | **4–0 Unanimous** | Accepted (Pre-Coding) | [0002-target-audience-and-zero-login-privacy-posture.md](./0002-target-audience-and-zero-login-privacy-posture.md) |
| **ADR-0003** | Web and Mobile Delivery Architecture | Vite + React + TypeScript Responsive PWA (Workbox Offline + Static Hosting) | **4–0 Unanimous** | Accepted (Pre-Coding) | [0003-web-and-mobile-delivery-architecture.md](./0003-web-and-mobile-delivery-architecture.md) |
| **ADR-0004** | v1 Workflow Scope and UX Reconciliation | Leftover-First 3-Lane Rescue + Segmented Quick/Meal Toggle + Cook Mode + Safety Guardrails | **4–0 Unanimous** | Accepted (Pre-Coding) | [0004-v1-workflow-scope-and-ux-reconciliation.md](./0004-v1-workflow-scope-and-ux-reconciliation.md) |
| **ADR-0005** | Culinary Data, Matching Engine, and API Strategy | Curated Verified Local Dataset + Deterministic Synonym/Fuzzy/ROI Matcher + Formal Schema Contracts | **4–0 Unanimous** | Accepted (Pre-Coding) | [0005-culinary-data-matching-and-api-strategy.md](./0005-culinary-data-matching-and-api-strategy.md) |

## Related Pre-Coding Review Artifacts

- [Architecture, Security, API/Contract & Operations Review](../reviews/architecture-security-ops-review.md)
- [Competitive Research Report (R1)](../research/competitive-research-report.md)
- [SAHM UX Consultation & Adversarial Review (R2)](../research/sahm-ux-and-adversarial-report.md)
