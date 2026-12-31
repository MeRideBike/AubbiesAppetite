import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AllergenId,
  AmountFilter,
  CatalogV1,
  DietaryFlag,
  LaneFilter,
  MatchQuery,
  MatchResult,
  PantryMode,
  QuickSubFilter,
  UserLocalState,
} from '../contracts/index.ts';
import { CATALOG_V1 } from '../data/index.ts';
import { matchIdeas } from '../engine/index.ts';
import { exportBackupJson, importBackupJson, type ImportBackupResult } from './backup.ts';
import {
  getDefaultLocalState,
  loadLocalState,
  saveLocalState,
} from './storage.ts';
import { buildShareUrl, parseShareUrl } from './urlShare.ts';

export type AppView = 'match' | 'saved' | 'pantry' | 'safety';

export interface UndoToastState {
  id: number;
  message: string;
  canUndo: boolean;
}

type UndoAction =
  | { kind: 'save'; ideaId: string; wasSaved: boolean }
  | { kind: 'rescue'; ideaId: string; wasRescued: boolean }
  | { kind: 'dismiss'; ideaId: string }
  | { kind: 'reset_dismissed'; previousDismissedIds: string[] }
  | { kind: 'reset_pantry'; previousPantryIds: string[] }
  | { kind: 'replace_all'; previousLocalState: UserLocalState };

interface UndoEntry {
  action: UndoAction;
  previousSelectedIds?: string[];
  message: string;
}

const UNDO_TIMEOUT_MS = 8000;

const CELEBRATORY_RESCUE_MESSAGES = [
  'Nice rescue! Another leftover put to good use.',
  'Kitchen win! You turned an orphan ingredient into something good.',
  'Saved from the back of the fridge — nicely done!',
] as const;

export interface AppStateController {
  localState: UserLocalState;
  storageWarning: string | undefined;
  dismissStorageWarning: () => void;
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  activeIdeaId: string | null;
  openIdea: (ideaId: string) => void;
  closeIdea: () => void;
  query: string;
  setQuery: (query: string) => void;
  selectedIngredientIds: string[];
  addIngredient: (ingredientId: string) => void;
  removeIngredient: (ingredientId: string) => void;
  clearIngredients: () => void;
  amountFilter: AmountFilter;
  setAmountFilter: (filter: AmountFilter) => void;
  laneFilter: LaneFilter;
  setLaneFilter: (lane: LaneFilter) => void;
  quickSubFilter: QuickSubFilter;
  setQuickSubFilter: (sub: QuickSubFilter) => void;
  pantryMode: PantryMode;
  setPantryMode: (mode: PantryMode) => void;
  kidFriendlyOnly: boolean;
  setKidFriendlyOnly: (value: boolean) => void;
  matchQuery: MatchQuery;
  matchResult: MatchResult;
  toggleSaveIdea: (ideaId: string) => void;
  markRescuedIdea: (ideaId: string) => void;
  dismissIdea: (ideaId: string) => void;
  resetDismissed: () => void;
  toggleCookCheck: (ideaId: string, key: string) => void;
  clearCookChecks: (ideaId: string) => void;
  togglePantryStaple: (ingredientId: string) => void;
  resetPantryDefaults: () => void;
  toggleAllergen: (allergen: AllergenId) => void;
  toggleRequiredDiet: (diet: DietaryFlag) => void;
  exportBackup: () => string;
  importBackup: (json: string) => ImportBackupResult;
  resetAllData: () => void;
  getShareUrl: () => string;
  undoToast: UndoToastState | null;
  undoLastAction: () => void;
  dismissUndoToast: () => void;
  pauseUndoTimer: () => void;
  resumeUndoTimer: () => void;
}

export function useAppState(
  catalog: CatalogV1 = CATALOG_V1,
): AppStateController {
  const initialLoad = useMemo(() => loadLocalState(catalog), [catalog]);
  const initialShare = useMemo(() => {
    const search =
      typeof window !== 'undefined' ? window.location.search : '';
    return parseShareUrl(search, catalog);
  }, [catalog]);

  const [localState, setLocalState] = useState<UserLocalState>(
    () => initialLoad.state,
  );
  const [storageWarning, setStorageWarning] = useState<string | undefined>(
    () => initialLoad.warning,
  );

  const [activeView, setActiveView] = useState<AppView>('match');
  const [activeIdeaId, setActiveIdeaId] = useState<string | null>(null);

  const [query, setQuery] = useState<string>('');
  const [selectedIngredientIds, setSelectedIngredientIds] = useState<string[]>(
    () => initialShare.ingredientIds,
  );
  const [amountFilter, setAmountFilter] = useState<AmountFilter>('any');
  const [laneFilter, setLaneFilter] = useState<LaneFilter>(
    () => initialShare.laneFilter ?? 'all',
  );
  const [quickSubFilter, setQuickSubFilter] =
    useState<QuickSubFilter>('all_quick');
  const [pantryMode, setPantryMode] = useState<PantryMode>(
    () => initialShare.pantryMode ?? 'allow_1_to_2_extras',
  );
  const [kidFriendlyOnly, setKidFriendlyOnly] = useState<boolean>(false);

  const [undoToast, setUndoToast] = useState<UndoToastState | null>(null);
  const undoStackRef = useRef<UndoEntry[]>([]);
  const toastIdCounterRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timerStartedAtRef = useRef<number>(0);
  const remainingMsRef = useRef<number>(UNDO_TIMEOUT_MS);
  const isPausedRef = useRef<boolean>(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(
    (durationMs: number) => {
      clearTimer();
      if (durationMs <= 0) {
        setUndoToast(null);
        return;
      }
      remainingMsRef.current = durationMs;
      timerStartedAtRef.current = Date.now();
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setUndoToast(null);
      }, durationMs);
    },
    [clearTimer],
  );

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  // Persist localState changes safely to localStorage
  useEffect(() => {
    saveLocalState(localState);
  }, [localState]);

  const pushUndoableToast = useCallback(
    (entry: UndoEntry, canUndo = true) => {
      if (canUndo) {
        undoStackRef.current = [...undoStackRef.current.slice(-19), entry];
      }
      toastIdCounterRef.current += 1;
      setUndoToast({
        id: toastIdCounterRef.current,
        message: entry.message,
        canUndo,
      });
      isPausedRef.current = false;
      startTimer(UNDO_TIMEOUT_MS);
    },
    [startTimer],
  );

  const pauseUndoTimer = useCallback(() => {
    if (!undoToast || isPausedRef.current) return;
    isPausedRef.current = true;
    const elapsed = Date.now() - timerStartedAtRef.current;
    remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
    clearTimer();
  }, [clearTimer, undoToast]);

  const resumeUndoTimer = useCallback(() => {
    if (!undoToast || !isPausedRef.current) return;
    isPausedRef.current = false;
    startTimer(remainingMsRef.current > 0 ? remainingMsRef.current : 1500);
  }, [startTimer, undoToast]);

  const dismissUndoToast = useCallback(() => {
    clearTimer();
    setUndoToast(null);
  }, [clearTimer]);

  const applyUndoAction = useCallback(
    (prev: UserLocalState, action: UndoAction): UserLocalState => {
      const timestamp = new Date().toISOString();
      switch (action.kind) {
        case 'save': {
          const nextSaved = action.wasSaved
            ? prev.savedIdeaIds.includes(action.ideaId)
              ? prev.savedIdeaIds
              : [action.ideaId, ...prev.savedIdeaIds].slice(0, 200)
            : prev.savedIdeaIds.filter((id) => id !== action.ideaId);
          return {
            ...prev,
            savedIdeaIds: nextSaved,
            updatedAt: timestamp,
          };
        }
        case 'rescue': {
          const nextRescued = action.wasRescued
            ? prev.rescuedIdeaIds.includes(action.ideaId)
              ? prev.rescuedIdeaIds
              : [action.ideaId, ...prev.rescuedIdeaIds].slice(0, 500)
            : prev.rescuedIdeaIds.filter((id) => id !== action.ideaId);
          return {
            ...prev,
            rescuedIdeaIds: nextRescued,
            updatedAt: timestamp,
          };
        }
        case 'dismiss': {
          return {
            ...prev,
            dismissedIdeaIds: prev.dismissedIdeaIds.filter(
              (id) => id !== action.ideaId,
            ),
            updatedAt: timestamp,
          };
        }
        case 'reset_dismissed': {
          return {
            ...prev,
            dismissedIdeaIds: action.previousDismissedIds,
            updatedAt: timestamp,
          };
        }
        case 'reset_pantry': {
          return {
            ...prev,
            pantryStapleIds: action.previousPantryIds,
            updatedAt: timestamp,
          };
        }
        case 'replace_all': {
          return {
            ...action.previousLocalState,
            updatedAt: timestamp,
          };
        }
      }
    },
    [],
  );

  const undoLastAction = useCallback(() => {
    const stack = undoStackRef.current;
    const last = stack[stack.length - 1];
    if (!last) {
      dismissUndoToast();
      return;
    }
    undoStackRef.current = stack.slice(0, -1);
    setLocalState((prev) => applyUndoAction(prev, last.action));
    if (last.previousSelectedIds) {
      setSelectedIngredientIds(last.previousSelectedIds);
    }
    dismissUndoToast();
  }, [applyUndoAction, dismissUndoToast]);

  const updateLocalState = useCallback(
    (
      updater: (prev: UserLocalState) => UserLocalState,
      undoConfig?: { action: UndoAction; message: string },
    ) => {
      if (undoConfig) {
        pushUndoableToast({
          action: undoConfig.action,
          message: undoConfig.message,
        });
      }
      setLocalState((prev) => {
        const next = updater(prev);
        return {
          ...next,
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [pushUndoableToast],
  );

  const dismissStorageWarning = useCallback(() => {
    setStorageWarning(undefined);
  }, []);

  const openIdea = useCallback((ideaId: string) => {
    setActiveIdeaId(ideaId);
  }, []);

  const closeIdea = useCallback(() => {
    setActiveIdeaId(null);
  }, []);

  const addIngredient = useCallback(
    (ingredientId: string) => {
      const exists = catalog.ingredients.some((i) => i.id === ingredientId);
      if (!exists) return;
      setSelectedIngredientIds((prev) => {
        if (prev.includes(ingredientId) || prev.length >= 15) {
          return prev;
        }
        return [...prev, ingredientId];
      });
      setQuery('');
    },
    [catalog.ingredients],
  );

  const removeIngredient = useCallback((ingredientId: string) => {
    setSelectedIngredientIds((prev) => prev.filter((id) => id !== ingredientId));
  }, []);

  const clearIngredients = useCallback(() => {
    setSelectedIngredientIds([]);
  }, []);

  const toggleSaveIdea = useCallback(
    (ideaId: string) => {
      const isSaved = localState.savedIdeaIds.includes(ideaId);
      updateLocalState(
        (prev) => {
          const exists = prev.savedIdeaIds.includes(ideaId);
          return {
            ...prev,
            savedIdeaIds: exists
              ? prev.savedIdeaIds.filter((id) => id !== ideaId)
              : [ideaId, ...prev.savedIdeaIds].slice(0, 200),
          };
        },
        {
          action: { kind: 'save', ideaId, wasSaved: isSaved },
          message: isSaved
            ? 'Removed from Saved ideas.'
            : 'Saved to your kitchen list!',
        },
      );
    },
    [localState.savedIdeaIds, updateLocalState],
  );

  const markRescuedIdea = useCallback(
    (ideaId: string) => {
      const alreadyRescued = localState.rescuedIdeaIds.includes(ideaId);
      const msgIndex =
        localState.rescuedIdeaIds.length % CELEBRATORY_RESCUE_MESSAGES.length;
      const celebratoryMsg =
        CELEBRATORY_RESCUE_MESSAGES[msgIndex] ??
        'Nice rescue! Another leftover put to good use.';

      updateLocalState(
        (prev) => {
          const exists = prev.rescuedIdeaIds.includes(ideaId);
          return {
            ...prev,
            rescuedIdeaIds: exists
              ? prev.rescuedIdeaIds.filter((id) => id !== ideaId)
              : [ideaId, ...prev.rescuedIdeaIds].slice(0, 500),
          };
        },
        {
          action: { kind: 'rescue', ideaId, wasRescued: alreadyRescued },
          message: alreadyRescued ? 'Removed rescued mark.' : celebratoryMsg,
        },
      );
    },
    [localState.rescuedIdeaIds, updateLocalState],
  );

  const dismissIdea = useCallback(
    (ideaId: string) => {
      if (localState.dismissedIdeaIds.includes(ideaId)) return;
      updateLocalState(
        (prev) => {
          if (prev.dismissedIdeaIds.includes(ideaId)) return prev;
          return {
            ...prev,
            dismissedIdeaIds: [ideaId, ...prev.dismissedIdeaIds].slice(0, 200),
          };
        },
        {
          action: { kind: 'dismiss', ideaId },
          message: 'Idea tucked away.',
        },
      );
    },
    [localState.dismissedIdeaIds, updateLocalState],
  );

  const resetDismissed = useCallback(() => {
    if (localState.dismissedIdeaIds.length === 0) return;
    const previousDismissedIds = [...localState.dismissedIdeaIds];
    updateLocalState(
      (prev) => ({
        ...prev,
        dismissedIdeaIds: [],
      }),
      {
        action: { kind: 'reset_dismissed', previousDismissedIds },
        message: 'Hidden ideas restored.',
      },
    );
  }, [localState.dismissedIdeaIds, updateLocalState]);

  const toggleCookCheck = useCallback(
    (ideaId: string, key: string) => {
      updateLocalState((prev) => {
        const current = prev.checkedStepsByIdea[ideaId] ?? [];
        const exists = current.includes(key);
        const nextList = exists
          ? current.filter((item) => item !== key)
          : [...current, key].slice(0, 50);

        const nextMap = { ...prev.checkedStepsByIdea };
        if (nextList.length === 0) {
          delete nextMap[ideaId];
        } else {
          nextMap[ideaId] = nextList;
        }

        return {
          ...prev,
          checkedStepsByIdea: nextMap,
        };
      });
    },
    [updateLocalState],
  );

  const clearCookChecks = useCallback(
    (ideaId: string) => {
      updateLocalState((prev) => {
        if (!prev.checkedStepsByIdea[ideaId]) return prev;
        const nextMap = { ...prev.checkedStepsByIdea };
        delete nextMap[ideaId];
        return {
          ...prev,
          checkedStepsByIdea: nextMap,
        };
      });
    },
    [updateLocalState],
  );

  const togglePantryStaple = useCallback(
    (ingredientId: string) => {
      updateLocalState((prev) => {
        const exists = prev.pantryStapleIds.includes(ingredientId);
        return {
          ...prev,
          pantryStapleIds: exists
            ? prev.pantryStapleIds.filter((id) => id !== ingredientId)
            : [...prev.pantryStapleIds, ingredientId].slice(0, 100),
        };
      });
    },
    [updateLocalState],
  );

  const resetPantryDefaults = useCallback(() => {
    const defaults = getDefaultLocalState(catalog).pantryStapleIds;
    const previousPantryIds = [...localState.pantryStapleIds];
    updateLocalState(
      (prev) => ({
        ...prev,
        pantryStapleIds: defaults,
      }),
      {
        action: { kind: 'reset_pantry', previousPantryIds },
        message: 'Pantry staples reset to kitchen defaults.',
      },
    );
  }, [catalog, localState.pantryStapleIds, updateLocalState]);

  const toggleAllergen = useCallback(
    (allergen: AllergenId) => {
      updateLocalState((prev) => {
        const exists = prev.excludedAllergens.includes(allergen);
        return {
          ...prev,
          excludedAllergens: exists
            ? prev.excludedAllergens.filter((a) => a !== allergen)
            : [...prev.excludedAllergens, allergen],
        };
      });
    },
    [updateLocalState],
  );

  const toggleRequiredDiet = useCallback(
    (diet: DietaryFlag) => {
      updateLocalState((prev) => {
        const exists = prev.requiredDiets.includes(diet);
        return {
          ...prev,
          requiredDiets: exists
            ? prev.requiredDiets.filter((d) => d !== diet)
            : [...prev.requiredDiets, diet],
        };
      });
    },
    [updateLocalState],
  );

  const exportBackup = useCallback(
    () => exportBackupJson(localState),
    [localState],
  );

  const importBackup = useCallback(
    (json: string): ImportBackupResult => {
      const result = importBackupJson(json, catalog);
      if (result.ok) {
        const previousLocalState = localState;
        updateLocalState(() => result.state, {
          action: { kind: 'replace_all', previousLocalState },
          message: 'Backup restored cleanly.',
        });
      }
      return result;
    },
    [catalog, localState, updateLocalState],
  );

  const resetAllData = useCallback(() => {
    const fresh = getDefaultLocalState(catalog);
    const previousLocalState = localState;
    updateLocalState(() => fresh, {
      action: { kind: 'replace_all', previousLocalState },
      message: 'All saved preferences reset.',
    });
  }, [catalog, localState, updateLocalState]);

  const getShareUrl = useCallback(
    () =>
      buildShareUrl({
        ingredientIds: selectedIngredientIds,
        laneFilter,
        pantryMode,
      }),
    [laneFilter, pantryMode, selectedIngredientIds],
  );

  const matchQuery: MatchQuery = useMemo(
    () => ({
      query: query.slice(0, 60),
      selectedIngredientIds,
      amountFilter,
      laneFilter,
      quickSubFilter,
      pantryMode,
      userPantryIds: localState.pantryStapleIds,
      excludedAllergens: localState.excludedAllergens,
      requiredDiets: localState.requiredDiets,
      kidFriendlyOnly,
      dismissedIdeaIds: localState.dismissedIdeaIds,
    }),
    [
      amountFilter,
      kidFriendlyOnly,
      laneFilter,
      localState.dismissedIdeaIds,
      localState.excludedAllergens,
      localState.pantryStapleIds,
      localState.requiredDiets,
      pantryMode,
      query,
      quickSubFilter,
      selectedIngredientIds,
    ],
  );

  const matchResult = useMemo(
    () => matchIdeas(matchQuery, catalog),
    [catalog, matchQuery],
  );

  return {
    localState,
    storageWarning,
    dismissStorageWarning,
    activeView,
    setActiveView,
    activeIdeaId,
    openIdea,
    closeIdea,
    query,
    setQuery,
    selectedIngredientIds,
    addIngredient,
    removeIngredient,
    clearIngredients,
    amountFilter,
    setAmountFilter,
    laneFilter,
    setLaneFilter,
    quickSubFilter,
    setQuickSubFilter,
    pantryMode,
    setPantryMode,
    kidFriendlyOnly,
    setKidFriendlyOnly,
    matchQuery,
    matchResult,
    toggleSaveIdea,
    markRescuedIdea,
    dismissIdea,
    resetDismissed,
    toggleCookCheck,
    clearCookChecks,
    togglePantryStaple,
    resetPantryDefaults,
    toggleAllergen,
    toggleRequiredDiet,
    exportBackup,
    importBackup,
    resetAllData,
    getShareUrl,
    undoToast,
    undoLastAction,
    dismissUndoToast,
    pauseUndoTimer,
    resumeUndoTimer,
  };
}
