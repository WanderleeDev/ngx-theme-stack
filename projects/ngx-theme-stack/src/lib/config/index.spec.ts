import { TestBed } from '@angular/core/testing';
import { provideThemeStack, NGX_THEME_STACK_CONFIG, DEFAULT_NG_CONFIG } from './index';
import { NgxThemeStackError } from '../errors';
import { NgTheme } from '../types';

describe('provideThemeStack', () => {
  it('should provide default configuration when no config is passed', () => {
    TestBed.configureTestingModule({
      providers: [provideThemeStack()],
    });

    const config = TestBed.inject(NGX_THEME_STACK_CONFIG);
    expect(config.themes).toEqual(DEFAULT_NG_CONFIG.themes);
    expect('resolvedThemes' in config).toBe(false);
  });

  it('should merge custom themes with default themes', () => {
    TestBed.configureTestingModule({
      providers: [
        provideThemeStack({
          themes: ['sepia', 'ocean'] as const,
        }),
      ],
    });

    const config = TestBed.inject(NGX_THEME_STACK_CONFIG);
    // Default themes: ['system', 'light', 'dark']
    // Merged: default themes + custom themes (avoiding duplicates)
    expect(config.themes).toEqual(['system', 'light', 'dark', 'sepia', 'ocean']);
  });

  it('should preserve object-form themes in the merged themes list', () => {
    TestBed.configureTestingModule({
      providers: [
        provideThemeStack({
          themes: [
            { name: 'sepia', scheme: 'light' },
            { name: 'ocean', scheme: 'dark' },
          ],
        }),
      ],
    });

    const config = TestBed.inject(NGX_THEME_STACK_CONFIG);
    expect(config.themes).toEqual([
      'system',
      'light',
      'dark',
      { name: 'sepia', scheme: 'light' },
      { name: 'ocean', scheme: 'dark' },
    ]);
    expect('resolvedThemes' in config).toBe(false);
  });

  it('should infer custom names from object-form themes', () => {
    TestBed.configureTestingModule({
      providers: [
        provideThemeStack({
          themes: [{ name: 'forest' }],
          defaultTheme: 'forest',
        }),
      ],
    });

    const config = TestBed.inject(NGX_THEME_STACK_CONFIG);
    expect(config.defaultTheme).toBe('forest');
    expect(config.themes).toEqual(['system', 'light', 'dark', { name: 'forest' }]);
  });

  it('should mix string and object-form themes', () => {
    TestBed.configureTestingModule({
      providers: [
        provideThemeStack({
          themes: ['forest', { name: 'sand', scheme: 'light' }],
        }),
      ],
    });

    const config = TestBed.inject(NGX_THEME_STACK_CONFIG);
    expect(config.themes).toEqual([
      'system',
      'light',
      'dark',
      'forest',
      { name: 'sand', scheme: 'light' },
    ]);
  });

  it('should throw an error if a theme name is empty or whitespace', () => {
    expect(() =>
      provideThemeStack({
        themes: [''] as NgTheme[],
      })
    ).toThrow(NgxThemeStackError);

    expect(() =>
      provideThemeStack({
        themes: ['   '] as NgTheme[],
      })
    ).toThrow('Theme cannot be empty or whitespace.');
  });

  it('should throw an error if an object-form theme name is empty', () => {
    expect(() =>
      provideThemeStack({
        themes: [{ name: '  ' }],
      })
    ).toThrow('Theme cannot be empty or whitespace.');
  });

  it('should throw an error if a theme name is not a usable CSS class', () => {
    for (const name of ['2lucky', 'lucky theme', 'lucky.theme', 'lucky#theme', 'sueño']) {
      expect(() => provideThemeStack({ themes: [name] })).toThrow(NgxThemeStackError);
      expect(() => provideThemeStack({ themes: [name] })).toThrow(
        /Invalid theme name.*must match/s,
      );
    }
  });

  it('should accept names that are valid CSS classes', () => {
    for (const name of ['lucky', 'lucky-theme', 'lucky_theme', 'lucky2', '_lucky', '-lucky']) {
      expect(() => provideThemeStack({ themes: [name] })).not.toThrow();
    }
  });

  it('should throw for an invalid name in object form too', () => {
    expect(() => provideThemeStack({ themes: [{ name: '2lucky', scheme: 'dark' }] })).toThrow(
      NgxThemeStackError,
    );
  });

  it('should throw an error if defaultTheme is not in the resolved themes list', () => {
    expect(() =>
      provideThemeStack({
        themes: ['sepia'] as const,
        defaultTheme: 'invalid-theme' as NgTheme,
      })
    ).toThrow(NgxThemeStackError);

    expect(() =>
      provideThemeStack({
        themes: ['sepia'] as const,
        defaultTheme: 'invalid-theme' as NgTheme,
      })
    ).toThrow('"defaultTheme" must be one of the resolved themes: [system, light, dark, sepia].');
  });

  it('should throw an error if storageKey is empty or whitespace', () => {
    expect(() =>
      provideThemeStack({
        storageKey: '',
      })
    ).toThrow(NgxThemeStackError);

    expect(() =>
      provideThemeStack({
        storageKey: '   ',
      })
    ).toThrow('"storageKey" cannot be empty or whitespace.');
  });

  it('should allow valid custom configurations', () => {
    const customKey = 'my-custom-key';
    TestBed.configureTestingModule({
      providers: [
        provideThemeStack({
          storageKey: customKey,
          defaultTheme: 'dark',
          mode: 'attribute',
        }),
      ],
    });

    const config = TestBed.inject(NGX_THEME_STACK_CONFIG);
    expect(config.storageKey).toBe(customKey);
    expect(config.defaultTheme).toBe('dark');
    expect(config.mode).toBe('attribute');
  });

  it('should warn on conflicting duplicate theme schemes and keep the first declaration', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(vi.fn());
    TestBed.configureTestingModule({
      providers: [
        provideThemeStack({
          themes: [
            'sepia',
            { name: 'sepia', scheme: 'light' },
            { name: 'light', scheme: 'dark' },
          ],
        }),
      ],
    });

    const config = TestBed.inject(NGX_THEME_STACK_CONFIG);
    expect(config.themes).toEqual(['system', 'light', 'dark', 'sepia']);
    expect(warnSpy).toHaveBeenCalledTimes(2);
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('Theme "sepia"'));
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('Theme "light"'));
    warnSpy.mockRestore();
  });

  it('should not warn for duplicate themes with the same effective scheme', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(vi.fn());
    TestBed.configureTestingModule({
      providers: [provideThemeStack({ themes: ['sepia', { name: 'sepia' }] })],
    });

    expect(warnSpy).not.toHaveBeenCalled();
    warnSpy.mockRestore();
  });
});
