import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({
    needRefresh: [false, vi.fn()],
    offlineReady: [false, vi.fn()],
    updateServiceWorker: vi.fn().mockResolvedValue(undefined),
  }),
}));

if (typeof window !== 'undefined') {
  if (!window.matchMedia) {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  }

  window.scrollTo = vi.fn();
}

export function stubWakeLock(supported: boolean): {
  releaseMock: ReturnType<typeof vi.fn>;
  requestMock: ReturnType<typeof vi.fn>;
} {
  const releaseMock = vi.fn().mockResolvedValue(undefined);
  const requestMock = vi.fn().mockResolvedValue({
    released: false,
    type: 'screen',
    release: releaseMock,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });

  Object.defineProperty(navigator, 'wakeLock', {
    configurable: true,
    writable: true,
    value: supported ? { request: requestMock } : undefined,
  });

  return { releaseMock, requestMock };
}

afterEach(() => {
  cleanup();
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.clear();
  }
  vi.restoreAllMocks();
});
