import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { portalContentPlugin } from './src/content/vite-plugin';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/learnanything/' : '/',
  plugins: [react(), tailwindcss(), portalContentPlugin()],
  build: {
    assetsDir: 'portal-assets',
  },
}));
