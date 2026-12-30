# ngx-theme-stack Docs

Official documentation site for **ngx-theme-stack**, built with **Astro 7 + Starlight** (theme-next) and Tailwind CSS v4.

Live site: https://ngx-theme-stack-docs.wanderlee.site/

## Development

Run commands from the monorepo root:

```bash
pnpm install
pnpm docs:dev       # local dev server
pnpm docs:build     # production build -> projects/docs/dist
pnpm docs:preview   # preview production build
```

## Structure

```text
projects/docs/
├── public/                     # static assets (banner, favicon)
├── src/
│   ├── assets/                 # logo and content images
│   ├── components/             # Starlight overrides (banner, social icons)
│   ├── content/docs/           # English content (Starlight docs collection)
│   │   └── es/                 # Spanish translations
│   └── styles/global.css       # custom theme styles
├── astro.config.mjs
└── package.json
```

Content lives in `src/content/docs/` and translations in `src/content/docs/es/`.
