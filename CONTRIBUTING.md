# Contributing to Aubbie's Appetite

Thank you for your interest in contributing!

## Guiding Principles

- Keep the dependency surface minimal, deterministic, and local-first (`connect-src 'self'`).
- Validate untrusted input at boundaries (`localStorage`, URL `?i=` params, JSON backup imports, search queries) using Zod without silent crashes or dynamic `RegExp` construction.
- Maintain strict food-safety and allergen integrity: zero unsafe preservation patterns (no room-temp garlic/herb oil infusions), accurate USDA FoodKeeper citations, and exact allergen/dietary propagation.
- Preserve WCAG 2.2 AA accessibility (`>= 48px` touch targets, `>= 16px` inputs, zero hover-only disclosures).

## Workflow

1. Fork the repository and create a branch from `main`.
2. Keep pull requests small and focused on one logical change.
3. Add or update unit, contract, component, or E2E tests in `tests/` covering boundary, food-safety, and accessibility behavior.
4. Run the full verification sequence locally (Node.js 22+):
   ```bash
   npm ci
   npm audit --audit-level=high
   npm run typecheck
   npm run lint
   npm run test
   npm run build
   npm run test:e2e
   ```
5. Use [Conventional Commits](https://www.conventionalcommits.org/) and update `CHANGELOG.md` under `[Unreleased]` for user-visible changes.

## Licensing & DCO

This project is licensed under the **PolyForm Noncommercial License 1.0.0** (see `LICENSE` and `NOTICE`).

By opening a pull request, you certify under the [Developer Certificate of Origin (DCO)](https://developercertificate.org/) that you have the right to submit the contribution and agree that it is contributed under the **PolyForm Noncommercial License 1.0.0** (`SPDX: PolyForm-Noncommercial-1.0.0`). Any separate commercial relicensing requires an explicit signed written agreement with the contributor — no implicit commercial grant is assumed from opening a pull request.

For questions or commercial licensing inquiries, contact `ethanbianchi@gmail.com`.
