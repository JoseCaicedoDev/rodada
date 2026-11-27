import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import site from './site.config.js';
import rodadaHtml from './plugins/rodada-html.js';

export default defineConfig({
  base: site.base,
  plugins: [rodadaHtml(), tailwindcss()],
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});
