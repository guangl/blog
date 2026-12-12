'use strict';

const { readRoute, emitAsset } = require('../routes');
const postcss = require('postcss');
const selectorParser = require('postcss-selector-parser');
const { transformSync } = require('esbuild');

// These attributes describe authored content and do not change while the
// page is displayed. Matching them avoids inlining every article/card variant.
const STATIC_ATTRIBUTES = new Set([
  'data-article-style', 'data-page-layout', 'data-text-indent', 'data-regions',
  'data-region', 'data-variant', 'data-layout', 'data-density', 'data-leftbar-rail',
  'color', 'bg', 'size', 'child', 'symbol', 'align', 'type', 'direction',
  'indent', 'highlight', 'aspect_ratio'
]);

// Match the page across hover/focus, pseudo elements, media queries and shell
// state changes. These relaxed selectors are only used to select rules. The
// emitted selectors and their enclosing conditions remain exactly as authored.
function relaxedSelector(selector) {
  const ast = selectorParser().astSync(selector);
  const wildcard = () => selectorParser.pseudo({
    value: ':is', nodes: [selectorParser.selector({ nodes: [selectorParser.universal()] })]
  });
  ast.walkPseudos(node => {
    if (node.value !== ':root') node.replaceWith(wildcard());
  });
  ast.walkAttributes(node => {
    if (!STATIC_ATTRIBUTES.has(node.attribute)) node.replaceWith(wildcard());
  });
  ast.walkClasses(node => {
    if (/^(?:is-|has-)|^(?:active|display|show|hide|hidden|collapse|collapsed|expanded|loaded|loading|noresult)$/.test(node.value)) {
      node.replaceWith(wildcard());
    }
  });
  // All remaining classes in a single selector must occur on the page.
  // The check is conservative for selector lists and unsupported syntax.
  const classes = [];
  if (ast.nodes.length === 1) ast.walkClasses(node => { classes.push(node.value); });
  return { query: ast.toString(), classes };
}

function criticalStyles(tree, $, queries) {
  const critical = tree.clone();
  const matches = new Map();
  const classes = new Set();
  $('[class]').each((_, element) => {
    for (const name of element.attribs.class.split(/\s+/)) classes.add(name);
  });
  critical.walkRules(rule => {
    // Keyframes, and future nested CSS syntax, are retained conservatively.
    if (rule.parent.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return;
    if (rule.nodes.some(node => node.type !== 'decl' && node.type !== 'comment')) return;
    const selectors = rule.selectors.filter(selector => {
      if (!matches.has(selector)) {
        try {
          // Only the relaxed query is shared. Matching depends on the current page.
          if (!queries.has(selector)) queries.set(selector, relaxedSelector(selector));
          const relaxed = queries.get(selector);
          matches.set(selector, relaxed.classes.every(name => classes.has(name)) && $(relaxed.query).length > 0);
        } catch {
          // Unknown selector syntax must never make visible content unstyled.
          matches.set(selector, true);
        }
      }
      return matches.get(selector);
    });
    if (selectors.length) rule.selectors = selectors;
    else rule.remove();
  });
  critical.walkAtRules(rule => {
    if (/^(?:media|supports)$/.test(rule.name) && rule.nodes?.length === 0) rule.remove();
  });
  // Animation declarations may refer to a custom property resolved at runtime.
  // Keep all keyframes in that case, otherwise retain only referenced names.
  const animations = [];
  const collectAnimations = styles => styles.walkDecls(/^(?:-\w+-)?animation(?:-name)?$/,
    declaration => animations.push(declaration.value));
  collectAnimations(critical);
  try {
    // Authored inline styles can also reference the theme's keyframes.
    collectAnimations(postcss.parse($('style').text()));
    $('[style]').each((_, element) => collectAnimations(postcss.parse($(element).attr('style'))));
  } catch {
    return minify(critical.toString());
  }
  const animationValues = animations.join(' ');
  if (!animationValues.includes('var(') && !animationValues.includes('\\')) {
    critical.walkAtRules(/keyframes$/i, rule => {
      const name = rule.params.replace(/^['"]|['"]$/g, '');
      if (name.includes('\\')) return;
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (!new RegExp(`(^|[^\\w-])${escaped}($|[^\\w-])`).test(animationValues)) rule.remove();
    });
  }
  return minify(critical.toString());
}

function minify(css) {
  return transformSync(css, { loader: 'css', minify: true, legalComments: 'eof', target: 'es2020' }).code;
}

async function createStyles(hexo) {
  const source = await readRoute(hexo, 'css/main.css');
  const icons = minify(await readRoute(hexo, 'css/stellar-icons.css'));
  const tree = postcss.parse(source);
  const href = emitAsset(hexo, 'site-assets/main.css', minify(source + '\n' + icons));
  const queries = new Map();

  return function applyStyles($, route) {
    const main = $('link[rel="stylesheet"][href]').filter((_, link) =>
      /\/css\/main\.css(?:\?|$)/.test($(link).attr('href')));
    if (main.length !== 1) throw new Error(`Expected one theme stylesheet in ${route}`);

    const critical = criticalStyles(tree, $, queries);
    // Place the full stylesheet after the critical subset, in the original main
    // CSS position. Later injected overrides retain their original precedence.
    main.replaceWith(`<style data-stellar-critical>${critical.replace(/<\/style/gi, '<\\/style')}</style>`
      + `<link rel="preload" as="style" href="${href}" fetchpriority="low" data-stellar-page-style onload="this.onload=null;this.rel='stylesheet'">`
      + `<noscript><link rel="stylesheet" href="${href}"></noscript>`);
    $('link[rel="preload"][as="style"][href]').filter((_, link) =>
      /\/css\/main\.css(?:\?|$)/.test($(link).attr('href'))).remove();
    // The home page has no decorative heading or quote masks. Deliver those
    // SVG data URLs with the full stylesheet unless initial styles need them.
    const inlineIcons = route !== 'index.html' || $('style').text().includes('--icon-')
      || $('[style*="--icon-"]').length > 0;
    $('link[rel="stylesheet"][href]').filter((_, link) =>
      /\/css\/stellar-icons\.css(?:\?|$)/.test($(link).attr('href')))
      .replaceWith(inlineIcons ? `<style data-stellar-icons>${icons.replace(/<\/style/gi, '<\\/style')}</style>` : '');
  };
}

module.exports = { createStyles };
