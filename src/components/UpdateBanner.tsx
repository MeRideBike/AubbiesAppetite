import { useRegisterSW } from 'virtual:pwa-register/react';

export function UpdateBanner() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW();

  if (!needRefresh && !offlineReady) {
    return null;
  }

  if (needRefresh) {
    return (
      <div className="status-banner status-banner-sage" role="status" aria-live="polite">
        <span>
          A fresh version of Aubbie&apos;s Appetite is ready for offline kitchen use.
        </span>
        <div className="filter-row">
          <button
            type="button"
            className="btn btn-sage"
            onClick={() => {
              void updateServiceWorker(true);
            }}
          >
            Refresh Now
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setNeedRefresh(false);
            }}
          >
            Later
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="status-banner status-banner-sage" role="status" aria-live="polite">
      <span>Ready for offline kitchen use — recipes and FoodKeeper tips cached.</span>
      <button
        type="button"
        className="btn"
        onClick={() => {
          setOfflineReady(false);
        }}
      >
        Got it
      </button>
    </div>
  );
}
