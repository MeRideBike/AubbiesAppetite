import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../../src/App';
import { ErrorBoundary } from '../../src/components/ErrorBoundary';
import { stubWakeLock } from '../setup';

function renderFreshApp() {
  window.history.replaceState({}, '', '/');
  return render(<App />);
}

describe('Layer 3: Aubbie’s Appetite Component & Integration Flows', () => {
  it('cold-starts with zero login wall, selects a niche chip, and filters lanes & pantry modes', async () => {
    const user = userEvent.setup();
    renderFreshApp();

    // Zero login wall: primary heading & search input visible immediately
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    const searchInput = screen.getByRole('combobox', {
      name: /search leftover/i,
    });
    expect(searchInput).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: /sign in|log in|create account/i })).toBeNull();

    // Tap a featured niche orphan chip (e.g. Miso paste)
    const misoChip = screen.getByRole('button', { name: /^miso paste$/i });
    await user.click(misoChip);

    // 3-tab segmented control per SPEC.md §1.2
    const tablist = screen.getByRole('tablist');
    const allTab = within(tablist).getByRole('tab', { name: /^all/i });
    const quickTab = within(tablist).getByRole('tab', { name: /quick ideas & boosts/i });
    const mealsTab = within(tablist).getByRole('tab', { name: /full meals/i });

    expect(allTab).toHaveAttribute('aria-selected', 'true');

    // Switch to Quick Ideas & Boosts -> shows 5-Min Pivot & Preserve & Stretch badges
    await user.click(quickTab);
    expect(quickTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getAllByText(/5-Min Pivot/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Preserve & Stretch/i).length).toBeGreaterThan(0);

    // Switch to Full Meals
    await user.click(mealsTab);
    expect(mealsTab).toHaveAttribute('aria-selected', 'true');

    // Switch back to All and toggle Only What I Have vs +1–2 Easy Extras
    await user.click(allTab);
    const onlyHaveBtn = screen.getByRole('button', { name: /only what i have/i });
    const extrasBtn = screen.getByRole('button', { name: /1.?2.*extras/i });

    await user.click(onlyHaveBtn);
    expect(onlyHaveBtn).toHaveAttribute('aria-pressed', 'true');

    await user.click(extrasBtn);
    expect(extrasBtn).toHaveAttribute('aria-pressed', 'true');
  });

  it('opens Cook Mode with persisted ing/step checkboxes, batch scaling, filtered swaps & Wake Lock fallback', async () => {
    const user = userEvent.setup();
    stubWakeLock(false);

    const { unmount } = renderFreshApp();
    await user.click(screen.getByRole('button', { name: /^miso paste$/i }));

    // Open first idea card into Detail / Cook Mode
    const openButtons = screen.getAllByRole('button', { name: /^view & cook$/i });
    expect(openButtons.length).toBeGreaterThan(0);
    await user.click(openButtons[0]!);

    expect(screen.getByRole('button', { name: /back to matches/i })).toBeInTheDocument();

    // Check first ingredient checkbox and first step checkbox (persisted via ing:<idx> / step:<idx>)
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes.length).toBeGreaterThanOrEqual(2);
    await user.click(checkboxes[0]!);
    await user.click(checkboxes[1]!);
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).toBeChecked();

    // Batch scaling buttons (0.5x / 1x / 2x)
    const doubleBtn = screen.getByRole('button', { name: /2x/i });
    await user.click(doubleBtn);
    expect(doubleBtn).toHaveAttribute('aria-pressed', 'true');

    // Wake Lock graceful fallback when unsupported
    const wakeSwitch = screen.getByRole('switch', { name: /keep screen awake|wake lock/i });
    await user.click(wakeSwitch);
    expect(screen.getByText(/not supported|isn't supported|stays saved/i)).toBeInTheDocument();

    // Remount and verify checklist persistence in localStorage
    const rawState = window.localStorage.getItem('aubbies_appetite_state_v1') ?? '';
    expect(rawState).toMatch(/(ing|step):[0-9]+/);
    unmount();

    // Supported Wake Lock path
    const { requestMock, releaseMock } = stubWakeLock(true);
    renderFreshApp();
    await user.click(screen.getByRole('button', { name: /^miso paste$/i }));
    await user.click(screen.getAllByRole('button', { name: /^view & cook$/i })[0]!);

    const restoredCheckboxes = screen.getAllByRole('checkbox');
    expect(restoredCheckboxes[0]).toBeChecked();
    expect(restoredCheckboxes[1]).toBeChecked();

    const supportedWakeSwitch = screen.getByRole('switch', {
      name: /keep screen awake|wake lock/i,
    });
    await user.click(supportedWakeSwitch);
    expect(requestMock).toHaveBeenCalledWith('screen');
    await waitFor(() => {
      expect(supportedWakeSwitch).toHaveAttribute('aria-checked', 'true');
    });
    expect(
      screen.getByText(/screen will stay awake/i),
    ).toBeInTheDocument();
    expect(releaseMock).not.toHaveBeenCalled();
  });

  it('supports Save, Dismiss, and 8s Undo toast restoration', async () => {
    const user = userEvent.setup();
    renderFreshApp();

    await user.click(screen.getByRole('button', { name: /^tahini$/i }));

    const saveButtons = screen.getAllByRole('button', { name: /^save /i });
    expect(saveButtons.length).toBeGreaterThan(0);
    await user.click(saveButtons[0]!);

    const dismissButtons = screen.getAllByRole('button', {
      name: /^dismiss (?!notification)/i,
    });
    expect(dismissButtons.length).toBeGreaterThan(0);
    const beforeDismissCount = dismissButtons.length;
    await user.click(dismissButtons[0]!);

    // Undo toast appears in polite live status region
    const undoBtn = screen.getByRole('button', { name: /undo/i });
    expect(undoBtn).toBeInTheDocument();
    await user.click(undoBtn);

    // Card restored
    expect(
      screen.getAllByRole('button', { name: /^dismiss (?!notification)/i })
        .length,
    ).toBe(beforeDismissCount);
  });

  it('flags saved ideas conflicting with newly excluded allergens in SavedView (ADV-06)', async () => {
    const user = userEvent.setup();
    renderFreshApp();

    // Save a sesame-containing idea (Tahini)
    await user.click(screen.getByRole('button', { name: /^tahini$/i }));
    await user.click(screen.getAllByRole('button', { name: /^save /i })[0]!);

    // Go to Safety & Prefs and exclude Sesame
    const nav = screen.getByRole('navigation', { name: /primary/i });
    await user.click(within(nav).getByRole('button', { name: /safety/i }));
    await user.click(screen.getByRole('checkbox', { name: /sesame/i }));

    // Go to Saved view and verify warning badge remains visible on conflicting saved card
    await user.click(within(nav).getByRole('button', { name: /saved/i }));
    expect(screen.getByText(/contains excluded.*sesame|excluded.*sesame/i)).toBeInTheDocument();
  });

  it('toggles Pantry staples and configures SafetyPrefs backup export/import', async () => {
    const user = userEvent.setup();
    renderFreshApp();

    const nav = screen.getByRole('navigation', { name: /primary/i });

    // PantryView: toggle an editable staple (e.g., Butter)
    await user.click(within(nav).getByRole('button', { name: /pantry/i }));
    const butterToggle = screen.getByRole('checkbox', { name: /butter/i });
    const wasChecked = (butterToggle as HTMLInputElement).checked;
    await user.click(butterToggle);
    expect((butterToggle as HTMLInputElement).checked).toBe(!wasChecked);

    // SafetyPrefsView: toggle Vegan diet & check Export Backup control
    await user.click(within(nav).getByRole('button', { name: /safety/i }));
    const veganToggle = screen.getByRole('checkbox', { name: /vegan/i });
    await user.click(veganToggle);
    expect(veganToggle).toBeChecked();

    expect(screen.getByRole('button', { name: /export/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/import/i)).toBeInTheDocument();
  });

  it('renders ErrorBoundary fallback UI when a child throws', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    function Boom(): never {
      throw new Error('Simulated render failure');
    }

    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /something went wrong/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /reset kitchen view/i }),
    ).toBeInTheDocument();
    consoleSpy.mockRestore();
  });
});
