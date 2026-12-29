import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { motionStudioApiPlugin } from './server/apiPlugin';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  plugins: [react(), motionStudioApiPlugin(rootDir)],
  server: {
    port: 5188,
    strictPort: true,
    watch: {
      ignored: ['**/exports/**', '**/.render-public/**', '**/.motion-studio-state.json'],
    },
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'remotion', '@remotion/player', '@remotion/media', 'zustand'],
  },
});
