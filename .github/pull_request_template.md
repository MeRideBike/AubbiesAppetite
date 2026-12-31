## Summary

<!-- Briefly describe what changed and why. -->

## Related Issue

<!-- e.g. Fixes #12 -->

## Checklist

- [ ] Keeps dependencies minimal, deterministic (`package-lock.json`), and free of high/critical vulnerabilities (`npm audit --audit-level=high`)
- [ ] Enforces local-first privacy (`connect-src 'self'`), Zod boundary validation, and zero `dangerouslySetInnerHTML` / dynamic `RegExp`
- [ ] Preserves food-safety & allergen integrity (USDA FoodKeeper provenance, allergen/dietary propagation, zero ghost ingredients, no room-temp oil infusions)
- [ ] `npm run typecheck` (`tsc --noEmit`), `npm run lint` (`eslint .`), `npm run test`, `npm run build`, and `npm run test:e2e` pass
- [ ] `docs/` (`architecture.md`, `adr/`) updated if contracts, security posture, or architecture changed
- [ ] `CHANGELOG.md` updated under `[Unreleased]` for user-visible changes
- [ ] **DCO / License:** I certify the origin of this contribution under the Developer Certificate of Origin and agree it is licensed under the repository's **PolyForm Noncommercial License 1.0.0** (commercial relicensing requires a separate signed agreement).
