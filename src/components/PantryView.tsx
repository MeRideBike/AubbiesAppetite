import { useMemo } from 'react';
import type { CatalogV1 } from '../contracts/index.ts';
import type { AppStateController } from '../state/index.ts';
import { formatAllergenList } from './IdeaCard.tsx';

interface PantryViewProps {
  controller: AppStateController;
  catalog: CatalogV1;
}

export function PantryView({ controller, catalog }: PantryViewProps) {
  const defaultBasics = useMemo(
    () => catalog.ingredients.filter((i) => i.isDefaultPantryBasic),
    [catalog.ingredients],
  );

  const editableStaples = useMemo(
    () => catalog.ingredients.filter((i) => i.isEditablePantryStaple),
    [catalog.ingredients],
  );

  const checkedSet = useMemo(
    () => new Set(controller.localState.pantryStapleIds),
    [controller.localState.pantryStapleIds],
  );

  return (
    <section aria-labelledby="pantry-page-title">
      <div className="view-header">
        <h1 id="pantry-page-title" className="page-title">
          My Pantry Basics
        </h1>
        <p className="page-subtitle">
          Tell Aubbie&apos;s Appetite which everyday staples you usually keep on
          hand so &ldquo;Only What I Have&rdquo; stays honest.
        </p>
      </div>

      <div className="cook-panel">
        <h2 className="section-heading">Always-assumed kitchen basics</h2>
        <p className="page-subtitle">
          Only these four universal basics are assumed by default — never
          specialty sauces or fresh produce:
        </p>
        <div className="chip-group">
          {defaultBasics.map((basic) => (
            <span key={basic.id} className="badge badge-sage">
              {basic.name}
            </span>
          ))}
        </div>
      </div>

      <div className="cook-panel">
        <div className="cook-toolbar">
          <h2 className="section-heading">
            Toggle your pantry staples ({editableStaples.length})
          </h2>
          <button
            type="button"
            className="btn"
            onClick={controller.resetPantryDefaults}
          >
            Reset Pantry Defaults
          </button>
        </div>

        <p className="page-subtitle">
          Uncheck anything you are currently out of (like Butter or Eggs) and
          ideas will immediately mark it as missing.
        </p>

        <div className="pref-grid">
          {editableStaples.map((staple) => {
            const checked = checkedSet.has(staple.id);
            return (
              <label
                key={staple.id}
                className={
                  checked ? 'checkbox-row checkbox-row-checked' : 'checkbox-row'
                }
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => controller.togglePantryStaple(staple.id)}
                />
                <span>
                  <strong>{staple.name}</strong>
                  {staple.allergens.length > 0 ? (
                    <span className="combobox-option-meta">
                      {' '}
                      ({formatAllergenList(staple.allergens)})
                    </span>
                  ) : null}
                </span>
              </label>
            );
          })}
        </div>
      </div>
    </section>
  );
}
