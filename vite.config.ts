import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (normalized.includes('/node_modules/')) {
            if (
              normalized.includes('/react/') ||
              normalized.includes('/react-dom/') ||
              normalized.includes('/scheduler/') ||
              normalized.includes('/zustand/')
            ) {
              return 'vendor-react';
            }
            if (normalized.includes('/motion/') || normalized.includes('/framer-motion/')) {
              return 'vendor-motion';
            }
            if (normalized.includes('/lucide-react/')) {
              return 'vendor-icons';
            }
            return undefined;
          }
          if (normalized.includes('/src/modules/component-libraries/components/renderers/')) {
            return 'studio-library-renderers';
          }
          if (normalized.includes('/src/modules/component-libraries/')) {
            return 'studio-library-specs';
          }
          if (
            normalized.includes('/src/modules/architecture-engine/') ||
            normalized.includes('/src/modules/prompt-compiler/') ||
            normalized.includes('/src/modules/hci-evaluator/') ||
            normalized.includes('/src/modules/validation-engine/') ||
            normalized.includes('/src/modules/context-resolver/') ||
            normalized.includes('/src/modules/dependency-manager/')
          ) {
            return 'studio-engine';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: false,
  },
});
