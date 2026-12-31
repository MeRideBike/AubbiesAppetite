# ADR-0002: Target Audience and Zero-Login Privacy Posture

- **Status:** Accepted (Pre-Coding Democratic Consensus)
- **Date:** 2026-12-30
- **Decision Makers:** 4-Seat Expert Panel
- **Reconciles:** `BR-01`, `SAHM-UX-01`, `SAHM-UX-09`, `SAHM-UX-14`, `ADV-01`, `ADV-03`, `ADV-04`, `ADV-13`

---

## 1. Decision & Context

R1 Competitive Research revealed that mandatory onboarding, account creation, and barcode/pantry-ledger setup trigger >70% bounce rates or 2–3 week abandonment. R2 SAHM UX Consultation (`SAHM-UX-01`) confirmed that the primary user—the fiancé and busy home cooks/parents at the 4:45 PM–6:15 PM "Panic Hour"—needs actionable ideas in **under 15 seconds** with **zero signup wall**. Meanwhile, `ADV-04` warns that dietary/allergen profiles are sensitive health-adjacent data that should not be unnecessarily collected or exposed.

This ADR determines the target audience scope, authentication posture, and user-state persistence model for v1.

---

## 2. Constraints & Quality Attributes

- **REQUIRED (`BR-01`, `SAHM-UX-01`):** Zero-login immediate entry into ingredient matching on first load.
- **REQUIRED (`ADV-04`):** Collect zero PII, zero third-party ad/analytics scripts, and zero dark-pattern consent banners.
- **REQUIRED (`ADV-03`):** Corrupted or schema-mismatched local persistence must never crash the app.
- **REQUIRED (`SAHM-UX-14`):** Identical experience across desktop Web and Mobile browsers.

---

## 3. Options Considered

### Option A: Local-First Zero-Login v1 + Client JSON Backup & Bounded URL Share-State
All user preferences (`My Pantry Basics`, `Allergen/Dietary Exclusions`, `Saved for This Week`, `Rescued / Dismissed` history with Undo) persist strictly on-device via versioned `localStorage` (`aubbies_appetite_state_v1`) validated with a strict runtime schema parser. Users can optionally share an ingredient selection via bounded URL query params (`?i=miso,ricotta`) or export/import a JSON preferences backup—with **zero servers, zero accounts, and zero PII**.

### Option B: Account-Gated Cloud Sync (Auth + Backend Database)
Require (or heavily prompt) email/OAuth sign-in via Supabase/Auth0/Firebase to sync saved recipes and pantry staples across devices.

### Option C: Hybrid Guest-First + Optional Magic-Link Cloud Sync
Allow anonymous local usage initially, but build an optional backend user-account and cross-device sync service in v1.

---

## 4. Comparative Scoring Matrix (1 = Weak, 5 = Strong)

| Criterion | Option A: Local-First Zero-Login | Option B: Account-Gated Cloud | Option C: Hybrid + Optional Cloud |
|---|---|---|---|
| **Correctness / Rule Fidelity (`BR-01`, `SAHM-UX-01`)** | **5** (<15s zero-friction entry) | **1** (Violates zero-setup rule) | **4** (Adds UI prompt clutter) |
| **Security & Privacy (`ADV-04`)** | **5** (Zero PII collected or transmitted) | **2** (Auth/PII/session attack surface) | **2** (Full auth + backend surface) |
| **Simplicity** | **5** (Pure client state + schema guard) | **2** | **2** |
| **Testability** | **5** (Deterministic local state & Playwright) | **3** | **3** |
| **Maintainability** | **5** (Zero user DB migrations or auth SDK churn) | **2** | **2** |
| **Reliability / Operations** | **5** (Zero backend uptime/DB failure risk) | **3** | **3** |
| **Performance / Scale** | **5** (0ms local reads, infinite static scale) | **3** | **4** |
| **Dependencies / Vendor Lock-In** | **5** (Zero auth/DB vendor lock-in) | **2** | **2** |
| **Migration / Rollback** | **4** (JSON export/versioned schema migrates cleanly to v2 sync) | **3** | **3** |
| **Cost / Effort** | **5** ($0 hosting/DB cost) | **2** | **2** |
| **Total (Max 50)** | **49 / 50** | **23 / 50** | **27 / 50** |

---

## 5. Panel Votes & Minority Notes

| Panelist | Vote | Rationale & Notes |
|---|---|---|
| **Frontend / Mobile PWA Architect** | **Option A** | Meets the 15-second toddler-on-hip test with zero modal walls and instant responsiveness even offline. |
| **API & Security Engineer** | **Option A** | "If you don't collect the data, you can't leak it" (`privacy` guide). Eliminates password/session/CSRF/account-enumeration threats completely while scoping URL share-state and `localStorage` parsing as explicit untrusted boundaries (`ADV-01`, `ADV-03`). |
| **Culinary Data Systems Engineer** | **Option A** | Primary target audience is home cooks rescuing leftovers on the spot—not managing household ERP accounts. JSON export/import covers device transfer cleanly without cloud lock-in. |
| **DevSecOps / Operations Lead** | **Option A** | Zero runtime PII means zero database backups, zero credential rotation incidents, and $0/month static operational footprint. *Nuance Note:* Users clearing browser data or using iOS Safari Private Browsing will reset local state; mitigate with a non-intrusive note in `Safety & Prefs` + 1-tap JSON backup export/import. |

**Consensus:** **4–0 Unanimous for Option A.**

---

## 6. Consequences & Rollback / Reversibility

- **Positive:** Immediate onboarding friction = 0; privacy-by-default; zero backend security/cost burden; full offline parity.
- **Trade-off:** Saved lists and customized Pantry Basics do not auto-sync between a partner's phone and a laptop unless the user shares a bounded URL or exports/imports JSON.
- **Reversibility:** Versioned state schema (`schemaVersion: 1`) + JSON export means optional cloud/peer sync can be layered cleanly in v2 without breaking local-first users.
- **Evidence That Would Change Choice:** Verified user demand from household co-cooks requiring real-time shared fridge/saved-list sync across devices.
