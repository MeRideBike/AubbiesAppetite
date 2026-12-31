import { useMemo } from 'react';
import type { CatalogV1, IdeaItem, MatchedIdeaCard } from '../contracts/index.ts';
import { getAmountBadgeLabel } from '../engine/index.ts';
import type { AppStateController } from '../state/index.ts';
import { CheckCircleIcon } from './Icons.tsx';
import { IdeaCard, getIdeaConflictReasons } from './IdeaCard.tsx';

interface SavedViewProps {
  controller: AppStateController;
  catalog: CatalogV1;
  onGoToMatch: () => void;
}

function buildSavedCard(
  idea: IdeaItem,
  userPantryIds: ReadonlySet<string>,
  controller: AppStateController,
): MatchedIdeaCard {
  const assumedBasicNames: string[] = [];
  const missingExtraNames: string[] = [];

  for (const line of idea.ingredients) {
    const ingId = line.ingredientId;
    if (
      line.role === 'pantry_basic' ||
      (ingId !== undefined && userPantryIds.has(ingId))
    ) {
      assumedBasicNames.push(line.displayName);
    } else if (
      ingId &&
      controller.selectedIngredientIds.includes(ingId)
    ) {
      assumedBasicNames.push(line.displayName);
    } else if (line.role !== 'hero_leftover') {
      missingExtraNames.push(line.displayName);
    }
  }

  return {
    idea,
    matchedHeroIds: [],
    assumedBasicNames,
    missingExtraNames,
    amountFit: 'good',
    amountBadgeLabel: getAmountBadgeLabel(idea.compatibleAmounts),
    safeSwaps: idea.swaps,
    roiScore: 100,
  };
}

export function SavedView({
  controller,
  catalog,
  onGoToMatch,
}: SavedViewProps) {
  const ideaById = useMemo(
    () => new Map<string, IdeaItem>(catalog.ideas.map((i) => [i.id, i])),
    [catalog.ideas],
  );

  const userPantrySet = useMemo(
    () => new Set(controller.localState.pantryStapleIds),
    [controller.localState.pantryStapleIds],
  );

  const savedIdeas = useMemo(
    () =>
      controller.localState.savedIdeaIds
        .map((id) => ideaById.get(id))
        .filter((idea): idea is IdeaItem => idea !== undefined),
    [controller.localState.savedIdeaIds, ideaById],
  );

  const rescuedIdeas = useMemo(
    () =>
      controller.localState.rescuedIdeaIds
        .map((id) => ideaById.get(id))
        .filter((idea): idea is IdeaItem => idea !== undefined),
    [controller.localState.rescuedIdeaIds, ideaById],
  );

  const rescuedCount = rescuedIdeas.length;

  return (
    <section aria-labelledby="saved-page-title">
      <div className="view-header">
        <h1 id="saved-page-title" className="page-title">
          Saved for This Week
        </h1>
        <p className="page-subtitle">
          Your bookmarked leftover ideas and kitchen rescue wins — saved locally
          on this device.
        </p>
      </div>

      <div className="status-banner status-banner-sage" role="status">
        <span>
          <CheckCircleIcon />{' '}
          <strong>
            {rescuedCount === 0
              ? 'Ready when you are!'
              : `${rescuedCount} ${rescuedCount === 1 ? 'ingredient win' : 'ingredient wins'} rescued so far!`}
          </strong>{' '}
          Every small spoonful put to use counts.
        </span>
      </div>

      <h2 className="section-heading">
        Saved ideas ({savedIdeas.length})
      </h2>

      {savedIdeas.length > 0 ? (
        <div className="cards-grid">
          {savedIdeas.map((idea) => {
            const conflicts = getIdeaConflictReasons(
              idea,
              controller.localState.excludedAllergens,
              controller.localState.requiredDiets,
            );
            const card = buildSavedCard(idea, userPantrySet, controller);
            return (
              <IdeaCard
                key={idea.id}
                card={card}
                headingLevel={3}
                isSaved
                isRescued={controller.localState.rescuedIdeaIds.includes(
                  idea.id,
                )}
                conflictSummary={
                  conflicts.length > 0 ? conflicts.join('; ') : undefined
                }
                onOpen={controller.openIdea}
                onToggleSave={controller.toggleSaveIdea}
              />
            );
          })}
        </div>
      ) : (
        <div className="fallback-box">
          <p>
            No saved ideas yet. Tap <strong>Save</strong> on any match to keep
            it handy for tonight or later this week.
          </p>
          <div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onGoToMatch}
            >
              Browse Leftover Matches
            </button>
          </div>
        </div>
      )}

      {rescuedIdeas.length > 0 ? (
        <>
          <h2 className="section-heading">
            Kitchen rescue history ({rescuedIdeas.length})
          </h2>
          <div className="cards-grid">
            {rescuedIdeas.map((idea) => {
              const conflicts = getIdeaConflictReasons(
                idea,
                controller.localState.excludedAllergens,
                controller.localState.requiredDiets,
              );
              const card = buildSavedCard(idea, userPantrySet, controller);
              return (
                <IdeaCard
                  key={`rescued-${idea.id}`}
                  card={card}
                  headingLevel={3}
                  isSaved={controller.localState.savedIdeaIds.includes(idea.id)}
                  isRescued
                  conflictSummary={
                    conflicts.length > 0 ? conflicts.join('; ') : undefined
                  }
                  onOpen={controller.openIdea}
                  onToggleSave={controller.toggleSaveIdea}
                />
              );
            })}
          </div>
        </>
      ) : null}
    </section>
  );
}
