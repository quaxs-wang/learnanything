import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { portalContentPlugin } from './src/content/vite-plugin';

export default defineConfig({
  plugins: [react(), portalContentPlugin()],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
  },
});
