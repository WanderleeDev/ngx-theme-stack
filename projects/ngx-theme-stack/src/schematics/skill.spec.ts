import { HostTree } from '@angular-devkit/schematics';
import { generateSkill } from '../../schematics/skill/index';

const SKILL_ROOT = '.agents/skills/ngx-theme-stack';

function makeContext() {
  const info = vi.fn();
  return {
    info,
    context: { logger: { info } } as unknown as Parameters<typeof generateSkill>[1],
  };
}

describe('generateSkill', () => {
  it('creates the complete skill tree', () => {
    const tree = new HostTree();
    const { context, info } = makeContext();

    generateSkill(tree, context);

    const expectedFiles = [
      `${SKILL_ROOT}/SKILL.md`,
      `${SKILL_ROOT}/references/api-reference.md`,
      `${SKILL_ROOT}/references/styling.md`,
      `${SKILL_ROOT}/references/ssr-hydration.md`,
      `${SKILL_ROOT}/assets/theme-toggle.ts`,
      `${SKILL_ROOT}/assets/theme-cycle.ts`,
      `${SKILL_ROOT}/assets/theme-select.ts`,
    ];

    for (const file of expectedFiles) {
      expect(tree.exists(file)).toBe(true);
    }
    expect(info).toHaveBeenCalledTimes(expectedFiles.length);
  });

  it('documents the v4 API and does not reference removed internals', () => {
    const tree = new HostTree();
    const { context } = makeContext();

    generateSkill(tree, context);

    const skill = tree.read(`${SKILL_ROOT}/SKILL.md`)!.toString();
    const api = tree.read(`${SKILL_ROOT}/references/api-reference.md`)!.toString();

    expect(skill).toContain("version: '1.4.0'");
    expect(skill).toContain('NgThemeStackOptions');
    expect(skill).not.toContain('themeNames');
    expect(skill).not.toContain('NgConfig');

    expect(api).toContain('NgThemeStackOptions<T>');
    expect(api).toContain('NgThemeOption<T>');
    expect(api).toContain('ResolvedTheme');
    expect(api).toContain('readonly NgTheme[]');
    expect(api).toContain('resolvedScheme()');
    expect(api).not.toContain('themeNames');
    expect(api).not.toContain('NgConfig');
    expect(api).not.toContain('Legacy');
  });

  it('updates existing files on regeneration', () => {
    const tree = new HostTree();
    const { context } = makeContext();
    tree.create(`${SKILL_ROOT}/SKILL.md`, 'stale content');

    generateSkill(tree, context);

    expect(tree.read(`${SKILL_ROOT}/SKILL.md`)!.toString()).toContain('# ngx-theme-stack');
  });
});
