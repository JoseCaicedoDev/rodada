import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import site from './site.config.js';
import rodadaHtml, { rodadaPrecargaFuente } from './plugins/rodada-html.js';

export default defineConfig({
  base: site.base,
  plugins: [rodadaHtml(), tailwindcss(), rodadaPrecargaFuente()],
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});
