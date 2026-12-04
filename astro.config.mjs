// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://Tolgrim-arch.github.io',
  base: '/pagina-api',
  vite: {
    plugins: [tailwindcss()],
  },
});
