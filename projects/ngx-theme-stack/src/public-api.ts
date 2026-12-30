/*
 * Public API Surface of ngx-theme-stack
 */

export * from './lib/core/core-theme.service';
export { provideThemeStack } from './lib/config';
export * from './lib/services/theme-cycle.service';
export * from './lib/services/theme-select.service';
export * from './lib/services/theme-toggle.service';
export * from './lib/errors';
export {
  DEFAULT_THEMES,
  NG_COLOR_SCHEMES,
  THEME_NAME_SOURCE,
  THEME_NAME_PATTERN,
  isNgColorScheme,
  isValidThemeName,
  normalizeThemeInputs,
  implicitScheme,
} from './lib/types';
export type {
  DefaultNgTheme,
  NgTheme,
  NgSystemTheme,
  NgColorScheme,
  NgThemeOption,
  NgThemeInput,
  ResolvedTheme,
  NgMode,
  NgStrategy,
  NgThemeStackOptions,
} from './lib/types';
