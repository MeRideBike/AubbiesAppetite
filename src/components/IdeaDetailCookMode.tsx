import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  AllergenId,
  CatalogV1,
  DietaryFlag,
  IdeaItem,
  Ingredient,
  SwapRule,
} from '../contracts/index.ts';
import {
  formatKitchenQuantity,
  scaleIngredientLine,
} from '../engine/index.ts';
import {
  EFFORT_LABELS,
  formatAllergenList,
  getIdeaConflictReasons,
  getLaneLabel,
} from './IdeaCard.tsx';
import {
  BackArrowIcon,
  CheckCircleIcon,
  ClockIcon,
  LaneBadgeIcon,
  WarningTriangleIcon,
} from './Icons.tsx';

interface IdeaDetailCookModeProps {
  idea: IdeaItem;
  catalog: CatalogV1;
  checkedKeys: readonly string[];
  excludedAllergens: readonly AllergenId[];
  requiredDiets: readonly DietaryFlag[];
  isSaved: boolean;
  isRescued: boolean;
  onBack: () => void;
  onToggleCheck: (ideaId: string, key: string) => void;
  onClearChecks: (ideaId: string) => void;
  onToggleSave: (ideaId: string) => void;
  onMarkRescued: (ideaId: string) => void;
}

const SCALE_OPTIONS = [0.5, 1, 2] as const;

export function IdeaDetailCookMode({
  idea,
  catalog,
  checkedKeys,
  excludedAllergens,
  requiredDiets,
  isSaved,
  isRescued,
  onBack,
  onToggleCheck,
  onClearChecks,
  onToggleSave,
  onMarkRescued,
}: IdeaDetailCookModeProps) {
  const [scale, setScale] = useState<number>(1);
  const [swapsExpanded, setSwapsExpanded] = useState<boolean>(false);
  const [wakeLockWanted, setWakeLockWanted] = useState<boolean>(false);
  const [wakeLockActive, setWakeLockActive] = useState<boolean>(false);
  const [wakeLockMessage, setWakeLockMessage] = useState<string | null>(null);

  const sentinelRef = useRef<WakeLockSentinel | null>(null);
  const isMountedRef = useRef<boolean>(true);

  const releaseWakeLock = async () => {
    const sentinel = sentinelRef.current;
    sentinelRef.current = null;
    if (sentinel) {
      try {
        await sentinel.release();
      } catch {
        // Ignore release errors when document already inactive
      }
    }
    if (isMountedRef.current) {
      setWakeLockActive(false);
    }
  };

  const requestWakeLock = async (): Promise<boolean> => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.wakeLock ||
      typeof navigator.wakeLock.request !== 'function'
    ) {
      if (isMountedRef.current) {
        setWakeLockWanted(false);
        setWakeLockActive(false);
        setWakeLockMessage(
          "Screen wake lock isn't supported on this browser — your checklist stays saved.",
        );
      }
      return false;
    }

    try {
      const sentinel = await navigator.wakeLock.request('screen');
      if (!isMountedRef.current) {
        try {
          await sentinel.release();
        } catch {
          // Ignore release errors on unmount
        }
        return false;
      }
      sentinelRef.current = sentinel;
      setWakeLockActive(true);
      setWakeLockMessage(
        'Screen will stay awake while this Cook Mode view is open.',
      );
      sentinel.addEventListener('release', () => {
        if (sentinelRef.current === sentinel) {
          sentinelRef.current = null;
          if (isMountedRef.current) {
            setWakeLockActive(false);
          }
        }
      });
      return true;
    } catch {
      if (isMountedRef.current) {
        setWakeLockWanted(false);
        setWakeLockActive(false);
        setWakeLockMessage(
          "Screen wake lock isn't supported or was blocked here — your checklist stays saved.",
        );
      }
      return false;
    }
  };

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      void releaseWakeLock();
    };
  }, []);

  useEffect(() => {
    if (!wakeLockWanted) {
      return;
    }
    const handleVisibilityChange = () => {
      if (
        document.visibilityState === 'visible' &&
        !sentinelRef.current
      ) {
        void requestWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [wakeLockWanted]);

  const handleToggleWakeLock = async () => {
    if (wakeLockWanted || wakeLockActive) {
      setWakeLockWanted(false);
      await releaseWakeLock();
      setWakeLockMessage('Screen wake lock turned off.');
      return;
    }
    setWakeLockWanted(true);
    await requestWakeLock();
  };

  const checkedSet = useMemo(() => new Set(checkedKeys), [checkedKeys]);

  const conflictReasons = useMemo(
    () => getIdeaConflictReasons(idea, excludedAllergens, requiredDiets),
    [excludedAllergens, idea, requiredDiets],
  );

  const safeSwaps = useMemo<SwapRule[]>(() => {
    const effectiveDiets = new Set<DietaryFlag>(requiredDiets);
    if (effectiveDiets.has('vegan')) {
      effectiveDiets.add('vegetarian');
    }
    return idea.swaps.filter((swap) => {
      const hasAllergen = swap.swapAllergens.some((a) =>
        excludedAllergens.includes(a),
      );
      if (hasAllergen) return false;
      for (const diet of effectiveDiets) {
        if (!swap.swapDietaryFlags.includes(diet)) {
          return false;
        }
      }
      return true;
    });
  }, [excludedAllergens, idea.swaps, requiredDiets]);

  const catalogIngredientsForIdea = useMemo<Ingredient[]>(() => {
    const byId = new Map<string, Ingredient>(
      catalog.ingredients.map((i) => [i.id, i]),
    );
    const seen = new Set<string>();
    const list: Ingredient[] = [];
    for (const line of idea.ingredients) {
      if (!line.ingredientId || seen.has(line.ingredientId)) continue;
      if (line.role !== 'hero_leftover') continue;
      const ing = byId.get(line.ingredientId);
      if (ing) {
        seen.add(ing.id);
        list.push(ing);
      }
    }
    return list;
  }, [catalog.ingredients, idea.ingredients]);

  const scaledServings = formatKitchenQuantity(idea.servings * scale);

  return (
    <article className="cook-shell" aria-labelledby="cook-mode-title">
      <div className="cook-toolbar">
        <button type="button" className="btn" onClick={onBack}>
          <BackArrowIcon />
          <span>Back to matches</span>
        </button>

        <div className="filter-row">
          <button
            type="button"
            className="btn btn-secondary"
            aria-pressed={isSaved}
            onClick={() => onToggleSave(idea.id)}
          >
            {isSaved ? 'Saved' : 'Save'}
          </button>
          <button
            type="button"
            className="btn btn-sage"
            aria-pressed={isRescued}
            onClick={() => onMarkRescued(idea.id)}
          >
            <CheckCircleIcon />
            <span>{isRescued ? 'Rescued!' : 'Rescued It!'}</span>
          </button>
        </div>
      </div>

      {conflictReasons.length > 0 ? (
        <div className="status-banner status-banner-rust" role="alert">
          <span>
            <WarningTriangleIcon /> Safety notice: This saved idea contains
            excluded ingredients or conflicts with your preferences (
            {conflictReasons.join('; ')}).
          </span>
        </div>
      ) : null}

      <header className="cook-hero">
        <div className="badge-row">
          <span
            className={
              idea.lane === 'preserve'
                ? 'badge badge-sage'
                : idea.lane === 'pivot'
                  ? 'badge badge-saffron'
                  : 'badge badge-neutral'
            }
          >
            <LaneBadgeIcon lane={idea.lane} />
            <span>{getLaneLabel(idea.lane)}</span>
          </span>
          <span className="badge badge-neutral">
            <ClockIcon />
            <span>
              {idea.activeMinutes} min active · {idea.totalMinutes} min total
            </span>
          </span>
          <span className="badge badge-neutral">
            {EFFORT_LABELS[idea.effort]}
          </span>
          <span className="badge badge-neutral">
            Serves {scaledServings}
          </span>
          {idea.kidFriendly ? (
            <span className="badge badge-sage">Kid-friendly</span>
          ) : null}
        </div>

        <h1 id="cook-mode-title" className="page-title">
          {idea.title}
        </h1>
        <p className="page-subtitle">{idea.summary}</p>
        <p className="card-roi">
          <strong>Why it works:</strong> {idea.whyItWorks}
        </p>

        {idea.shelfLifeExtension ? (
          <p className="card-shelf-note">{idea.shelfLifeExtension}</p>
        ) : null}

        {idea.kidAdaptationNote ? (
          <p className="card-roi">
            <strong>Kid adaptation:</strong> {idea.kidAdaptationNote}
          </p>
        ) : null}

        {idea.safetyWarning ? (
          <div className="status-banner status-banner-rust" role="note">
            <span>
              <WarningTriangleIcon /> <strong>Food safety note:</strong>{' '}
              {idea.safetyWarning}
            </span>
          </div>
        ) : null}

        <div className="badge-row">
          {idea.propagatedAllergens.length > 0 ? (
            <span className="badge badge-rust">
              <WarningTriangleIcon />
              <span>
                Contains: {formatAllergenList(idea.propagatedAllergens)}
              </span>
            </span>
          ) : (
            <span className="badge badge-sage">Top-9 Allergen Free</span>
          )}
        </div>
      </header>

      <div className="cook-controls-bar">
        <div
          className="scale-group"
          role="group"
          aria-label="Batch scaling"
        >
          <span className="select-label">Batch size:</span>
          {SCALE_OPTIONS.map((factor) => (
            <button
              key={factor}
              type="button"
              className="btn scale-btn"
              aria-pressed={scale === factor}
              onClick={() => setScale(factor)}
            >
              {factor}x
            </button>
          ))}
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={wakeLockActive}
          className="switch-btn"
          onClick={() => {
            void handleToggleWakeLock();
          }}
        >
          <span>Keep screen awake while cooking</span>
          <span className="switch-pill" aria-hidden="true">
            {wakeLockActive ? 'ON' : 'OFF'}
          </span>
        </button>
      </div>

      {wakeLockMessage ? (
        <div className="results-status" role="status" aria-live="polite">
          {wakeLockMessage}
        </div>
      ) : null}

      <section className="cook-panel" aria-labelledby="ingredients-heading">
        <div className="cook-toolbar">
          <h2 id="ingredients-heading" className="section-heading">
            Ingredients checklist
          </h2>
          {checkedKeys.length > 0 ? (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => onClearChecks(idea.id)}
            >
              Reset checkboxes
            </button>
          ) : null}
        </div>

        <ul className="checklist">
          {idea.ingredients.map((line, idx) => {
            const key = `ing:${idx}`;
            const checked = checkedSet.has(key);
            const scaled = scaleIngredientLine(line, scale);
            return (
              <li key={key}>
                <label
                  className={
                    checked ? 'checkbox-row checkbox-row-checked' : 'checkbox-row'
                  }
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCheck(idea.id, key)}
                  />
                  <span className="ing-line-text">
                    <strong>
                      {scaled.isToTaste
                        ? line.displayName
                        : `${scaled.formattedQuantity} ${scaled.unit} ${line.displayName}`}
                    </strong>
                    {scaled.isToTaste ? ` (${scaled.formattedQuantity})` : ''}
                    {line.prepNote ? ` — ${line.prepNote}` : ''}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>

        {idea.swaps.length > 0 ? (
          <div className="swap-panel">
            <div>
              <button
                type="button"
                className="btn"
                aria-expanded={swapsExpanded}
                onClick={() => setSwapsExpanded((prev) => !prev)}
              >
                {swapsExpanded
                  ? `Hide swaps (${safeSwaps.length})`
                  : `Need a swap? (${safeSwaps.length} safe ${safeSwaps.length === 1 ? 'option' : 'options'})`}
              </button>
            </div>

            {swapsExpanded ? (
              safeSwaps.length > 0 ? (
                <ul className="swap-list">
                  {safeSwaps.map((swap, idx) => (
                    <li
                      key={`${swap.forIngredientName}-${swap.swapWithName}-${idx}`}
                      className="swap-item"
                    >
                      <strong>No {swap.forIngredientName}?</strong> Swap with{' '}
                      <strong>{swap.swapWithName}</strong> — {swap.ratioNote}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="unmatched-note">
                  All built-in swaps for this recipe were hidden because they
                  conflict with your allergen or dietary exclusions.
                </p>
              )
            ) : null}
          </div>
        ) : null}
      </section>

      <section className="cook-panel" aria-labelledby="steps-heading">
        <h2 id="steps-heading" className="section-heading">
          Cook Mode steps
        </h2>
        <ul className="checklist">
          {idea.steps.map((step, idx) => {
            const key = `step:${idx}`;
            const checked = checkedSet.has(key);
            return (
              <li key={key}>
                <label
                  className={
                    checked ? 'checkbox-row checkbox-row-checked' : 'checkbox-row'
                  }
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCheck(idea.id, key)}
                  />
                  <span className="step-text">
                    <strong>Step {idx + 1}:</strong> {step.text}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      {catalogIngredientsForIdea.length > 0 ? (
        <section className="cook-panel" aria-labelledby="foodkeeper-heading">
          <h2 id="foodkeeper-heading" className="section-heading">
            USDA FoodKeeper storage guidance
          </h2>
          <div className="cards-grid">
            {catalogIngredientsForIdea.map((ing) => (
              <div key={ing.id} className="foodkeeper-card">
                <h3>{ing.foodKeeper.foodKeeperName}</h3>
                <p>
                  <strong>Opened fridge:</strong> {ing.foodKeeper.openedFridge}
                </p>
                <p>
                  <strong>Freezer:</strong> {ing.foodKeeper.freezer}
                </p>
                {ing.foodKeeper.pantry ? (
                  <p>
                    <strong>Pantry:</strong> {ing.foodKeeper.pantry}
                  </p>
                ) : null}
                <p>{ing.foodKeeper.safetyNote}</p>
                {ing.allergenCaveat ? (
                  <p>
                    <strong>Label check:</strong> {ing.allergenCaveat}
                  </p>
                ) : null}
                <a
                  href={ing.foodKeeper.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-link-like"
                >
                  View USDA FoodKeeper source
                </a>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
