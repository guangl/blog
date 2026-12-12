'use strict';

// Read each JSON-LD block once. A BlogPosting may use a URL, an ImageObject,
// or an array of both. Keep unrelated schema types and image fields intact.
function postImages($, absolute) {
  const urls = new Set();
  const normalize = image => {
    if (image && typeof image === 'object') {
      if (typeof image.url === 'string') image.url = normalize(image.url);
      return image;
    }
    if (!image || typeof image !== 'string') return image;
    const url = absolute(image);
    urls.add(url);
    return url;
  };

  $('script[type="application/ld+json"]').each((_, node) => {
    const block = $(node);
    let data;
    try {
      data = JSON.parse(block.text());
    } catch {
      // Leave malformed blocks in place so the site checker can report the page.
      return;
    }
    for (const item of [data].flat()) {
      if (item?.['@type'] !== 'BlogPosting') continue;
      item.image = Array.isArray(item.image) ? item.image.map(normalize) : normalize(item.image);
      if (item.thumbnailUrl) item.thumbnailUrl = absolute(item.thumbnailUrl);
    }
    block.text(JSON.stringify(data).replace(/</g, '\\u003c'));
  });
  return urls;
}

function updateMetadata($, config, fallbacks = {}) {
  const canonical = $('link[rel="canonical"]').attr('href');
  const origin = new URL(canonical || config.url, config.url).origin;
  const absolute = value => new URL(value, origin).href;
  const images = postImages($, absolute);
  const og = $('meta[property="og:image"]');
  if (images.size && og.length && !images.has(og.attr('content'))) {
    og.attr('content', images.values().next().value);
  }
  if (fallbacks.cover) {
    const avatars = new Set([config.avatar, fallbacks.avatar].filter(Boolean).map(absolute));
    $('meta[property="og:image"], meta[name="twitter:image"]').each((_, node) => {
      const tag = $(node);
      if (avatars.has(tag.attr('content'))) tag.attr('content', absolute(fallbacks.cover));
    });
  }
  $('meta[name="twitter:card"]').attr('content', 'summary_large_image');
}

module.exports = { updateMetadata };
