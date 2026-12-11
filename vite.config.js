import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const r = (p) => resolve(import.meta.dirname, p);

// The live site is index.html. /concepts/ holds design directions for review (noindex).
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: r('index.html'),
        concepts: r('concepts/index.html'),
        a: r('concepts/a/index.html'),
        b: r('concepts/b/index.html'),
        c: r('concepts/c/index.html'),
      },
    },
  },
});
