import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import test from 'node:test';
import { load } from 'cheerio';
import { readRoute, emitAsset } from '../lib/routes.js';
import { improveAccessibility } from '../lib/pages/accessibility.js';
import { prepareHome } from '../lib/pages/home.js';
import { updateMetadata } from '../lib/pages/metadata.js';
import { createStyles } from '../lib/pages/styles.js';
import { createImages } from '../lib/pages/images.js';
import { variantWidths } from '../lib/image-variants.js';

function siteWithRoutes(entries = []) {
  const routes = new Map(entries);
  return {
    route: {
      get: name => routes.has(name) && Readable.from([routes.get(name)]),
      set: (name, data) => routes.set(name, data),
      list: () => [...routes.keys()]
    },
    extend: { helper: { get: () => name => '/blog/' + name } },
    source_dir: 'source',
    public_dir: 'public',
    locals: { get: () => ({ toArray: () => [] }) }
  };
}

test('route reader decodes across chunk boundaries and reports the missing filename', async () => {
  const bytes = Buffer.from('摄影');
  const hexo = { route: { get: () => Readable.from([bytes.subarray(0, 2), bytes.subarray(2)]) } };
  assert.equal(await readRoute(hexo, 'index.html'), '摄影');
  await assert.rejects(readRoute(siteWithRoutes(), 'css/main.css'), /css\/main\.css/);
});

test('content-addressed assets respect the site root and retain the file extension', async () => {
  const hexo = siteWithRoutes();
  const publish = text => emitAsset(hexo, 'site-assets/core.js', text);
  const first = publish('one');
  assert.match(first, /^\/blog\/site-assets\/core\.[a-f0-9]{16}\.js$/);
  assert.equal(publish('one'), first);
  assert.notEqual(publish('two'), first);
  assert.equal(await readRoute(hexo, first.slice(6)), 'one');
});

test('accessibility fixes stay within a card, preserve explicit alt and ignore script literals', () => {
  const $ = load(`<meta content="width=device-width,maximum-scale=1,user-scalable=no" name="viewport">
    <main id="main"><h1>标题</h1><h1 class="title"><span>副标题</span></h1>
    <article><div class="post-cover"><img></div></article>
    <article><div class="post-cover"><img><img alt=""></div><h2 class="post-title">A &amp; B</h2></article>
    <script>const example = '<h1>heading</h1><img>';</script></main>`);
  improveAccessibility($, 'index.html');
  improveAccessibility($, 'index.html');
  assert.equal($('h1').length, 1);
  assert.equal($('h2.title > span').text(), '副标题');
  assert.equal($('meta').attr('content'), 'width=device-width');
  assert.equal($('body > a.a11y-skip-link:first-child').attr('href'), '#main');
  assert.equal($('a.a11y-skip-link').length, 1);
  assert.equal($('#main').attr('tabindex'), '-1');
  assert.deepEqual($('img').toArray().map(node => node.attribs.alt), ['', 'A & B', '']);
  assert.equal($('script').text(), "const example = '<h1>heading</h1><img>';");
});

test('paginated listings get a single meaningful heading', () => {
  for (const [route, title] of [
    ['posts/page/2/index.html', '所有文章'],
    ['tags/武汉/page/3/index.html', '标签：武汉'],
    ['notebooks/dba/tags/SQL/index.html', 'DBA 手记：SQL']
  ]) {
    const $ = load('<main id="main"></main>');
    improveAccessibility($, route);
    assert.equal($('main > h1.a11y-visually-hidden').text(), title);
  }
});

test('social images and JSON-LD objects use the canonical host without inserting script tags', () => {
  const $ = load(`<link href="https://example.org/a/" rel="canonical">
    <meta content="https://example.org/avatar.png" property="og:image">
    <meta content="https://example.org/avatar.png" name="twitter:image">
    <meta name="twitter:card" content="summary">
    <script type="application/ld+json">[{"@type":"BlogPosting","headline":"\\u003c/script>",
    "image":[{"url":"/a.jpg","width":100},"b.jpg"],"thumbnailUrl":"t.jpg"}]</script>`);
  updateMetadata($, { url: 'https://mirror.example/', avatar: '/avatar.png' }, { cover: '/cover.jpg' });
  const [post] = JSON.parse($('script').text());
  assert.equal(post.headline, '</script>');
  assert.deepEqual(post.image, [{ url: 'https://example.org/a.jpg', width: 100 }, 'https://example.org/b.jpg']);
  assert.equal(post.thumbnailUrl, 'https://example.org/t.jpg');
  assert.equal($('meta[property="og:image"]').attr('content'), post.image[0].url);
  assert.equal($('meta[name="twitter:image"]').attr('content'), 'https://example.org/cover.jpg');
  assert.equal($('meta[name="twitter:card"]').attr('content'), 'summary_large_image');
  assert.equal($.html().match(/<\/script>/g).length, 1);
});

test('critical style queries are shared without leaking matches between pages', async () => {
  const hexo = siteWithRoutes([
    ['css/main.css', '.one:hover {color:red} .two {color:blue} @media (prefers-color-scheme: dark) { .one.is-open {display:block} }'],
    ['css/stellar-icons.css', ':root {--icon-x:none}']
  ]);
  const styles = await createStyles(hexo);
  function render(name) {
    const $ = load(`<link rel="stylesheet" href="/blog/css/main.css"><main class="${name}"></main>`);
    styles($, 'index.html');
    return $('style[data-stellar-critical]').text();
  }
  const first = render('one');
  assert.match(first, /\.one:hover/);
  assert.match(first, /prefers-color-scheme: ?dark/);
  assert.match(first, /\.one\.is-open/);
  assert.doesNotMatch(first, /\.two/);
  const next = render('two');
  assert.match(next, /\.two/);
  assert.doesNotMatch(next, /\.one/);
});

test('native lazy loading restores real attributes without nesting authored pictures', async () => {
  const $ = load(`<picture><img class="lazy keep" src="data:image/png;base64,AAA" data-src="/a.jpg"
    data-srcset="/a.jpg 2x" data-sizes="100vw"></picture>
    <img src="data:image/png;base64,AAA"><div class="brand-image"><img no-lazy src="/blog/images/avatar.png"></div>`);
  const apply = await createImages(siteWithRoutes());
  await apply($, 'index.html');
  assert.equal($('picture picture, img.lazy, img[data-src]').length, 0);
  assert.equal($('img.keep').attr('srcset'), '/a.jpg 2x');
  assert.equal($('img.keep').attr('sizes'), '100vw');
  assert.equal($('img.keep').attr('loading'), 'lazy');
  assert.equal($('img[src^="data:"]').attr('loading'), undefined);
  assert.equal($('.brand-image img').attr('loading'), 'eager');
  assert.match($('.brand-image source').attr('srcset'), /1x, .*2x, .*3x$/);
});

test('responsive images never upscale, duplicate the last size or exceed 2560px', () => {
  assert.deepEqual(variantWidths(312), [312]);
  assert.deepEqual(variantWidths(960), [480, 960]);
  assert.deepEqual(variantWidths(3840), [480, 960, 1600, 2560]);
});

test('home uses generated posts and preloads the first photo with matching responsive sizes', async t => {
  const hexo = siteWithRoutes([['post/index.html', 'post']]);
  const fixture = mkdtempSync(join(tmpdir(), 'hexo-photos-'));
  t.after(() => rmSync(fixture, { recursive: true, force: true }));
  hexo.source_dir = fixture;
  hexo.public_dir = join(fixture, 'build');
  hexo.config = { timezone: 'Asia/Shanghai' };
  const dir = join(fixture, '_posts/post');
  mkdirSync(dir, { recursive: true });
  mkdirSync(join(fixture, 'images'));
  copyFileSync('source/images/avatar.png', join(fixture, 'images/avatar.png'));
  for (const name of ['preview.png', 'original.png']) {
    copyFileSync('source/images/police-beian.png', join(dir, name));
  }
  const date = { tz: () => ({ format: () => '2026-12-12' }) };
  const post = { slug: 'post', path: 'post/index.html', date, title: 'A & B', description: '<b>photo</b>' };
  hexo.locals.get = () => ({ toArray: () => [
    post, { ...post, path: 'future/index.html', slug: 'future' }, { ...post, slug: 'draft', published: false }
  ] });
  const $ = load(`<meta name="viewport" content="width=device-width">
    <article><div class="tag-plugin grid">
    <a href="/blog/post/original.png"><img class="lazy" src="data:," data-src="/blog/post/preview.png"></a>
    <img src="/blog/post/preview.png"></div><!-- home-recent-posts --></article>`);
  const images = await createImages(hexo);
  await images($, 'index.html');
  prepareHome($, hexo);
  assert.equal($('.home-recent-posts li').length, 1);
  assert.equal($('.home-recent-posts a').text(), 'A & B');
  assert.equal($('.home-recent-posts p').text(), '<b>photo</b>');
  assert.equal($('picture').length, 2);
  assert.equal($('picture img').first().attr('fetchpriority'), 'high');
  assert.equal($('picture img').last().attr('loading'), 'lazy');
  const preload = $('link[rel="preload"]');
  assert.equal(preload.length, 1);
  assert.equal(preload.attr('imagesrcset'), $('source').first().attr('srcset'));
  assert.equal(preload.attr('imagesizes'), $('picture img').first().attr('sizes'));
  const variants = hexo.route.list().filter(name => name.startsWith('post/') && !name.endsWith('.html'));
  assert.equal(variants.length, 3);
  assert.ok(variants.every(name => /^post\/preview-\d+\.(avif|webp|jpg)$/.test(name)));
});
