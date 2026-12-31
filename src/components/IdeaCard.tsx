import type {
  AllergenId,
  DietaryFlag,
  EffortLevel,
  IdeaItem,
  IdeaLane,
  MatchedIdeaCard,
} from '../contracts/index.ts';
import {
  CheckCircleIcon,
  ClockIcon,
  LaneBadgeIcon,
  PlusBasketIcon,
  WarningTriangleIcon,
} from './Icons.tsx';

export const ALLERGEN_LABELS: Record<AllergenId, string> = {
  dairy: 'Dairy',
  eggs: 'Eggs',
  peanuts: 'Peanuts',
  tree_nuts: 'Tree Nuts',
  soy: 'Soy',
  wheat_gluten: 'Wheat / Gluten',
  fish: 'Fish',
  shellfish: 'Shellfish',
  sesame: 'Sesame',
};

export const DIET_LABELS: Record<DietaryFlag, string> = {
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
};

export const EFFORT_LABELS: Record<EffortLevel, string> = {
  no_cook: 'No-cook',
  one_pan: 'One pan',
  sheet_pan: 'Sheet pan',
  stovetop: 'Stovetop',
  bake: 'Oven bake',
};

export function getLaneLabel(lane: IdeaLane): string {
  if (lane === 'pivot') return '5-Min Pivot';
  if (lane === 'preserve') return 'Preserve & Stretch';
  return 'Low-Friction Meal';
}

export function formatAllergenList(allergens: readonly AllergenId[]): string {
  return allergens.map((a) => ALLERGEN_LABELS[a]).join(', ');
}

export function getIdeaConflictReasons(
  idea: IdeaItem,
  excludedAllergens: readonly AllergenId[],
  requiredDiets: readonly DietaryFlag[],
): string[] {
  const reasons: string[] = [];
  const conflictingAllergens = idea.propagatedAllergens.filter((a) =>
    excludedAllergens.includes(a),
  );
  if (conflictingAllergens.length > 0) {
    reasons.push(formatAllergenList(conflictingAllergens));
  }

  const effectiveDiets = new Set<DietaryFlag>(requiredDiets);
  if (effectiveDiets.has('vegan')) {
    effectiveDiets.add('vegetarian');
  }
  const missingDiets = [...effectiveDiets].filter(
    (diet) => !idea.propagatedDietaryFlags.includes(diet),
  );
  if (missingDiets.length > 0) {
    reasons.push(missingDiets.map((d) => `Not ${DIET_LABELS[d]}`).join(', '));
  }
  return reasons;
}

interface IdeaCardProps {
  card: MatchedIdeaCard;
  isSaved: boolean;
  isRescued: boolean;
  headingLevel?: 2 | 3;
  conflictSummary?: string;
  onOpen: (ideaId: string) => void;
  onToggleSave: (ideaId: string) => void;
  onDismiss?: (ideaId: string) => void;
}

export function IdeaCard({
  card,
  isSaved,
  isRescued,
  headingLevel = 2,
  conflictSummary,
  onOpen,
  onToggleSave,
  onDismiss,
}: IdeaCardProps) {
  const { idea, missingExtraNames, amountFit, amountBadgeLabel } = card;
  const laneLabel = getLaneLabel(idea.lane);
  const laneBadgeClass =
    idea.lane === 'preserve'
      ? 'badge badge-sage'
      : idea.lane === 'pivot'
        ? 'badge badge-saffron'
        : 'badge badge-neutral';

  const TitleTag = headingLevel === 3 ? 'h3' : 'h2';

  return (
    <article className="idea-card">
      <div className="idea-card-body">
        <div className="badge-row">
          <span className={laneBadgeClass}>
            <LaneBadgeIcon lane={idea.lane} />
            <span>{laneLabel}</span>
          </span>

          <span className="badge badge-neutral">
            <ClockIcon />
            <span>{idea.activeMinutes} min</span>
          </span>

          <span
            className={
              amountFit === 'needs_more'
                ? 'badge badge-rust'
                : 'badge badge-neutral'
            }
          >
            {amountBadgeLabel}
          </span>

          {idea.kidFriendly ? (
            <span className="badge badge-sage">Kid-friendly</span>
          ) : null}

          {isRescued ? (
            <span className="badge badge-sage">
              <CheckCircleIcon />
              <span>Rescued</span>
            </span>
          ) : null}
        </div>

        <TitleTag className="card-title">{idea.title}</TitleTag>
        <p className="card-summary">{idea.summary}</p>
        <p className="card-roi">{idea.roiSummary}</p>

        {idea.shelfLifeExtension ? (
          <p className="card-shelf-note">{idea.shelfLifeExtension}</p>
        ) : null}

        <div className="badge-row">
          {missingExtraNames.length === 0 ? (
            <span className="badge badge-sage">
              <CheckCircleIcon />
              <span>Ready with pantry (0 extras needed)</span>
            </span>
          ) : (
            <span className="badge badge-saffron">
              <PlusBasketIcon />
              <span>Missing: {missingExtraNames.join(', ')}</span>
            </span>
          )}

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

        {conflictSummary ? (
          <div className="badge badge-rust" role="note">
            <WarningTriangleIcon />
            <span>Contains excluded: {conflictSummary}</span>
          </div>
        ) : null}
      </div>

      <div className="card-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onOpen(idea.id)}
        >
          View &amp; Cook
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          aria-pressed={isSaved}
          aria-label={isSaved ? `Saved: ${idea.title}` : `Save ${idea.title}`}
          onClick={() => onToggleSave(idea.id)}
        >
          {isSaved ? 'Saved' : 'Save'}
        </button>

        {onDismiss ? (
          <button
            type="button"
            className="btn btn-ghost"
            aria-label={`Dismiss ${idea.title}`}
            onClick={() => onDismiss(idea.id)}
          >
            Dismiss
          </button>
        ) : null}
      </div>
    </article>
  );
}
