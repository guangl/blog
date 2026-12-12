import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { load } from 'cheerio';
import { normalizeUrl } from './links.mjs';

function checkSearch(text, articles, { site, config, localTarget, report }) {
  const search = JSON.parse(text);
  for (const entry of search) localTarget(entry.path, site, 'search.json');
  for (const article of articles) {
    report(search.some(entry => entry.title === article.headline && entry.path === new URL(article.url).pathname),
      `Article missing from search: ${article.headline}`);
  }
  report(search.some(entry => entry.path === config.root + 'about/'), 'About page missing from search');
}

// 按文章归集图片。检查整个 XML 中的所有图像节点，不能漏掉误写在 </url> 外的图片。
export function checkSitemap(text, { articles, noindexPages, galleryItems }, context) {
  const { site, config, report, localTarget, fallbackImages } = context;
  const sitemap = load(text, { xml: true });
  const byArticle = new Map();
  const allImages = new Set();
  const duplicates = new Set();
  report(sitemap('urlset').attr('xmlns:image') === 'http://www.google.com/schemas/sitemap-image/1.1',
    'sitemap.xml is missing the image sitemap namespace (templates/sitemap.xml)');
  report(sitemap('image\\:image').length === sitemap('urlset > url > image\\:image').length,
    'sitemap.xml image:image must be a direct child of its article url');
  report(sitemap('image\\:loc').length === sitemap('image\\:image > image\\:loc').length,
    'sitemap.xml image:loc must be a direct child of image:image');
  for (const node of sitemap('urlset > url')) {
    const entry = sitemap(node);
    const loc = entry.children('loc').text().trim();
    report(entry.children('loc').length === 1 && loc, 'sitemap.xml entry must have one loc');
    localTarget(loc, site, 'sitemap.xml');
    let url;
    let path;
    try {
      url = new URL(loc);
      path = decodeURIComponent(url.pathname.slice(config.root.length));
    } catch {
      report(false, `sitemap.xml has an invalid URL: ${loc}`);
      continue;
    }
    if (url.origin === site.origin && url.pathname.startsWith(config.root)) {
      const file = !path || path.endsWith('/') ? `${path}index.html` : path;
      report(!noindexPages.has(file) && !noindexPages.has(`${file}/index.html`),
        `sitemap.xml lists a noindex page: ${loc}`);
    }
    if (byArticle.has(url.href)) duplicates.add(loc);
    const images = new Set();
    byArticle.set(url.href, images);
    for (const image of entry.children('image\\:image')) {
      const link = sitemap(image).children('image\\:loc');
      const src = link.text().trim();
      report(link.length === 1 && src, `sitemap.xml image must have one image:loc: ${loc}`);
      report(/^https?:\/\//.test(src), `sitemap.xml image is not absolute: ${src}`);
      localTarget(src, site, 'sitemap.xml image');
      const normalized = normalizeUrl(src);
      images.add(normalized);
      allImages.add(normalized);
    }
    // 只认相册卡片的原文链接，避免侧栏的最近文章掩盖漏图。
    if (images.size) {
      report(galleryItems.some(item => item.article === url.href), `Article missing from the gallery: ${loc}`);
    }
  }
  report(byArticle.size > 0, 'sitemap.xml has no URLs');
  report(byArticle.has(site.href), 'sitemap.xml is missing the homepage');
  report(byArticle.has(new URL('posts/', site).href), 'sitemap.xml is missing posts/');
  report(!duplicates.size, `sitemap.xml has duplicate URLs: ${[...duplicates].join(', ')}`);

  for (const article of articles) {
    // 纯文字文章也会有兜底社交卡片，不要求将其列为文章图片。
    const declared = article.images.map(normalizeUrl).filter(value => !fallbackImages.has(value));
    if (!declared.length) continue;
    const images = byArticle.get(new URL(article.url, site).href);
    report(declared.some(image => images?.has(image)), `Article missing from the image sitemap: ${article.headline}`);
  }
  return allImages;
}

// Atom 保留正文里的预览图、原图链接和替代文本，按原文核对相册中的卡片。
function checkGalleryEntry(entry, article, galleryItems, images, { config, site, output, report }) {
  const url = entry.attr('xml:base');
  const categoryRoot = new URL(`${config.category_dir}/`, site).href;
  const isPhoto = entry.children('category').toArray().some(node =>
    node.attribs.term === '摄影' && node.attribs.scheme?.startsWith(categoryRoot));
  const items = galleryItems.filter(item => item.article === url);
  report(items.every(item => item.group === (isPhoto ? 'photography' : 'illustrations')),
    `Gallery article is in the wrong group: ${url}`);
  const seen = new Set();
  article('img[src]').each((_, node) => {
    const image = article(node);
    const imageUrl = new URL(image.attr('src'), url);
    const src = imageUrl.origin + imageUrl.pathname;
    if (seen.has(src) || !images.has(normalizeUrl(src))) return;
    seen.add(src);
    const link = new URL(image.closest('a[href]').attr('href') || src, url);
    const localImage = link.origin === site.origin && link.pathname.startsWith(config.root)
      && /\.(?:avif|webp|png|jpe?g|gif|svg)$/i.test(link.pathname)
      && existsSync(resolve(output, decodeURIComponent(link.pathname.slice(config.root.length))));
    const original = localImage ? link.origin + link.pathname : src;
    const alt = image.attr('alt')?.trim();
    report(items.some(item => item.href === original && (!alt || item.alt === alt)),
      `Gallery lost the image description or original link: ${src}`);
  });
}

function checkFeed(text, galleryItems, images, context) {
  const { site, localTarget, report } = context;
  const feed = load(text, { xml: true });
  report(feed('feed > entry').length > 0, 'Atom feed has no entries');
  feed('entry > link').each((_, entry) => localTarget(feed(entry).attr('href'), site, 'atom.xml'));
  report(Boolean(feed('entry > content').text().trim()), 'Atom feed is missing article content');
  report(feed('feed > rights').text().includes('CC BY 4.0'), 'Atom rights conflict with site license');
  feed('entry').each((_, element) => {
    const entry = feed(element);
    const base = entry.attr('xml:base');
    report(Boolean(base), 'Atom entry needs a base URL for relative article assets');
    const content = entry.children('content');
    report(content.attr('type') === 'html', 'Atom full content must be marked as HTML');
    const article = load(content.text());
    article('a[href], img[src]').each((_, asset) => {
      localTarget(article(asset).attr('href') || article(asset).attr('src'), base || site, 'Atom content');
    });
    if (base) checkGalleryEntry(entry, article, galleryItems, images, context);
  });
}

export function checkIndexes(pages, context) {
  const { indexFiles } = context;
  checkSearch(indexFiles['search.json'], pages.articles, context);
  const images = checkSitemap(indexFiles['sitemap.xml'], pages, context);
  checkFeed(indexFiles['atom.xml'], pages.galleryItems, images, context);
}
