import { buildCrittersTrick } from '../../schematics/utils/critters-trick';

describe('buildCrittersTrick', () => {
  it('renders class selectors in class mode and skips system', () => {
    const block = buildCrittersTrick(['light', 'dark', 'system', 'sepia'], 'class');
    expect(block).toContain('<!-- ngx-theme-stack critters-trick -->');
    expect(block).toContain('<div class="light"></div>');
    expect(block).toContain('<div class="sepia"></div>');
    expect(block).not.toContain('system');
    expect(block).not.toContain('data-theme=');
  });

  it('renders data-theme attributes in attribute mode', () => {
    const block = buildCrittersTrick(['light', 'dark', 'system'], 'attribute');
    expect(block).toContain('<div data-theme="light"></div>');
    expect(block).toContain('<div data-theme="dark"></div>');
    expect(block).not.toContain('class="');
  });

  it('renders both class and attribute in both mode', () => {
    const block = buildCrittersTrick(['light', 'dark'], 'both');
    expect(block).toContain('<div class="light" data-theme="light"></div>');
    expect(block).toContain('<div class="dark" data-theme="dark"></div>');
  });
});
