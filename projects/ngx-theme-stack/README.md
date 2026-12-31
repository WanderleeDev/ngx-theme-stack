<div align="center">

# 🎨 ngx-theme-stack

[![npm version](https://img.shields.io/npm/v/ngx-theme-stack.svg?style=flat-square)](https://www.npmjs.com/package/ngx-theme-stack) [![license](https://img.shields.io/npm/l/ngx-theme-stack.svg?style=flat-square)](https://github.com/WanderleeDev/ngx-theme-stack/blob/main/LICENSE) [![angular](https://img.shields.io/badge/angular-v20+-dd0031.svg?style=flat-square&logo=angular)](https://angular.dev/) [![signals](https://img.shields.io/badge/signals-powered-a78bfa.svg?style=flat-square)](https://angular.dev/guide/signals) [![SSR](https://img.shields.io/badge/SSR-ready-4ade80.svg?style=flat-square)](https://angular.dev/guide/ssr) [![AI Skill](https://img.shields.io/badge/AI%20Skill-ready-6366f1.svg?style=flat-square)](https://ngx-theme-stack-docs.wanderlee.site/guides/agent-integration/) [![runtime size](https://img.shields.io/badge/runtime-~2.7%20kB%20min%2Bgzip-2ea44f?style=flat-square)](https://ngx-theme-stack-docs.wanderlee.site/guides/performance/)

**Zero-flicker, SSR-safe multi-theme manager for Angular 20+ — configured with one `ng add`.**

`ngx-theme-stack` is a headless, signal-driven theme manager for modern Angular applications. It applies your theme and native `color-scheme` hints before first paint, validates `localStorage`, and works with Angular CLI, Nx, and Bun.

[📚 Documentation](https://ngx-theme-stack-docs.wanderlee.site/) · [⭐ Star on GitHub](https://github.com/WanderleeDev/ngx-theme-stack)

![ngx-theme-stack banner](https://raw.githubusercontent.com/WanderleeDev/ngx-theme-stack/refs/heads/main/projects/docs/public/banner.png)

</div>

---

## 💡 Why ngx-theme-stack?

A basic theme toggle takes a few lines, until SSR hydration, custom themes, and native browser widgets enter production:

| Production concern | DIY `ThemeService` | `ngx-theme-stack` |
| :--- | :--- | :--- |
| **SSR initial white flash** | Manual `<script>` to maintain in `index.html` | `ng add` injects it; `sync` keeps it up to date |
| **Native scrollbars and inputs** | Stay at browser defaults | Per-theme `color-scheme` applied before first paint |
| **Corrupted `localStorage`** | `classList.add()` can throw or break styles | Strict validation in the anti-flash script and runtime |
| **Multiple custom themes** | Manual state, rotation, and union types | Ready-to-use toggle, cycle, and select services |
| **Hydration layout shift (CLS)** | Manual platform checks | `isHydrated()` signal for deterministic skeletons |

**100% headless:** no components, styles, CSS framework, or DOM wrappers are imposed — style your controls with Tailwind CSS v4, Angular Material, or plain CSS.

> **Lightweight by design**
>
> The npm package also ships the `ng-add`/`sync` schematics and AI skill templates, so its download and unpacked size look larger than the runtime. None of that tooling reaches your app: the library is fully tree-shakeable, has **zero third-party runtime dependencies** (only `tslib`), and adds about **2.7 kB min+gzip** to a production Angular bundle (measured with Angular externalized).

---

## 🚀 Features

- **⚡ Single Command Setup:** Fully configured via standard `ng add ngx-theme-stack`.
- **🌓 OS Preference Auto-Detection:** Automatically synchronizes with system dark/light modes.
- **🧱 Angular Signals:** Built natively with reactive signals for maximum performance.
- **🌍 SSR & Hydration Ready:** Guaranteed zero flicker or layout shift on startup.
- **🔄 Extensible & Custom Themes:** Seamlessly add sepia, sunset, or custom color palettes.
- **🎛️ Per-Theme Color Scheme Hints:** Declare the `color-scheme` for each custom theme so native browser widgets (scrollbars, inputs) match the active theme.
- **🤖 AI Code Assistants Integration:** Work with AI coding assistants using the generated `SKILL.md` standard.

---

## 📦 Installation

### Angular CLI

```bash
ng add ngx-theme-stack
```

### Nx monorepo

```bash
nx add ngx-theme-stack
nx g ngx-theme-stack:ng-add --project <app-name>
```

### Bun

```bash
bun add ngx-theme-stack
ng generate ngx-theme-stack:ng-add
```

---

## 🛠️ Quick Start

### 1. Register the provider

`ng add` configures this for you. Manual setup in `app.config.ts`:

```typescript
import { ApplicationConfig } from '@angular/core';
import { provideThemeStack } from 'ngx-theme-stack';

export const appConfig: ApplicationConfig = {
  providers: [provideThemeStack()],
};
```

Built-in `system`, `light`, and `dark` themes are included by default, using `'system'` as the initial preference. See [Configuration](https://ngx-theme-stack-docs.wanderlee.site/guides/configuration/) for all options.

### 2. Inject the service that matches your UI

| Use case | Service | Key API |
| :--- | :--- | :--- |
| **Binary switch** (Light / Dark) | `ThemeToggleService` | `toggle()`, `isDark()`, `isHydrated()` |
| **Sequential rotation** (3+ themes) | `ThemeCycleService` | `cycle()`, `selectedTheme()`, `availableThemes` |
| **Direct selection** (dropdown, radios) | `ThemeSelectService` | `select(theme)`, `selectedTheme()`, `availableThemes` |

All services also expose `resolvedTheme()`, `resolvedScheme()`, `isLight()`, `isSystem()`, and `isHydrated()`.

```typescript
import { Component, inject } from '@angular/core';
import { ThemeToggleService } from 'ngx-theme-stack';

@Component({
  selector: 'app-theme-toggle',
  template: `
    @if (theme.isHydrated()) {
      <button type="button" (click)="theme.toggle()">
        {{ theme.isDark() ? '☀️ Light' : '🌙 Dark' }}
      </button>
    } @else {
      <span class="theme-toggle-skeleton" aria-hidden="true"></span>
    }
  `,
})
export class ThemeToggleComponent {
  protected readonly theme = inject(ThemeToggleService);
}
```

> **Tip:** Keep theme controls in leaf switcher components instead of injecting them into your root `AppComponent`. This keeps your app shell from re-evaluating on every theme change.

---

## 🎛️ Custom Themes & Tailwind CSS v4

Built-in `system`, `light`, and `dark` are always available. Add custom themes using the string or object form (both are first-class and can be mixed):

```typescript
import { provideThemeStack } from 'ngx-theme-stack';

provideThemeStack({
  themes: [
    'forest',
    { name: 'sepia', scheme: 'light' },
    { name: 'midnight', scheme: 'dark' },
  ],
  defaultTheme: 'system',
});
```

`scheme` accepts `'light' | 'dark' | 'auto'` (default: `'auto'`) and only affects native browser widgets such as scrollbars and form controls. Theme names must be valid CSS identifiers; invalid names throw `NgxThemeStackError`.

With **Tailwind CSS v4**, the recommended approach is to map your theme variables to semantic tokens so utility classes follow every theme automatically:

```css
/* src/themes.css */
:root,
.light {
  --bg-color: #ffffff;
  --text-color: #1a1a1a;
}

.dark {
  --bg-color: #0f172a;
  --text-color: #f8fafc;
}

/* src/styles.css */
@import "tailwindcss";

@theme {
  --color-main-bg: var(--bg-color);
  --color-main-text: var(--text-color);
}
```

Then use `bg-main-bg text-main-text` in your templates — no `dark:` prefix needed. Use `[data-theme='dark']` instead of `.dark` if you configured `mode: 'attribute'`.

If you specifically want Tailwind's `dark:` variant tied to the active class, you can opt in with `@custom-variant dark (&:where(.dark, .dark *));` (or the `data-theme` selector in attribute mode). In that case `dark:` only targets the built-in dark theme; semantic tokens remain the better choice for multi-theme palettes.

Whenever you add, remove, or rename themes, run the `sync` schematic to regenerate the anti-flash script (`ng add` also wires it into `prebuild`/`prestart`):

```bash
ng generate ngx-theme-stack:sync
```

---

## 🌍 SSR & Hydration

- Use `critters` (default) for SSR/SSG; use `blocking` when you prefer HTTP-cacheable theme stylesheets.
- Inject theme services in leaf switcher components to avoid re-rendering your whole shell.
- Render a fixed-size skeleton behind `isHydrated()` to avoid layout shift while Angular hydrates — as shown in the Quick Start example above.

---

## 🔁 Migrating from v3

The documented flow (`provideThemeStack()` plus `ThemeToggleService`, `ThemeCycleService`, or `ThemeSelectService`) is unchanged. Only direct uses of internal APIs need updates:

- `NgConfig`, `NGX_THEME_STACK_CONFIG`, and `DEFAULT_NG_CONFIG` are internal and no longer exported from the package root; configure through `provideThemeStack()` and `NgThemeStackOptions`.
- `themeNames` was removed from `CoreThemeService`, `ThemeCycleService`, and `ThemeSelectService`; use `availableThemes` (and `CoreThemeService.resolvedThemes` when you need scheme metadata).
- `resolvedThemes` is no longer part of the configuration/token; read it from `CoreThemeService`.
- `NgThemeOption` and `NgThemeInput` are now generic, `NgConfig` fields are readonly, and `CoreThemeService` exposes the new `resolvedScheme` signal.
- `ThemeCycleService.preceding` now returns the last theme when the current theme is not in the cycle.

---

## 📚 Documentation

- **[Getting Started](https://ngx-theme-stack-docs.wanderlee.site/guides/getting-started/)** — installation details and configuration modes.
- **[Styling & Custom Themes](https://ngx-theme-stack-docs.wanderlee.site/guides/styling/)** — CSS variables and custom palettes.
- **[Tailwind CSS v4](https://ngx-theme-stack-docs.wanderlee.site/guides/tailwind/)** — native Tailwind integration.
- **[Performance & Anti-Flash](https://ngx-theme-stack-docs.wanderlee.site/guides/performance/)** — how zero-flash works and choosing a strategy.
- **[AI Agent Integration](https://ngx-theme-stack-docs.wanderlee.site/guides/agent-integration/)** — generated `SKILL.md` for coding assistants.
- **[API Reference](https://ngx-theme-stack-docs.wanderlee.site/reference/api/)** — services, signals, methods, and errors.

---

## 🤝 Support

If `ngx-theme-stack` saves you time, consider giving the repository a **star on GitHub** — it helps other Angular developers discover the project.

- [Star the repo](https://github.com/WanderleeDev/ngx-theme-stack)
- [Report a bug or request a feature](https://github.com/WanderleeDev/ngx-theme-stack/issues)
- [Explore the docs](https://ngx-theme-stack-docs.wanderlee.site/)

## 📄 License

MIT © [WanderleeDev](https://github.com/WanderleeDev)
