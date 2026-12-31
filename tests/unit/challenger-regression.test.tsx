import { describe, expect, it } from 'vitest';
import { render, screen, within, act, renderHook } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../src/App';
import { CATALOG_V1 } from '../../src/data';
import { matchIdeas } from '../../src/engine';
import { useAppState } from '../../src/state';

describe('Challenger Regression Probes: Reproducible Bugs', () => {
  it('BUG-1: Undo after dismissing an idea must NOT erase subsequent allergen/diet/pantry changes made during the 8s toast window', () => {
    window.history.replaceState({}, '', '/');
    window.localStorage.clear();

    const { result } = renderHook(() => useAppState(CATALOG_V1));

    // 1. User dismisses an idea -> opens 8s Undo toast
    act(() => {
      result.current.dismissIdea('harissa-honey-egg-drizzle');
    });
    expect(result.current.localState.dismissedIdeaIds).toContain('harissa-honey-egg-drizzle');
    expect(result.current.undoToast?.canUndo).toBe(true);

    // 2. Within 8 seconds, user enables a critical Sesame allergen exclusion
    act(() => {
      result.current.toggleAllergen('sesame');
    });
    expect(result.current.localState.excludedAllergens).toEqual(['sesame']);

    // 3. User clicks Undo on the still-visible "Idea tucked away." toast
    act(() => {
      result.current.undoLastAction();
    });

    // Dismissed idea should be restored, AND Sesame allergen exclusion MUST NOT be wiped out!
    expect(result.current.localState.dismissedIdeaIds).not.toContain('harissa-honey-egg-drizzle');
    expect(result.current.localState.excludedAllergens).toContain('sesame');
  });

  it('BUG-2: Searching for "herbs" (explicitly suggested in unmatchedQueryNote) must return herb ingredients', () => {
    const res = matchIdeas(
      {
        query: 'herbs',
        selectedIngredientIds: [],
        amountFilter: 'any',
        laneFilter: 'all',
        quickSubFilter: 'all_quick',
        pantryMode: 'allow_1_to_2_extras',
        userPantryIds: ['salt', 'black_pepper', 'cooking_oil', 'water'],
        excludedAllergens: [],
        requiredDiets: [],
        kidFriendlyOnly: false,
        dismissedIdeaIds: [],
      },
      CATALOG_V1,
    );

    expect(res.suggestions.length).toBeGreaterThan(0);
    expect(res.suggestions.some((s) => s.category === 'herb_produce')).toBe(true);
  });

  it('BUG-3: Combobox listbox should close when focus leaves the combobox (onBlur / Tab away)', async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, '', '/');
    window.localStorage.clear();
    render(<App />);

    const combobox = screen.getByRole('combobox', {
      name: /search leftover or niche ingredients/i,
    });
    await user.click(combobox);
    await user.type(combobox, 'mi');

    // Listbox is open while typing
    expect(screen.getByRole('listbox', { name: /ingredient suggestions/i })).toBeInTheDocument();

    // User clicks elsewhere (e.g. Kid-friendly filter button) without choosing an option
    const kidBtn = screen.getByRole('button', { name: /kid-friendly/i });
    await user.click(kidBtn);

    // Listbox should no longer remain stuck open after focus leaves the combobox
    expect(screen.queryByRole('listbox', { name: /ingredient suggestions/i })).toBeNull();
  });

  it('BUG-4: SavedView should display the same amountBadgeLabel as MatchView for half/full recipes', async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, '', '/');
    window.localStorage.clear();

    // Find a half+full (non-splash) idea, e.g. harissa-compound-butter-log (['half', 'full'])
    const halfFullIdea = CATALOG_V1.ideas.find(
      (i) => !i.compatibleAmounts.includes('splash') && i.compatibleAmounts.includes('half'),
    );
    expect(halfFullIdea).toBeDefined();
    if (!halfFullIdea) return;

    window.localStorage.setItem(
      'aubbies_appetite_state_v1',
      JSON.stringify({
        schemaVersion: 1,
        pantryStapleIds: ['salt', 'black_pepper', 'cooking_oil', 'water'],
        excludedAllergens: [],
        requiredDiets: [],
        savedIdeaIds: [halfFullIdea.id],
        rescuedIdeaIds: [],
        dismissedIdeaIds: [],
        checkedStepsByIdea: {},
        updatedAt: new Date().toISOString(),
      }),
    );

    render(<App />);
    const nav = screen.getByRole('navigation', { name: /primary/i });
    await user.click(within(nav).getByRole('button', { name: /saved/i }));

    // MatchView labels !splash && half as "Works with ~1/2 cup+", not "Flexible amount"
    expect(screen.getByText('Works with ~1/2 cup+')).toBeInTheDocument();
  });
});
