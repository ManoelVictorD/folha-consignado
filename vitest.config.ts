import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    testTimeout: 60_000,
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}', 'tests/**/*.test.ts'],
    coverage: {
      // Ratchet medido 17/12/2026 com a UI no escopo (src/App.tsx + src/lib/**):
      // 92,80 / 82,31 / 98,79 / 96,52 (menor medição). Piso abaixo do medido.
      thresholds: { statements: 92, branches: 82, functions: 98, lines: 96 },
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: ['src/lib/**', 'src/App.tsx'],
    },
  },
});
