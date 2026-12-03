/* global hexo */
"use strict";

const { contentImages, coverPath, routeExists } = require("./photo-index");

const GALLERY_CSS = `<style>
.tag-plugin.gallery .grid-cell { margin: 0; min-width: 0; }
.gallery .gallery-zoom, .gallery-zoom picture { display: block; }
.tag-plugin.gallery .grid-cell .gallery-photo { height: auto; margin: 0; }
.gallery-caption { padding: .55rem .75rem; line-height: 1.5; overflow-wrap: anywhere; }
.gallery-caption span { display: block; }
.gallery-caption a { display: inline-block; padding-block: .35rem; text-decoration: underline; }
.gallery .gallery-zoom:focus-visible { outline: 3px solid var(--link); outline-offset: -4px; }
@media (max-width: 575px) {
  .tag-plugin.gallery.grid-box[size="xl"] { grid-template-columns: minmax(0, 1fr); }
}
</style>`;

function escapeHtml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function collectImages() {
  const groups = { photography: [], illustrations: [] };
  const posts = hexo.locals.get("posts").sort("date", -1);
  for (const post of posts.toArray()) {
    const images = contentImages(post).filter(image => routeExists(hexo, image.src));
    if (images.length === 0) {
      const cover = coverPath(post);
      if (cover && routeExists(hexo, cover)) images.push({ src: cover });
    }
    const group = post.categories.toArray().some(category => category.name === "摄影")
      ? groups.photography : groups.illustrations;
    const title = post.title || "未命名文章";
    const article = hexo.extend.helper.get("url_for").call(hexo, post.path);
    images.forEach(({ src, alt, linkedImage }, index) => {
      group.push({
        src, article, title,
        alt: alt || (images.length > 1 ? `${title}（第 ${index + 1} 张）` : title),
        large: linkedImage && routeExists(hexo, linkedImage) ? linkedImage : src
      });
    });
  }
  return groups;
}

function renderGallery(items, group) {
  if (!items.length) return "<p>暂无图片。</p>";
  const cells = items.map(item => {
    const alt = escapeHtml(item.alt);
    // Fancybox interprets the caption attribute as HTML when it opens the slide.
    const zoom = `<a class="gallery-zoom" href="${escapeHtml(item.large)}" data-fancybox="gallery-${group}"`
      + ` data-caption="${escapeHtml(alt)}" aria-label="查看大图：${alt}">`
      + `<img class="gallery-photo" src="${escapeHtml(item.src)}" alt="${alt}"></a>`;
    const description = item.alt === item.title ? "" : `<span>${alt}</span>`;
    const caption = `<figcaption class="gallery-caption">${description}`
      + `<a href="${escapeHtml(item.article)}">${escapeHtml(item.title)}</a></figcaption>`;
    return `<figure class="grid-cell">${zoom}${caption}</figure>`;
  }).join("");
  return `<div class="tag-plugin gallery grid-box" size="xl" aspect_ratio="original">${cells}</div>`;
}

// Insert the grids before the responsive image pipeline runs at priority 8.
hexo.extend.filter.register("after_render:html", html => {
  if (typeof html !== "string" || !html.includes("<!-- gallery-photography -->")) return html;
  const groups = collectImages();
  for (const [group, items] of Object.entries(groups)) {
    html = html.replace(`<!-- gallery-${group} -->`, () => renderGallery(items, group));
  }
  return html.replace("</head>", `${GALLERY_CSS}</head>`);
}, 5);
