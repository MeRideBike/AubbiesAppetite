import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppShell } from './components/AppShell.tsx';
import { IdeaDetailCookMode } from './components/IdeaDetailCookMode.tsx';
import { MatchView } from './components/MatchView.tsx';
import { PantryView } from './components/PantryView.tsx';
import { SafetyPrefsView } from './components/SafetyPrefsView.tsx';
import { SavedView } from './components/SavedView.tsx';
import { CATALOG_V1 } from './data/index.ts';
import { useAppState, type AppView } from './state/index.ts';

export function App() {
  const controller = useAppState(CATALOG_V1);
  const [isSearchInputFocused, setIsSearchInputFocused] = useState(false);
  const savedScrollYRef = useRef<number>(0);

  const activeIdea = useMemo(() => {
    if (!controller.activeIdeaId) return null;
    return (
      CATALOG_V1.ideas.find((item) => item.id === controller.activeIdeaId) ??
      null
    );
  }, [controller.activeIdeaId]);

  useEffect(() => {
    if (activeIdea) {
      document.title = `${activeIdea.title} — Cook Mode | Aubbie's Appetite`;
      return;
    }
    const viewTitles: Record<AppView, string> = {
      match: "Aubbie's Appetite — High-ROI Leftover & Niche Ingredient Ideas",
      saved: "Saved for This Week | Aubbie's Appetite",
      pantry: "My Pantry Basics | Aubbie's Appetite",
      safety: "Allergens & Safety | Aubbie's Appetite",
    };
    document.title = viewTitles[controller.activeView];
  }, [activeIdea, controller.activeView]);

  const handleOpenIdea = useCallback(
    (ideaId: string) => {
      if (typeof window !== 'undefined') {
        savedScrollYRef.current = window.scrollY;
        window.scrollTo(0, 0);
      }
      setIsSearchInputFocused(false);
      controller.openIdea(ideaId);
    },
    [controller],
  );

  const handleCloseIdea = useCallback(() => {
    controller.closeIdea();
    if (typeof window !== 'undefined') {
      const targetY = savedScrollYRef.current;
      requestAnimationFrame(() => {
        window.scrollTo(0, targetY);
      });
    }
  }, [controller]);

  const handleSelectView = useCallback(
    (view: AppView) => {
      controller.closeIdea();
      controller.setActiveView(view);
      setIsSearchInputFocused(false);
      if (typeof window !== 'undefined') {
        window.scrollTo(0, 0);
      }
    },
    [controller],
  );

  const activeSafetyCount =
    controller.localState.excludedAllergens.length +
    controller.localState.requiredDiets.length;

  const patchedController = useMemo(
    () => ({
      ...controller,
      openIdea: handleOpenIdea,
    }),
    [controller, handleOpenIdea],
  );

  return (
    <AppShell
      activeView={controller.activeView}
      onSelectView={handleSelectView}
      savedCount={controller.localState.savedIdeaIds.length}
      activeSafetyCount={activeSafetyCount}
      storageWarning={controller.storageWarning}
      onDismissStorageWarning={controller.dismissStorageWarning}
      isSearchInputFocused={isSearchInputFocused}
      undoToast={controller.undoToast}
      onUndo={controller.undoLastAction}
      onDismissUndo={controller.dismissUndoToast}
      onPauseUndo={controller.pauseUndoTimer}
      onResumeUndo={controller.resumeUndoTimer}
    >
      {activeIdea ? (
        <IdeaDetailCookMode
          idea={activeIdea}
          catalog={CATALOG_V1}
          checkedKeys={
            controller.localState.checkedStepsByIdea[activeIdea.id] ?? []
          }
          excludedAllergens={controller.localState.excludedAllergens}
          requiredDiets={controller.localState.requiredDiets}
          isSaved={controller.localState.savedIdeaIds.includes(activeIdea.id)}
          isRescued={controller.localState.rescuedIdeaIds.includes(
            activeIdea.id,
          )}
          onBack={handleCloseIdea}
          onToggleCheck={controller.toggleCookCheck}
          onClearChecks={controller.clearCookChecks}
          onToggleSave={controller.toggleSaveIdea}
          onMarkRescued={controller.markRescuedIdea}
        />
      ) : controller.activeView === 'match' ? (
        <MatchView
          controller={patchedController}
          catalog={CATALOG_V1}
          onSearchFocusChange={setIsSearchInputFocused}
        />
      ) : controller.activeView === 'saved' ? (
        <SavedView
          controller={patchedController}
          catalog={CATALOG_V1}
          onGoToMatch={() => handleSelectView('match')}
        />
      ) : controller.activeView === 'pantry' ? (
        <PantryView controller={patchedController} catalog={CATALOG_V1} />
      ) : (
        <SafetyPrefsView controller={patchedController} />
      )}
    </AppShell>
  );
}

export default App;
