'use strict';

const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const { sourceImageFiles } = require('./photo-index');

const FORMATS = {
  avif: image => image.avif({ quality: 50, effort: 4 }),
  webp: image => image.webp({ quality: 78 }),
  jpg: image => image.jpeg({ quality: 82, mozjpeg: true, progressive: true })
};

function variantWidths(width) {
  const maximum = Math.min(width, 2560);
  return [...[480, 960, 1600].filter(size => size < maximum), maximum];
}

async function generateVariants(hexo, source, route) {
  let metadata;
  try {
    metadata = await sharp(source).metadata();
  } catch (error) {
    hexo.log.warn(`图片管线：读不了 ${source}（${error.message}），跳过`);
    return null;
  }
  const { width, height } = metadata;
  if (!width || !height) return null;

  const urlFor = hexo.extend.helper.get('url_for').bind(hexo);
  const base = route.slice(0, -path.extname(route).length);
  const modified = fs.statSync(source).mtimeMs;
  const widths = variantWidths(width);
  const tasks = [];
  const srcsets = {};
  let src;
  for (const [extension, encode] of Object.entries(FORMATS)) {
    srcsets[extension] = widths.map(size => {
      const name = `${base}-${size}.${extension}`;
      if (hexo.route.get(name)) throw new Error(`Conflicting image route: ${name}`);
      tasks.push({ name, size, encode });
      const url = urlFor(name);
      if (extension === 'jpg') src = url;
      return `${url} ${size}w`;
    }).join(', ');
  }

  // Hexo serves these same routes in preview and writes them under public_dir.
  // On incremental builds, keep existing up-to-date files available to the server.
  async function worker() {
    while (tasks.length) {
      const { name, size, encode } = tasks.shift();
      const output = path.join(hexo.public_dir, name);
      if (fs.statSync(output, { throwIfNoEntry: false })?.mtimeMs >= modified) {
        hexo.route.set(name, { modified: false, data: () => fs.createReadStream(output) });
      } else {
        const image = sharp(source).resize(size, null, { withoutEnlargement: true });
        hexo.route.set(name, await encode(image).toBuffer());
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  return { width, height, src, srcsets };
}

// Only inspect and encode files displayed by <img>. A link to a full-size
// original alone doesn't require variants. The cache lives for one build.
function createVariants(hexo) {
  const sources = new Map();
  const cache = new Map();
  for (const post of hexo.locals.get('posts').toArray()) {
    const dir = post.path.replace(/index\.html$/, '').replace(/\/+$/, '');
    if (!dir) continue;
    for (const file of sourceImageFiles(hexo, post)) {
      const route = path.posix.join(dir, path.basename(file));
      const url = hexo.extend.helper.get('url_for').call(hexo, route);
      sources.set(url, { file, route });
    }
  }

  return function variantsFor(url) {
    const source = sources.get(url);
    if (!source) return null;
    if (!cache.has(url)) cache.set(url, generateVariants(hexo, source.file, source.route));
    return cache.get(url);
  };
}

module.exports = { createVariants, variantWidths };
