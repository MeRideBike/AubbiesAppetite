import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type {
  AmountFilter,
  CatalogV1,
  Ingredient,
  LaneFilter,
  PantryMode,
  QuickSubFilter,
} from '../contracts/index.ts';
import type { AppStateController } from '../state/index.ts';
import { IdeaCard } from './IdeaCard.tsx';
import { CloseIcon, SearchIcon } from './Icons.tsx';

interface MatchViewProps {
  controller: AppStateController;
  catalog: CatalogV1;
  onSearchFocusChange: (focused: boolean) => void;
}

const LANE_TABS: ReadonlyArray<{ id: LaneFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'quick', label: 'Quick Ideas & Boosts' },
  { id: 'meal', label: 'Full Meals' },
];

const QUICK_SUB_OPTIONS: ReadonlyArray<{ id: QuickSubFilter; label: string }> = [
  { id: 'all_quick', label: 'All Quick' },
  { id: 'pivot', label: '5-Min Pivot' },
  { id: 'preserve', label: 'Preserve & Stretch' },
];

export function MatchView({
  controller,
  catalog,
  onSearchFocusChange,
}: MatchViewProps) {
  const inputId = useId();
  const listboxId = useId();
  const amountSelectId = useId();

  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState<number>(-1);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [liveStatusText, setLiveStatusText] = useState<string>('');

  const tabRefs = useRef<Record<LaneFilter, HTMLButtonElement | null>>({
    all: null,
    quick: null,
    meal: null,
  });
  const comboboxWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = comboboxWrapRef.current;
    if (!el) return;

    const handleFocusOut = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node | null)) {
        setSuggestionsOpen(false);
        setActiveSuggestionIndex(-1);
      }
    };

    el.addEventListener('focusout', handleFocusOut);
    return () => {
      el.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  const ingredientById = useMemo(
    () => new Map<string, Ingredient>(catalog.ingredients.map((i) => [i.id, i])),
    [catalog.ingredients],
  );

  const nicheOrphans = useMemo(
    () => catalog.ingredients.filter((i) => i.isNicheOrphan),
    [catalog.ingredients],
  );

  const selectedIngredients = useMemo(
    () =>
      controller.selectedIngredientIds
        .map((id) => ingredientById.get(id))
        .filter((ing): ing is Ingredient => ing !== undefined),
    [controller.selectedIngredientIds, ingredientById],
  );

  const suggestions = controller.matchResult.suggestions;
  const isListboxOpen =
    suggestionsOpen &&
    controller.query.trim().length > 0 &&
    suggestions.length > 0;

  const activeDescendantId =
    isListboxOpen &&
    activeSuggestionIndex >= 0 &&
    activeSuggestionIndex < suggestions.length
      ? `${listboxId}-opt-${activeSuggestionIndex}`
      : undefined;

  const targetStatusText = useMemo(() => {
    const { matches, countsByLane, unmatchedQueryNote } = controller.matchResult;
    if (unmatchedQueryNote) {
      return unmatchedQueryNote;
    }
    if (controller.selectedIngredientIds.length === 0) {
      return `Showing ${countsByLane.quick} quick ideas and ${countsByLane.meal} full meals across your local catalog.`;
    }
    const names = selectedIngredients.map((i) => i.name).join(', ');
    if (matches.length === 0) {
      return `No exact matches for ${names} under current filters. Showing individual ingredient spotlights and USDA FoodKeeper tips.`;
    }
    return `Showing ${matches.length} ${matches.length === 1 ? 'idea' : 'ideas'} for ${names} (${countsByLane.quick} quick, ${countsByLane.meal} full meals).`;
  }, [
    controller.matchResult,
    controller.selectedIngredientIds.length,
    selectedIngredients,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLiveStatusText(targetStatusText);
    }, 280);
    return () => {
      clearTimeout(timer);
    };
  }, [targetStatusText]);

  const handleSelectSuggestion = (ingredientId: string) => {
    controller.addIngredient(ingredientId);
    setActiveSuggestionIndex(-1);
    setSuggestionsOpen(false);
  };

  const handleSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) {
      return;
    }

    if (e.key === 'ArrowDown') {
      if (suggestions.length > 0) {
        e.preventDefault();
        setSuggestionsOpen(true);
        setActiveSuggestionIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : 0,
        );
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      if (suggestions.length > 0) {
        e.preventDefault();
        setSuggestionsOpen(true);
        setActiveSuggestionIndex((prev) =>
          prev > 0 ? prev - 1 : suggestions.length - 1,
        );
      }
      return;
    }

    if (e.key === 'Enter' && isListboxOpen) {
      e.preventDefault();
      const chosen =
        suggestions[activeSuggestionIndex >= 0 ? activeSuggestionIndex : 0];
      if (chosen) {
        handleSelectSuggestion(chosen.id);
      }
      return;
    }

    if (e.key === 'Escape' && isListboxOpen) {
      e.preventDefault();
      setSuggestionsOpen(false);
      setActiveSuggestionIndex(-1);
    }
  };

  const handleTabKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % LANE_TABS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + LANE_TABS.length) % LANE_TABS.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = LANE_TABS.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const nextTab = LANE_TABS[nextIndex];
      if (nextTab) {
        controller.setLaneFilter(nextTab.id);
        tabRefs.current[nextTab.id]?.focus();
      }
    }
  };

  const handleCopyShareLink = async () => {
    const shareSuffix = controller.getShareUrl();
    const fullUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}${shareSuffix}`
        : shareSuffix;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullUrl);
        setShareFeedback('Share link copied to clipboard.');
      } else {
        setShareFeedback(`Share URL ready: ${shareSuffix || '/'}`);
      }
    } catch {
      setShareFeedback(`Share URL ready: ${shareSuffix || '/'}`);
    }
  };

  const hasActiveFilters =
    controller.selectedIngredientIds.length > 0 ||
    controller.amountFilter !== 'any' ||
    controller.kidFriendlyOnly ||
    controller.query.length > 0;

  const { countsByLane, matches, fallback, unmatchedQueryNote } =
    controller.matchResult;

  return (
    <section aria-labelledby="match-page-title">
      <div className="view-header">
        <h1 id="match-page-title" className="page-title">
          What&apos;s staring at you in the fridge?
        </h1>
        <p className="page-subtitle">
          Pick one or more leftover ingredients for fast 5-minute pivots, ways to
          preserve them, or low-friction meals.
        </p>
      </div>

      <div className="search-panel">
        <div ref={comboboxWrapRef} className="combobox-wrap">
          <label htmlFor={inputId} className="combobox-label">
            Search leftover or niche ingredients
          </label>
          <div className="combobox-input-row">
            <input
              id={inputId}
              type="text"
              className="combobox-input"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={isListboxOpen}
              aria-controls={listboxId}
              aria-activedescendant={activeDescendantId}
              placeholder="Try miso, tahini, ricotta, fresh dill, scallions..."
              value={controller.query}
              maxLength={60}
              onFocus={() => {
                onSearchFocusChange(true);
                if (controller.query.trim().length > 0) {
                  setSuggestionsOpen(true);
                }
              }}
              onBlur={() => {
                onSearchFocusChange(false);
              }}
              onChange={(e) => {
                const nextValue = e.target.value;
                controller.setQuery(nextValue);
                setSuggestionsOpen(nextValue.trim().length > 0);
                setActiveSuggestionIndex(-1);
              }}
              onKeyDown={handleSearchKeyDown}
            />
            {controller.query.length > 0 ? (
              <button
                type="button"
                className="btn"
                aria-label="Clear search text"
                onClick={() => {
                  controller.setQuery('');
                  setSuggestionsOpen(false);
                  setActiveSuggestionIndex(-1);
                }}
              >
                <CloseIcon />
                <span>Clear</span>
              </button>
            ) : null}
          </div>

          {isListboxOpen ? (
            <div
              id={listboxId}
              role="listbox"
              aria-label="Ingredient suggestions"
              className="combobox-listbox"
            >
              {suggestions.map((ing, idx) => {
                const isActive = idx === activeSuggestionIndex;
                return (
                  <button
                    key={ing.id}
                    id={`${listboxId}-opt-${idx}`}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    className={
                      isActive
                        ? 'combobox-option combobox-option-active'
                        : 'combobox-option'
                    }
                    onMouseDown={(e) => {
                      e.preventDefault();
                    }}
                    onClick={() => handleSelectSuggestion(ing.id)}
                  >
                    <span>{ing.name}</span>
                    <span className="combobox-option-meta">
                      Tap to add
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {unmatchedQueryNote ? (
            <p className="unmatched-note" role="note">
              {unmatchedQueryNote}
            </p>
          ) : null}
        </div>

        {selectedIngredients.length > 0 ? (
          <div aria-label="Selected ingredients">
            <h2 className="subsection-heading">Selected leftovers</h2>
            <div className="chip-group">
              {selectedIngredients.map((ing) => (
                <button
                  key={ing.id}
                  type="button"
                  className="chip-selected"
                  aria-label={`Remove ${ing.name}`}
                  onClick={() => controller.removeIngredient(ing.id)}
                >
                  <span>{ing.name}</span>
                  <CloseIcon />
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div>
          <h2 className="subsection-heading">Quick-pick niche &amp; orphan items</h2>
          <div className="chip-group">
            {nicheOrphans.map((ing) => {
              const isSelected = controller.selectedIngredientIds.includes(
                ing.id,
              );
              return (
                <button
                  key={ing.id}
                  type="button"
                  className="chip-quick"
                  aria-pressed={isSelected}
                  onClick={() => {
                    if (isSelected) {
                      controller.removeIngredient(ing.id);
                    } else {
                      controller.addIngredient(ing.id);
                    }
                  }}
                >
                  {ing.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="filter-controls">
        <div className="filter-row">
          <div className="select-field-wrap">
            <label htmlFor={amountSelectId} className="select-label">
              Amount left
            </label>
            <select
              id={amountSelectId}
              className="select-control"
              value={controller.amountFilter}
              onChange={(e) =>
                controller.setAmountFilter(e.target.value as AmountFilter)
              }
            >
              <option value="any">Any amount</option>
              <option value="splash">1–3 tbsp splash</option>
              <option value="half">Half cup or half jar</option>
              <option value="full">Full bunch or pack</option>
            </select>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            aria-pressed={controller.kidFriendlyOnly}
            onClick={() =>
              controller.setKidFriendlyOnly(!controller.kidFriendlyOnly)
            }
          >
            Kid-friendly / mild
          </button>

          {hasActiveFilters ? (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                controller.clearIngredients();
                controller.setQuery('');
                controller.setAmountFilter('any');
                controller.setKidFriendlyOnly(false);
                setShareFeedback(null);
              }}
            >
              Clear all
            </button>
          ) : null}

          {controller.selectedIngredientIds.length > 0 ? (
            <button
              type="button"
              className="btn"
              onClick={() => {
                void handleCopyShareLink();
              }}
            >
              <SearchIcon />
              <span>Copy share link</span>
            </button>
          ) : null}
        </div>

        {shareFeedback ? (
          <p className="results-status" role="status">
            {shareFeedback}
          </p>
        ) : null}

        <div
          className="pantry-toggle-group"
          role="group"
          aria-label="Pantry extra ingredient preference"
        >
          {(
            [
              { mode: 'only_what_i_have', label: 'Only What I Have' },
              { mode: 'allow_1_to_2_extras', label: '+1–2 Easy Extras' },
            ] as const satisfies ReadonlyArray<{ mode: PantryMode; label: string }>
          ).map((opt) => (
            <button
              key={opt.mode}
              type="button"
              className="btn btn-secondary"
              aria-pressed={controller.pantryMode === opt.mode}
              onClick={() => controller.setPantryMode(opt.mode)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="tablist" role="tablist" aria-label="Idea lanes">
          {LANE_TABS.map((tab, idx) => {
            const selected = controller.laneFilter === tab.id;
            const count =
              tab.id === 'all'
                ? countsByLane.all
                : tab.id === 'quick'
                  ? countsByLane.quick
                  : countsByLane.meal;

            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                className="tab-btn"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => controller.setLaneFilter(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                <span>{tab.label}</span>
                <span className="tab-count">({count})</span>
              </button>
            );
          })}
        </div>

        {controller.laneFilter === 'quick' ? (
          <div
            className="filter-row"
            role="group"
            aria-label="Filter quick ideas"
          >
            {QUICK_SUB_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className="btn btn-secondary"
                aria-pressed={controller.quickSubFilter === opt.id}
                onClick={() => controller.setQuickSubFilter(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="results-status" role="status" aria-live="polite" aria-atomic="true">
        {liveStatusText || targetStatusText}
      </div>

      {matches.length > 0 ? (
        <div className="cards-grid">
          {matches.map((card) => (
            <IdeaCard
              key={card.idea.id}
              card={card}
              headingLevel={2}
              isSaved={controller.localState.savedIdeaIds.includes(card.idea.id)}
              isRescued={controller.localState.rescuedIdeaIds.includes(
                card.idea.id,
              )}
              onOpen={controller.openIdea}
              onToggleSave={controller.toggleSaveIdea}
              onDismiss={controller.dismissIdea}
            />
          ))}
        </div>
      ) : fallback ? (
        <section className="fallback-box" aria-label="Honest match fallback">
          <h2 className="section-heading">No exact combo — here is what works</h2>
          <p>{fallback.reason}</p>

          {fallback.relaxedExtraIdeas.length > 0 ? (
            <div>
              <h3 className="subsection-heading">
                Closest ideas with +1–2 easy extras
              </h3>
              <div className="cards-grid">
                {fallback.relaxedExtraIdeas.map((card) => (
                  <IdeaCard
                    key={card.idea.id}
                    card={card}
                    headingLevel={3}
                    isSaved={controller.localState.savedIdeaIds.includes(
                      card.idea.id,
                    )}
                    isRescued={controller.localState.rescuedIdeaIds.includes(
                      card.idea.id,
                    )}
                    onOpen={controller.openIdea}
                    onToggleSave={controller.toggleSaveIdea}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {fallback.spotlightByIngredient.map((spotlight) => (
            <div key={spotlight.ingredient.id}>
              <h3 className="subsection-heading">
                Spotlight for {spotlight.ingredient.name}
              </h3>
              <div className="cards-grid">
                {spotlight.ideas.map((card) => (
                  <IdeaCard
                    key={card.idea.id}
                    card={card}
                    headingLevel={3}
                    isSaved={controller.localState.savedIdeaIds.includes(
                      card.idea.id,
                    )}
                    isRescued={controller.localState.rescuedIdeaIds.includes(
                      card.idea.id,
                    )}
                    onOpen={controller.openIdea}
                    onToggleSave={controller.toggleSaveIdea}
                  />
                ))}
              </div>
            </div>
          ))}

          {fallback.foodKeeperTips.length > 0 ? (
            <div>
              <h3 className="subsection-heading">
                USDA FoodKeeper storage &amp; freezer tips
              </h3>
              <div className="cards-grid">
                {fallback.foodKeeperTips.map(({ ingredient, guidance }) => (
                  <div key={ingredient.id} className="foodkeeper-card">
                    <h4>{ingredient.name}</h4>
                    <p>
                      <strong>Opened fridge:</strong> {guidance.openedFridge}
                    </p>
                    <p>
                      <strong>Freezer:</strong> {guidance.freezer}
                    </p>
                    <p>{guidance.safetyNote}</p>
                    <a
                      href={guidance.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-link-like"
                    >
                      USDA FoodKeeper reference
                    </a>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      ) : (
        <div className="fallback-box">
          <h2 className="section-heading">No ideas match current filters</h2>
          <p>
            Try loosening your pantry filter, switching to &quot;All&quot;
            lanes, or resetting hidden ideas in Safety &amp; Prefs.
          </p>
        </div>
      )}
    </section>
  );
}
