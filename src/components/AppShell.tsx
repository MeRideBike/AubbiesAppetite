import { useEffect, useState, type ReactNode } from 'react';
import type { AppView, UndoToastState } from '../state/index.ts';
import {
  BookmarkIcon,
  BrandSpoonIcon,
  PantryJarIcon,
  SearchIcon,
  ShieldIcon,
} from './Icons.tsx';
import { UndoToast } from './UndoToast.tsx';
import { UpdateBanner } from './UpdateBanner.tsx';

interface AppShellProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  savedCount: number;
  activeSafetyCount: number;
  storageWarning?: string;
  onDismissStorageWarning: () => void;
  isSearchInputFocused: boolean;
  undoToast: UndoToastState | null;
  onUndo: () => void;
  onDismissUndo: () => void;
  onPauseUndo: () => void;
  onResumeUndo: () => void;
  children: ReactNode;
}

export function AppShell({
  activeView,
  onSelectView,
  savedCount,
  activeSafetyCount,
  storageWarning,
  onDismissStorageWarning,
  isSearchInputFocused,
  undoToast,
  onUndo,
  onDismissUndo,
  onPauseUndo,
  onResumeUndo,
  children,
}: AppShellProps) {
  const [isViewportShrunk, setIsViewportShrunk] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) {
      return;
    }
    const vv = window.visualViewport;
    const handleResize = () => {
      const shrunk = vv.height < window.innerHeight * 0.78;
      setIsViewportShrunk(shrunk);
    };
    handleResize();
    vv.addEventListener('resize', handleResize);
    return () => {
      vv.removeEventListener('resize', handleResize);
    };
  }, []);

  const hideMobileNavForKeyboard = isSearchInputFocused || isViewportShrunk;

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="app-header">
        <div className="app-header-inner">
          <div className="brand-bar">
            <span className="brand-mark">
              <BrandSpoonIcon />
            </span>
            <div className="brand-text">
              <span className="brand-name">Aubbie&apos;s Appetite</span>
              <span className="brand-tagline">
                High-ROI ideas for leftover &amp; niche ingredients
              </span>
            </div>
          </div>

          <nav
            aria-label="Primary"
            className={
              hideMobileNavForKeyboard
                ? 'primary-nav primary-nav-keyboard-hidden'
                : 'primary-nav'
            }
          >
            <button
              type="button"
              className="nav-btn"
              aria-current={activeView === 'match' ? 'page' : undefined}
              onClick={() => onSelectView('match')}
            >
              <span className="nav-btn-inner">
                <SearchIcon />
                <span>Match</span>
              </span>
            </button>

            <button
              type="button"
              className="nav-btn"
              aria-current={activeView === 'saved' ? 'page' : undefined}
              aria-label={
                savedCount > 0 ? `Saved (${savedCount})` : 'Saved'
              }
              onClick={() => onSelectView('saved')}
            >
              <span className="nav-btn-inner">
                <BookmarkIcon />
                <span>Saved</span>
                {savedCount > 0 ? (
                  <span className="nav-count" aria-hidden="true">
                    {savedCount}
                  </span>
                ) : null}
              </span>
            </button>

            <button
              type="button"
              className="nav-btn"
              aria-current={activeView === 'pantry' ? 'page' : undefined}
              onClick={() => onSelectView('pantry')}
            >
              <span className="nav-btn-inner">
                <PantryJarIcon />
                <span>Pantry</span>
              </span>
            </button>

            <button
              type="button"
              className="nav-btn"
              aria-current={activeView === 'safety' ? 'page' : undefined}
              aria-label={
                activeSafetyCount > 0
                  ? `Safety (${activeSafetyCount} active)`
                  : 'Safety'
              }
              onClick={() => onSelectView('safety')}
            >
              <span className="nav-btn-inner">
                <ShieldIcon />
                <span>Safety</span>
                {activeSafetyCount > 0 ? (
                  <span className="nav-count" aria-hidden="true">
                    {activeSafetyCount}
                  </span>
                ) : null}
              </span>
            </button>
          </nav>
        </div>
      </header>

      <UpdateBanner />

      {storageWarning ? (
        <div className="status-banner status-banner-rust" role="status">
          <span>{storageWarning}</span>
          <button
            type="button"
            className="btn"
            onClick={onDismissStorageWarning}
          >
            Dismiss warning
          </button>
        </div>
      ) : null}

      <main id="main-content" className="app-main" tabIndex={-1}>
        {children}
      </main>

      <footer className="app-footer">
        <p>
          100% offline-ready local kitchen catalog. Storage timelines reference
          USDA FoodKeeper guidance — always discard food left over 2 hours at
          room temperature and check ingredient labels for brand-specific
          allergens.
        </p>
      </footer>

      <UndoToast
        toast={undoToast}
        onUndo={onUndo}
        onDismiss={onDismissUndo}
        onPause={onPauseUndo}
        onResume={onResumeUndo}
      />
    </div>
  );
}
