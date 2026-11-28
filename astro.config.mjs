import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://contreburgerapp.netlify.app', // cambialo si comprás un dominio propio
  integrations: [react()],
  // Puerto propio en tu compu (el 4321 lo usa POS 2.0 y el 4322 reino-web)
  server: { port: 4500 },
  vite: { plugins: [tailwindcss()] },
});
