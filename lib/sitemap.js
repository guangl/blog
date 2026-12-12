'use strict';

const { load } = require('cheerio');
const { encodeURL } = require('hexo-util');
const { postImages } = require('./photo-index');

const IMAGE_NAMESPACE = 'http://www.google.com/schemas/sitemap-image/1.1';

function imageUrl(site, pathname) {
  const url = new URL(site);
  // 路由已经解码，保留文件名中的百分号，并让 URL 将 # 和 ? 作为路径字符编码。
  url.pathname = pathname.replace(/%/g, '%25');
  return url.href;
}

function extendSitemap(xml, { posts, site, routes }) {
  const $ = load(xml, { xml: true });
  const root = $('urlset');
  if (!root.length) return { xml, imagePosts: 0, addedPosts: false };

  // 只补模板中已收录的文章，不为被排除的页面创建条目。
  const entries = new Map();
  for (const node of root.children('url')) {
    const entry = $(node);
    entries.set(entry.children('loc').text().trim(), entry);
  }

  let imagePosts = 0;
  for (const post of posts) {
    const entry = entries.get(encodeURL(post.permalink));
    if (!entry) continue;
    const { cover, images } = postImages(post, routes);
    const paths = new Set([cover, ...images.map(image => image.src)].filter(Boolean));
    if (!paths.size) continue;
    imagePosts++;
    const existing = new Set(entry.find('image\\:loc').toArray().map(node => $(node).text().trim()));
    for (const pathname of paths) {
      const href = imageUrl(site, pathname);
      if (existing.has(href)) continue;
      const loc = $('<image:loc>').text(href);
      entry.append('  ', $('<image:image>').append('\n      ', loc, '\n    '), '\n  ');
    }
  }
  if (imagePosts) root.attr('xmlns:image', IMAGE_NAMESPACE);

  const postsUrl = new URL('posts/', site).href;
  const addedPosts = routes.has('posts/index.html') && !entries.has(postsUrl);
  if (addedPosts) {
    const entry = $('<url>').append('\n    ', $('<loc>').text(postsUrl),
      '\n    <changefreq>weekly</changefreq>\n    <priority>0.4</priority>\n  ');
    root.append('  ', entry, '\n');
  }
  return { xml: $.xml(), imagePosts, addedPosts };
}

module.exports = { extendSitemap };
