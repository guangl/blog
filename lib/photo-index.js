'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { load } = require('cheerio');

const IMAGE_LINK = /\.(?:avif|gif|jpe?g|png|svg|webp)$/i;
const SOURCE_IMAGE = /\.(?:jpe?g|png)$/i;

// Hexo 路由使用未编码的路径。只匹配这次生成的文件，忽略外链与缺失的图片。
function localPath(value, base, routes) {
  if (typeof value !== 'string' || !value) return null;
  let url;
  try {
    url = new URL(value, base);
  } catch {
    return null;
  }
  if (url.origin !== base.origin) return null;
  let pathname = url.pathname;
  try {
    pathname = decodeURIComponent(pathname);
  } catch {
    // 文件名可能含有普通百分号，此时按原样查找。
  }
  return routes.has(pathname.slice(1)) ? pathname : null;
}

// 相册优先用正文图，站点地图则先列封面。正文图按首次出现的顺序保留描述和大图链接。
function postImages(post, routes) {
  const base = new URL(post.permalink);
  const cover = localPath(post.cover, base, routes);
  const content = post.content || '';
  if (!/<img\b/i.test(content)) return { cover, images: [] };
  const $ = load(content, null, false);
  const images = new Map();
  for (const node of $('img[src]').toArray()) {
    const image = $(node);
    const src = localPath(image.attr('src'), base, routes);
    if (!src || images.has(src)) continue;
    const href = localPath(image.closest('a[href]').attr('href'), base, routes);
    const linkedImage = href && IMAGE_LINK.test(href) ? href : null;
    images.set(src, { src, alt: (image.attr('alt') || '').trim(), linkedImage });
  }
  return { cover, images: [...images.values()] };
}

// EXIF 与响应式图片管线都只读取文章资源目录中的原图，不读取构建产物中的变体。
function sourceImageFiles(hexo, post) {
  if (!post.slug) return [];
  const dir = path.join(hexo.source_dir, '_posts', post.slug);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).sort()
    .filter(name => SOURCE_IMAGE.test(name))
    .map(name => path.join(dir, name));
}

module.exports = { postImages, sourceImageFiles };
