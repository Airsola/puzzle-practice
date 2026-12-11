import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  define: {
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    __BUILD_REVISION__: JSON.stringify(process.env.GITHUB_SHA?.slice(0, 7) ?? ''),
  },
});
