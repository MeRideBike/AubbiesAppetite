# Module: Kitchen UI, Cook Mode & WCAG 2.2 AA Styles (`src/components/`, `src/styles/`)

- **Status:** `CURRENT` (Pre-commit working tree; verified by `tests/component/app.component.test.tsx` 6/6 and Playwright E2E + `@axe-core/playwright` 9/9 across `1280x800`, `375x812`, `320x568` on 2026-12-31)
- **Owned Files:**
  - `src/styles/{tokens,global}.css`
  - `src/components/{AppShell,MatchView,IdeaCard,IdeaDetailCookMode,SavedView,PantryView,SafetyPrefsView,UndoToast,UpdateBanner,ErrorBoundary,Icons}.tsx`
  - `src/App.tsx`, `src/main.tsx`
- **Architecture & Ergonomics:**
  - Exact verified WCAG 2.2 AA warm kitchen tokens (`tokens.css`), `100dvh`, `env(safe-area-inset-bottom)`, `>=48px` touch targets w/ `>=8px` spacing, `>=16px` inputs, virtual-keyboard bottom-nav hiding, zero `overflow-x: hidden` root clipping, zero hover-only disclosures.
  - Single visible `<nav aria-label="Primary">` per viewport across 4 destinations (`Match`, `Saved`, `Pantry`, `Safety & Prefs`).
  - Exact 3-tab segmented control (`All` | `Quick Ideas & Boosts` | `Full Meals`) + `5-Min Pivot` / `Preserve & Stretch` sub-lane badges & filters, `SavedView` allergen/diet conflict badges, Cook Mode (`>=17px` steps, `0.5x/1x/2x` scaler, persisted `ing:<idx>`/`step:<idx>` check rows, graceful `navigator.wakeLock` toggle, `<= Back to matches` filter/scroll restore), debounced `aria-live="polite"` status, non-guilty 8s Undo toast (pauses on hover/focus), `ErrorBoundary`, and `UpdateBanner` via `virtual:pwa-register/react`.
- **Invalidation:** Re-verify L3 component and L4 Playwright + `axe-core` suites if layout, CSS tokens, routing state, or interactive controls change.
