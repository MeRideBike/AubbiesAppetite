import { useEffect, useRef } from 'react';
import type { UndoToastState } from '../state/index.ts';

interface UndoToastProps {
  toast: UndoToastState | null;
  onUndo: () => void;
  onDismiss: () => void;
  onPause: () => void;
  onResume: () => void;
}

export function UndoToast({
  toast,
  onUndo,
  onDismiss,
  onPause,
  onResume,
}: UndoToastProps) {
  const toastRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = toastRef.current;
    if (!el || !toast) return;

    const handleMouseEnter = () => onPause();
    const handleMouseLeave = () => onResume();

    el.addEventListener('mouseenter', handleMouseEnter);
    el.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      el.removeEventListener('mouseenter', handleMouseEnter);
      el.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [onPause, onResume, toast]);

  return (
    <div
      className="undo-toast-region"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {toast ? (
        <div ref={toastRef} className="undo-toast">
          <span className="undo-toast-msg">{toast.message}</span>
          <div className="undo-toast-actions">
            {toast.canUndo ? (
              <button
                type="button"
                className="btn-toast-undo"
                onClick={onUndo}
                onFocus={onPause}
                onBlur={onResume}
              >
                Undo
              </button>
            ) : null}
            <button
              type="button"
              className="btn-toast-dismiss"
              onClick={onDismiss}
              onFocus={onPause}
              onBlur={onResume}
              aria-label="Dismiss notification"
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
