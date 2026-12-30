import { InjectionToken, Provider } from '@angular/core';
import { NgxThemeStackError } from '../errors';
import {
  DEFAULT_THEMES,
  DefaultNgTheme,
  implicitScheme,
  isValidThemeName,
  NgColorScheme,
  NgConfig,
  NgTheme,
  NgThemeOption,
  NgThemeStackOptions,
  THEME_NAME_PATTERN,
} from '../types';

function getThemeScheme(entry: NgTheme<string> | NgThemeOption): NgColorScheme {
  return typeof entry === 'string' ? implicitScheme(entry) : (entry.scheme ?? 'auto');
}

/**
 * ⚠ SHARED CONFIGURATION VALUES
 *
 * The schematic copies of these defaults are generated from DEFAULT_NG_CONFIG
 * by scripts/generate-schematic-constants.mjs → schematics/ng-add/generated-config.ts.
 * Schematics compile to CommonJS and cannot import this ESM file, so the build
 * copies the values; src/schematics/generated-config.spec.ts asserts they match.
 */

export const DEFAULT_NG_CONFIG: NgConfig = {
  defaultTheme: 'system',
  storageKey: 'ngx-theme-stack',
  mode: 'class',
  strategy: 'critters',
  themes: [...DEFAULT_THEMES],
};

// The token uses NgConfig<string> because Angular DI resolves types at runtime
// and cannot carry generic parameters. Type-safety is enforced at the
// provideThemeStack() call site instead.
export const NGX_THEME_STACK_CONFIG = new InjectionToken<NgConfig<string>>(
  'NGX_THEME_STACK_CONFIG',
  {
    factory: () => DEFAULT_NG_CONFIG,
  },
);

/**
 * Provides Theme Stack configuration to Angular's DI system.
 *
 * The `themes` option accepts **additional** theme identifiers beyond the
 * built-in defaults. They are merged with `'light'`, `'dark'`, and `'system'`
 * so that the merged {@link NgConfig.themes} array always includes all of
 * them — your custom values are appended after the built-ins.
 *
 * **Defaults:**
 * - `themes`: `['light', 'dark', 'system']`
 * - `defaultTheme`: `'system'`
 * - `storageKey`: `'ngx-theme-stack'`
 * - `mode`: `'class'`
 * - `strategy`: `'critters'`

 *
 * The type parameter `T` is **inferred automatically** from the `themes` array
 * when passed as a `const` — no need to specify it manually.
 *
 * @typeParam T - Custom theme string literals, inferred from the `themes` option.
 *
 * @param config - Optional partial configuration. Omitted fields fall back to
 *   {@link DEFAULT_NG_CONFIG}.
 *
 * @throws {@link NgxThemeStackError}
 *   - If any entry in `themes` is an empty or whitespace-only string.
 *   - If `defaultTheme` is not present in the resolved (merged) themes array.
 *   - If `storageKey` is an empty or whitespace-only string.
 *
 * @example
 * // Default — uses built-in themes and sensible defaults
 * provideThemeStack()
 *
 * @example
 * // Critters strategy — inlines all theme CSS in <head> (works for CSR, SSR, and SSG)
 * provideThemeStack({
 *   strategy: 'critters',
 *   mode: 'class',
 * })
 *
 * @example
 * // Closed union: TypeScript infers 'sepia' | 'ocean' from the array
 * provideThemeStack({
 *   themes: ['sepia', 'ocean'] as const,
 *   defaultTheme: 'sepia',   // ✅ in resolved themes
 *   // defaultTheme: 'nope', // ❌ throws NgxThemeStackError at runtime
 * })
 *
 * @example
 * // Custom storage key and mode
 * provideThemeStack({
 *   storageKey: 'my-app-theme',
 *   mode: 'attribute',
 * })
 */
export function provideThemeStack<const T extends string = DefaultNgTheme>(
  config: NgThemeStackOptions<T> = {},
): Provider {
  // Validate user-supplied themes. A name has to be a usable CSS class
  // identifier: it is emitted as `.name` in class mode, written into
  // `classList`, and checked by the anti-flash guard in index.html. Catching it
  // here turns what used to be a silent first-paint flash, or a theme that
  // never matched its styles, into a build error.
  if (config.themes) {
    for (const entry of config.themes) {
      const name = typeof entry === 'string' ? entry : entry.name;
      if (name.trim() === '') {
        throw new NgxThemeStackError('Theme cannot be empty or whitespace.');
      }
      if (!isValidThemeName(name)) {
        throw new NgxThemeStackError(
          `Invalid theme name: "${name}". A theme name must match ${THEME_NAME_PATTERN}. ` +
            'It becomes a CSS class, so it cannot start with a digit, contain ' +
            'whitespace, or contain a CSS metacharacter such as ".", "#" or ">".',
        );
      }
    }
  }

  // Merge built-in and user themes by name (first wins), preserving the input
  // shape so custom themes keep their scheme hints until the runtime normalizes.
  const mergedThemes = new Map<string, NgTheme | NgThemeOption | NgTheme<T>>();
  for (const entry of [...DEFAULT_NG_CONFIG.themes, ...(config.themes ?? [])]) {
    const name = typeof entry === 'string' ? entry.trim() : entry.name.trim();
    if (mergedThemes.has(name)) {
      const existing = mergedThemes.get(name)!;
      if (getThemeScheme(existing) !== getThemeScheme(entry)) {
        console.warn(
          `[ngx-theme-stack] Theme "${name}" is declared more than once with different ` +
            'schemes; keeping the first declaration.',
        );
      }
      continue;
    }
    mergedThemes.set(name, entry);
  }
  const themes = [...mergedThemes.values()];
  const mergedNames = [...mergedThemes.keys()];

  if (config.defaultTheme && !mergedThemes.has(config.defaultTheme)) {
    throw new NgxThemeStackError(
      `"defaultTheme" must be one of the resolved themes: [${mergedNames.join(', ')}].`,
    );
  }

  if (config.storageKey !== undefined && config.storageKey.trim() === '') {
    throw new NgxThemeStackError('"storageKey" cannot be empty or whitespace.');
  }

  return {
    provide: NGX_THEME_STACK_CONFIG,
    useValue: {
      defaultTheme: config.defaultTheme ?? DEFAULT_NG_CONFIG.defaultTheme,
      storageKey: config.storageKey ?? DEFAULT_NG_CONFIG.storageKey,
      mode: config.mode ?? DEFAULT_NG_CONFIG.mode,
      strategy: config.strategy ?? DEFAULT_NG_CONFIG.strategy,
      themes,
    } satisfies NgConfig<string>,
  };
}
