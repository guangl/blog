import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';
import { checkProtectedPage } from './lib/check-site/content.mjs';
import { checkSitemap } from './lib/check-site/indexes.mjs';
import { checkLinks, createLocalTarget } from './lib/check-site/links.mjs';
import { collectArticles, isNoindex } from './lib/check-site/pages.mjs';

const site = new URL('https://blog.example/');
function diagnostics() {
  const errors = [];
  const report = (ok, message) => { if (!ok) errors.push(message); };
  return { errors, report };
}

test('protected articles must remain locked and absent from all discovery indexes', () => {
  const path = `r/${'a'.repeat(32)}/index.html`;
  const $ = load(`<meta name="robots" content="noindex, nofollow">
    <article class="md-text"><form id="essay-unlock"><input type="password"></form>
    <div id="essay-content" hidden></div></article>`);
  const { errors, report } = diagnostics();
  const indexFiles = { 'search.json': '[]', 'atom.xml': '<feed/>', 'sitemap.xml': '<urlset/>' };
  assert.ok(isNoindex($));
  checkProtectedPage({ path, $ }, { report, indexFiles });
  assert.deepEqual(errors, []);
  $('#essay-content').text('visible');
  for (const name of Object.keys(indexFiles)) indexFiles[name] = new URL(path, site).href;
  checkProtectedPage({ path, $ }, { report, indexFiles });
  assert.equal(errors.length, 4);
  assert.match(errors[0], /empty until unlocked/);
  for (const name of Object.keys(indexFiles)) assert.ok(errors.includes(`${path}: listed in ${name}`));
});

test('all responsive image candidates are checked, including preload hints and bare URLs', () => {
  const $ = load(`<link rel="preload" imagesrcset="preload.avif 480w, wide.avif 960w">
    <picture><source srcset="small.webp 1x,large.webp 2x">
    <img srcset="a.jpg, b.jpg 2x, data:image/png;base64,AAA 3x"></picture>`);
  const links = [];
  checkLinks({ $, url: site, path: 'index.html' }, src => { if (src) links.push(src); });
  assert.deepEqual(links, ['preload.avif', 'wide.avif', 'small.webp', 'large.webp',
    'a.jpg', 'b.jpg', 'data:image/png;base64,AAA']);
});

test('malformed or escaping links report the source without stopping further checks', () => {
  const { errors, report } = diagnostics();
  const output = fileURLToPath(new URL('.', import.meta.url)).replace(/[\\/]$/, '');
  const local = createLocalTarget({ config: { root: '/blog/' }, site, output, report });
  for (const value of ['/blog/check-site.mjs', 'https://other.example/foo', '/wrong/', '/blog/%',
    '/blog/..%2Foutside', '/blog/absent.png']) local(value, site, 'test');
  assert.deepEqual(errors, ['test: link leaves /blog/: /wrong/', 'test: invalid local URL: /blog/%',
    'test: path escapes output: /blog/..%2Foutside', 'test: missing local target: /blog/absent.png']);
});

test('JSON-LD arrays, objects and invalid blocks are handled in a single pass', () => {
  const { errors, report } = diagnostics();
  const $ = load(`<script type="application/ld+json">[{"@type":"WebSite"},
    {"@type":"BlogPosting","headline":"A","url":"${site}a/","image":[{"url":"${site}a.jpg"},"/b.jpg"]}]
    </script><script type="application/ld+json">{</script>`);
  assert.deepEqual(collectArticles({ $, path: 'a' }, report), [
    { headline: 'A', url: `${site}a/`, images: [`${site}a.jpg`, '/b.jpg'] }
  ]);
  assert.deepEqual(errors, ['a: structured data image is not absolute: /b.jpg', 'a: invalid structured data']);
});

test('sitemap images must belong to their declaring article and not a sibling or urlset', () => {
  const url = `${site}a/`;
  const image = `<image:image><image:loc>${url}a&amp;b.jpg</image:loc></image:image>`;
  const pages = {
    articles: [{ headline: 'A', url, images: [`${url}a&b.jpg`] },
      { headline: 'B', url: `${site}b/`, images: [`${site}fallback.jpg`] }],
    galleryItems: [{ article: url }, { article: `${site}b/` }],
    noindexPages: new Set(['private/index.html'])
  };
  function validate(entries) {
    const { errors, report } = diagnostics();
    const xml = `<urlset xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
      <url><loc>${site}</loc></url><url><loc>${site}posts/</loc></url>${entries}</urlset>`;
    checkSitemap(xml, pages, { site, config: { root: '/' }, report, localTarget() {},
      fallbackImages: new Set([`${site}fallback.jpg`]) });
    return errors.join('\n');
  }
  const entry = (loc, content = '') => `<url><loc>${loc}</loc>${content}</url>`;
  const correct = entry(url, image);
  assert.equal(validate(correct), '');
  assert.match(validate(entry(url) + image), /image:image must be a direct child/);
  assert.match(validate(entry(url) + entry(`${site}b/`, image)), /Article missing from the image sitemap: A/);
  assert.match(validate(entry(url, '<image:image/>')), /must have one image:loc/);
  assert.match(validate(correct + entry(`${site}private/`)), /lists a noindex page/);
  assert.match(validate(correct + correct), /duplicate URLs/);
});
