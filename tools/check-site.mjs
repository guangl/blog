import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';
import { load } from 'cheerio';
import yaml from 'js-yaml';
import { checkDiagram, checkGallery, checkHomepage, checkPhotoCard, checkProtectedPage } from './lib/check-site/content.mjs';
import { checkIndexes } from './lib/check-site/indexes.mjs';
import { createLocalTarget } from './lib/check-site/links.mjs';
import { checkPage, isNoindex } from './lib/check-site/pages.mjs';
import { checkPolicies } from './lib/check-site/policies.mjs';

const readYaml = path => yaml.load(readFileSync(path, 'utf8')) || {};
const config = Object.assign({}, ...['_config.yml', ...process.argv.slice(2)].map(readYaml));
const output = resolve(config.public_dir);
const site = new URL(config.url.replace(/\/?$/, '/'));
const errors = [];
const report = (condition, message) => { if (!condition) errors.push(message); };

assert(existsSync(output), 'Run bun run build before checking the site.');
const files = readdirSync(output, { recursive: true, withFileTypes: true })
  .filter(entry => !entry.isDirectory())
  .map(entry => relative(output, resolve(entry.parentPath, entry.name)).split(sep).join('/'));
const pages = files.filter(path => path.endsWith('.html'));
const assets = files.filter(path => path.startsWith('site-assets/'));
const indexes = ['atom.xml', 'search.json', 'sitemap.xml'];
for (const path of ['index.html', 'posts/index.html', 'about/index.html', 'subscribe/index.html', 'archives/index.html',
  'categories/index.html', 'tags/index.html', 'examples/index.html', 'gallery/index.html',
  '404.html', ...indexes, 'robots.txt', 'favicon.ico', 'apple-touch-icon.png', '_headers']) {
  report(files.includes(path), `Missing required page: ${path}`);
}
report(assets.length > 0, 'Missing generated assets: site-assets/');

function checkSite() {
  const readOutput = path => readFileSync(resolve(output, path), 'utf8');
  const indexFiles = Object.fromEntries(indexes.map(name => [name, readOutput(name)]));
  const stellarConfig = process.env.STELLAR_CONFIG || '_config.stellar.yml';
  const { fallbacks = {} } = existsSync(stellarConfig) ? readYaml(stellarConfig) : {};
  const fallbackImages = new Set([fallbacks?.cover, fallbacks?.avatar]
    .filter(value => typeof value === 'string' && value.trim()).map(value => new URL(value, site).href));
  const homeData = readYaml(resolve(config.source_dir, '_data/wiki/home.yml'));
  const localTarget = createLocalTarget({ config, output, site, report });
  const context = { config, output, site, report, localTarget, indexFiles, fallbackImages, homeData };

  // 按 slug 找到文章，不重写 Hexo 的日期与永久链接规则。
  const photos = readYaml(resolve(config.source_dir, '_data/photos.yml'));
  const cards = new Map();
  for (const [slug, params] of Object.entries(photos)) {
    if (!params || typeof params !== 'object') continue;
    const path = pages.find(candidate => ('/' + candidate).endsWith(`/${slug}/index.html`));
    report(path, `source/_data/photos.yml: 找不到 ${slug} 对应的文章页`);
    if (path) cards.set(path, { slug, params });
  }

  // HTML 只解析一次。跨页面检查只保留文章、索引指令与相册记录。
  const articles = [];
  const noindexPages = new Set();
  let galleryItems = [];
  for (const path of pages) {
    const raw = readOutput(path);
    const $ = load(raw);
    const page = { path, url: new URL(path, site), raw, $ };
    if (isNoindex($)) noindexPages.add(path);
    if (checkDiagram(page, context)) continue;
    if (/^r\/[a-f0-9]{32}\/index\.html$/.test(path)) checkProtectedPage(page, context);
    if (path === 'index.html') checkHomepage(page, context);
    if (path === 'gallery/index.html') galleryItems = checkGallery(page, context);
    const card = cards.get(path);
    if (card) checkPhotoCard($, card.slug, card.params, report);
    articles.push(...checkPage(page, context));
  }
  checkIndexes({ articles, noindexPages, galleryItems }, context);
  checkPolicies(context, assets);
}

if (!errors.length) checkSite();
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Checked ${pages.length} HTML pages, local links/assets, search, Atom feed, sitemap, metadata and license.`);
}
