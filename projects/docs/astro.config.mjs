import starlight from '@astrojs/starlight';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import starlightThemeNext from 'starlight-theme-next';

// https://astro.build/config
export default defineConfig({
  site: 'https://ngx-theme-stack-docs.wanderlee.site',
  integrations: [
      starlight({
          title: 'Ngx-theme-stack',
          components: {
            Banner: './src/components/GlobalBanner.astro',
            SocialIcons: './src/components/SocialIcons.astro',
          },
          customCss: ['./src/styles/global.css'],
          head: [
            { tag: 'meta', attrs: { property: 'og:image', content: 'https://ngx-theme-stack-docs.wanderlee.site/banner.png' } },
            { tag: 'meta', attrs: { property: 'og:image:type', content: 'image/png' } },
            { tag: 'meta', attrs: { property: 'og:image:width', content: '1344' } },
            { tag: 'meta', attrs: { property: 'og:image:height', content: '756' } },
            { tag: 'meta', attrs: { property: 'og:image:alt', content: 'ngx-theme-stack — Premium theme management for Angular' } },
            { tag: 'meta', attrs: { name: 'twitter:image', content: 'https://ngx-theme-stack-docs.wanderlee.site/banner.png' } },
            { tag: 'meta', attrs: { name: 'twitter:image:alt', content: 'ngx-theme-stack — Premium theme management for Angular' } },
          ],
          defaultLocale: 'root',
          locales: {
              root: { label: 'English', lang: 'en' },
              es: {
                  label: 'Español',
                  lang: 'es',
              },
          },
          logo: {
            src: './src/assets/logo.webp',
          },
          social: [
            { icon: 'github', label: 'GitHub', href: 'https://github.com/WanderleeDev/ngx-theme-stack' }
          ],
          sidebar: [
              {
                  label: 'Introduction',
                  translations: { es: 'Introducción' },
                  items: [
                      { label: 'Quick Start', translations: { es: 'Inicio Rápido' }, slug: 'guides/quick-start' },
                      { label: 'Getting Started', translations: { es: 'Primeros Pasos' }, slug: 'guides/getting-started' },
                      { label: 'Configuration', translations: { es: 'Configuración' }, slug: 'guides/configuration' },
                  ],
              },
              {
                  label: 'Guides',
                  translations: { es: 'Guías' },
                  items: [
                      { label: 'Styling', translations: { es: 'Estilos' }, slug: 'guides/styling' },
                      { label: 'Tailwind CSS v4', slug: 'guides/tailwind' },
                      { label: 'Performance', translations: { es: 'Rendimiento' }, slug: 'guides/performance' },
                      { label: 'Testing', translations: { es: 'Pruebas' }, slug: 'guides/testing' },
                      { label: 'AI Agent Integration', translations: { es: 'Integración con Agentes de IA' }, slug: 'guides/agent-integration' },
                  ],
              },
              {
                  label: 'Utilities',
                  translations: { es: 'Utilidades' },
                  items: [
                      { label: 'Toggle', slug: 'guides/utilities/toggle' },
                      { label: 'Select', translations: { es: 'Selección' }, slug: 'guides/utilities/select' },
                      { label: 'Cycle', translations: { es: 'Ciclo' }, slug: 'guides/utilities/cycle' },
                      { label: 'Custom', translations: { es: 'Personalizado' }, slug: 'guides/utilities/custom' },
                  ],
              },
              {
                  label: 'Reference',
                  translations: { es: 'Referencia' },
                  items: [
                      { label: 'API Reference', translations: { es: 'Referencia API' }, slug: 'reference/api' },
                      { label: 'Common Errors', translations: { es: 'Errores Comunes' }, slug: 'reference/errors' },
                  ],
              },
          ],
          plugins: [starlightThemeNext()],
      }),
	],

  vite: {
    plugins: [tailwindcss()],
  },
});