'use strict';

const path = require('node:path');
const sharp = require('sharp');
const { emitAsset } = require('../routes');
const { createVariants } = require('../image-variants');

async function prepareAvatar(hexo) {
  const source = path.join(hexo.source_dir, 'images/avatar.png');
  const { width, height } = await sharp(source).metadata();
  const url = hexo.extend.helper.get('url_for').call(hexo, 'images/avatar.png');
  // Share density candidates between the 32px toolbar and the 96px sidebar.
  const candidates = await Promise.all([1, 2, 3].map(async density => {
    const image = await sharp(source).resize({ width: 96 * density, withoutEnlargement: true })
      .webp({ quality: 84 }).toBuffer();
    return `${emitAsset(hexo, 'images/brand-avatar.webp', image)} ${density}x`;
  }));
  return { width, height, url, srcset: candidates.join(', ') };
}

function imageSizes(image) {
  if (image.is('.wiki-cover-background, .bg') || image.parent('[aria-hidden="true"]').length) return '100vw';
  if (image.closest('.post-cover').length) return '(max-width: 576px) 100vw, (max-width: 992px) 50vw, 360px';
  if (image.hasClass('gallery-photo')) return '(max-width: 575px) 100vw, (max-width: 992px) 50vw, 330px';
  return '(max-width: 992px) 100vw, 860px';
}

function nativeLoading(image) {
  // Restore Stellar placeholders before looking up the real post asset.
  if (image.is('.lazy[data-src]')) {
    for (const attr of ['src', 'srcset', 'sizes']) {
      const value = image.attr('data-' + attr);
      if (value) image.attr(attr, value).removeAttr('data-' + attr);
    }
    image.removeClass('lazy');
    if (!image.attr('class')) image.removeAttr('class');
    image.parent('.lazy-box').children('.lazy-icon').remove();
  }
  const src = image.attr('src');
  if (!src || /^data:/i.test(src)) return;
  if (!image.attr('loading')) image.attr('loading', 'lazy');
  if (!image.attr('decoding')) image.attr('decoding', 'async');
  return src;
}

function addPicture($, image, { width, height, src, srcsets }) {
  const sizes = imageSizes(image);
  image.wrap('<picture></picture>');
  for (const format of ['avif', 'webp']) {
    image.before($('<source>').attr({ type: 'image/' + format, srcset: srcsets[format], sizes }));
  }
  image.attr({ width, height, src, srcset: srcsets.jpg, sizes });
}

async function createImages(hexo) {
  const avatar = await prepareAvatar(hexo);
  const variantsFor = createVariants(hexo);

  return async function applyImages($, route) {
    for (const node of $('img')) {
      const image = $(node);
      const src = nativeLoading(image);
      if (!src || image.closest('picture').length) continue;
      if (src === avatar.url && image.is('[no-lazy]')) {
        image.attr({ width: avatar.width, height: avatar.height });
        if (route === 'index.html') image.attr('loading', 'eager');
        if (image.closest('.brand-image').length) {
          image.wrap('<picture></picture>').before($('<source>').attr({
            type: 'image/webp', srcset: avatar.srcset
          }));
        }
        continue;
      }
      const variants = await variantsFor(src);
      if (variants) addPicture($, image, variants);
    }

    if (route === 'gallery/index.html') {
      $('.gallery img.gallery-photo').first().attr({ loading: 'eager', fetchpriority: 'high' });
    }
  };
}

module.exports = { createImages };
