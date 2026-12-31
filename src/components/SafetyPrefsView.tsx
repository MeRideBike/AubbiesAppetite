import { useId, useState, type ChangeEvent } from 'react';
import {
  ALLERGEN_IDS,
  DIETARY_FLAGS,
} from '../contracts/index.ts';
import type { AppStateController } from '../state/index.ts';
import { ALLERGEN_LABELS, DIET_LABELS } from './IdeaCard.tsx';
import { WarningTriangleIcon } from './Icons.tsx';

interface SafetyPrefsViewProps {
  controller: AppStateController;
}

export function SafetyPrefsView({ controller }: SafetyPrefsViewProps) {
  const importInputId = useId();
  const [backupMessage, setBackupMessage] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState<boolean>(false);

  const handleExportBackup = () => {
    try {
      const json = controller.exportBackup();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'aubbies-appetite-backup-v1.json';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setBackupMessage({
        kind: 'success',
        text: 'Exported aubbies-appetite-backup-v1.json.',
      });
    } catch {
      setBackupMessage({
        kind: 'error',
        text: 'Could not export backup file in this browser.',
      });
    }
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = controller.importBackup(text);
      if (result.ok) {
        setBackupMessage({
          kind: 'success',
          text: 'Kitchen backup imported and validated.',
        });
      } else {
        setBackupMessage({
          kind: 'error',
          text: result.error,
        });
      }
    } catch {
      setBackupMessage({
        kind: 'error',
        text: 'Could not read the selected backup file.',
      });
    }
  };

  const dismissedCount = controller.localState.dismissedIdeaIds.length;

  return (
    <section aria-labelledby="safety-page-title">
      <div className="view-header">
        <h1 id="safety-page-title" className="page-title">
          Allergens &amp; Safety
        </h1>
        <p className="page-subtitle">
          Excluded allergens and dietary preferences hard-filter every match and
          every inline swap suggestion.
        </p>
      </div>

      <div className="cook-panel">
        <h2 className="section-heading">Exclude Top-9 allergens</h2>
        <div className="pref-grid">
          {ALLERGEN_IDS.map((allergen) => {
            const checked =
              controller.localState.excludedAllergens.includes(allergen);
            return (
              <label
                key={allergen}
                className={
                  checked ? 'checkbox-row checkbox-row-checked' : 'checkbox-row'
                }
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => controller.toggleAllergen(allergen)}
                />
                <span className="checkbox-label-strong">
                  {ALLERGEN_LABELS[allergen]}
                </span>
              </label>
            );
          })}
        </div>

        <h2 className="section-heading">Dietary preferences</h2>
        <div className="pref-grid">
          {DIETARY_FLAGS.map((diet) => {
            const checked = controller.localState.requiredDiets.includes(diet);
            return (
              <label
                key={diet}
                className={
                  checked ? 'checkbox-row checkbox-row-checked' : 'checkbox-row'
                }
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => controller.toggleRequiredDiet(diet)}
                />
                <span>
                  <strong>{DIET_LABELS[diet]}</strong>
                  {diet === 'vegan'
                    ? ' (excludes meat, fish, dairy, eggs & honey)'
                    : ' (excludes meat, poultry, fish & shellfish)'}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="cook-panel">
        <h2 className="section-heading">Kitchen backup &amp; reset</h2>
        <p className="page-subtitle">
          All preferences stay on your device. Export a small JSON backup to move
          between devices or restore anytime.
        </p>

        <div className="chip-group">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleExportBackup}
          >
            Export Backup
          </button>

          <label htmlFor={importInputId} className="file-upload-label">
            <span>Import Backup</span>
            <input
              id={importInputId}
              type="file"
              accept=".json,application/json"
              className="sr-only"
              onChange={(e) => {
                void handleImportFile(e);
              }}
            />
          </label>

          <button
            type="button"
            className="btn"
            disabled={dismissedCount === 0}
            onClick={controller.resetDismissed}
          >
            Reset Dismissed Ideas ({dismissedCount})
          </button>

          {!confirmResetOpen ? (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setConfirmResetOpen(true)}
            >
              Reset All Preferences
            </button>
          ) : (
            <div className="filter-row" role="group" aria-label="Confirm reset">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  controller.resetAllData();
                  setConfirmResetOpen(false);
                }}
              >
                Confirm Reset
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setConfirmResetOpen(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {backupMessage ? (
          <div
            className={
              backupMessage.kind === 'error'
                ? 'status-banner status-banner-rust'
                : 'status-banner status-banner-sage'
            }
            role="status"
          >
            <span>{backupMessage.text}</span>
          </div>
        ) : null}
      </div>

      <div className="foodkeeper-card">
        <h2>
          <WarningTriangleIcon /> Food Safety First (USDA Guidance)
        </h2>
        <p>
          Waste reduction never overrides food safety. Never infuse raw garlic
          or fresh herbs in oil at room temperature, cool and refrigerate cooked
          rice within 2 hours (1 hour above 90°F), and discard perishable foods
          with off-odors, mold, or bulging lids.
        </p>
        <div>
          <a
            href="https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/foodkeeper-app"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-link-like"
          >
            Open USDA FoodKeeper App Reference
          </a>
        </div>
      </div>
    </section>
  );
}
