import path from 'node:path';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      // It throws outside a server build; tests may import server modules.
      'server-only': path.resolve(import.meta.dirname, 'src/testing/empty.ts'),
    },
  },
  test: { environment: 'happy-dom', setupFiles: ['./src/testing/setup.ts'] },
});
