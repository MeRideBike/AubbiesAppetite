import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const VIRTUAL_PWA_ID = 'virtual:pwa-register/react';
const RESOLVED_VIRTUAL_PWA_ID = `\0${VIRTUAL_PWA_ID}`;

const pwaRegisterStubPlugin = {
  name: 'vitest-pwa-register-stub',
  resolveId(id: string) {
    if (id === VIRTUAL_PWA_ID) {
      return RESOLVED_VIRTUAL_PWA_ID;
    }
    return undefined;
  },
  load(id: string) {
    if (id === RESOLVED_VIRTUAL_PWA_ID) {
      return [
        'export function useRegisterSW() {',
        '  return {',
        '    needRefresh: [false, () => {}],',
        '    offlineReady: [false, () => {}],',
        '    updateServiceWorker: async () => {},',
        '  };',
        '}',
      ].join('\n');
    }
    return undefined;
  },
};

export default defineConfig({
  plugins: [react(), pwaRegisterStubPlugin],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['tests/setup.ts'],
    include: ['tests/{unit,contract,component}/**/*.test.{ts,tsx}'],
    css: false,
  },
});
