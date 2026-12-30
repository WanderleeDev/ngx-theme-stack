import { inject, Injectable } from '@angular/core';
import { CoreThemeService } from '../core/core-theme.service';

/**
 * Convenience service for toggling between `'dark'` and `'light'`.
 *
 * Use this when you only need a simple on/off switch and do not
 * need to manage `'system'` or cycle through themes.
 */
@Injectable({ providedIn: 'root' })
export class ThemeToggleService {
  readonly #core = inject(CoreThemeService);

  /** Resolved theme currently applied to the DOM. Always concrete — never `'system'`. */
  readonly resolvedTheme = this.#core.resolvedTheme;

  /** Color-scheme hint for the active theme, or `'auto'` when none. */
  readonly resolvedScheme = this.#core.resolvedScheme;

  /** The theme explicitly selected by the user. May be `'system'`. */
  readonly selectedTheme = this.#core.selectedTheme;

  /** Whether the currently applied theme is `'dark'`. */
  readonly isDark = this.#core.isDark;

  /** Whether the currently applied theme is `'light'`. */
  readonly isLight = this.#core.isLight;

  /** Whether the user has explicitly selected `'system'` preference. */
  readonly isSystem = this.#core.isSystem;

  /**
   * Whether the service has completed client-side initialization and
   * resolved the real persisted theme. Use to prevent hydration flashes.
   */
  readonly isHydrated = this.#core.isHydrated;

  /**
   * Toggles between `'dark'` and `'light'`.
   *
   * If the selected theme is explicitly `'dark'`, switches to `'light'`.
   * Otherwise (including `'system'` and custom themes), switches to `'dark'`.
   * Emits a console warning when the active theme is custom.
   */
  toggle(): void {
    const resolved = this.#core.resolvedTheme();
    if (resolved !== 'light' && resolved !== 'dark') {
      console.warn(
        `[ngx-theme-stack] ThemeToggleService only toggles between 'light' and 'dark'; ` +
          `switching from custom theme "${resolved}" to 'dark'.`,
      );
    }
    const next = resolved === 'dark' ? 'light' : 'dark';
    this.#core.setTheme(next);
  }
}
