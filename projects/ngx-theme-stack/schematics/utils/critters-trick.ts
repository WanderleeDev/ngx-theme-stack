/**
 * Builds the hidden Critters Trick block used by both `ng-add` and `sync`.
 *
 * When Angular builds for production, Critters inlines "critical" CSS by
 * checking which selectors match elements in the HTML. Placing hidden divs with
 * the theme class/attribute tricks it into inlining ALL theme token blocks —
 * achieving zero-network-request CSS for themes.
 *
 * `system` is a meta-theme resolved to `light` or `dark`; it has no CSS
 * selector of its own and is excluded.
 */
export function buildCrittersTrick(themes: readonly string[], mode: string): string {
  const renderableThemes = themes.filter((theme) => theme !== 'system');
  const divs = renderableThemes
    .map((theme) => {
      if (mode === 'class') {
        return `      <div class="${theme}"></div>`;
      }
      if (mode === 'attribute') {
        return `      <div data-theme="${theme}"></div>`;
      }
      return `      <div class="${theme}" data-theme="${theme}"></div>`;
    })
    .join('\n');

  return (
    `<!-- ngx-theme-stack critters-trick -->\n` +
    `    <div id="ngx-theme-stack-critters-trick" hidden aria-hidden="true" style="display: none; overflow: hidden; clip-path: inset(50%); position: absolute;">\n${divs}\n    </div>\n` +
    `    <!-- /ngx-theme-stack critters-trick -->`
  );
}
