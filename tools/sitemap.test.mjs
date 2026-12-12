import assert from 'node:assert/strict';
import test from 'node:test';
import { load } from 'cheerio';
import { postImages } from '../lib/photo-index.js';
import { extendSitemap } from '../lib/sitemap.js';

const site = 'https://blog.example';
const template = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site}/a/</loc><priority>0.6</priority></url>
  <url><loc>${site}/b/</loc></url>
  <url><loc>${site}/</loc></url>
</urlset>`;

test('the gallery and sitemap share local, generated images in first-use order', () => {
  const routes = new Set(['a/月.jpg', 'a/large.jpg', 'a/detail.webp', 'a/index.html']);
  const post = {
    permalink: `${site}/a/`,
    cover: 'missing.jpg',
    content: `<a href="large.jpg"><img src="%E6%9C%88.jpg?w=300" alt=" 月亮 "></a>
      <img src="/a/月.jpg" alt="重复">
      <a href="/a/index.html"><img src="detail.webp"></a>
      <img src="missing.jpg">
      <img src="https://other.example/a/large.jpg">
      <img src="data:image/png;base64,AA==">`
  };
  assert.deepEqual(postImages(post, routes), {
    cover: null,
    images: [
      { src: '/a/月.jpg', alt: '月亮', linkedImage: '/a/large.jpg' },
      { src: '/a/detail.webp', alt: '', linkedImage: null }
    ]
  });
});

test('images are children of their own article URL, with the cover first and no duplicates', () => {
  const routes = new Set(['a/cover.jpg', 'a/月&光.jpg', 'b/cover.jpg', 'posts/index.html']);
  const posts = [
    { permalink: `${site}/b/`, cover: 'cover.jpg' },
    { permalink: `${site}/a/`, cover: 'cover.jpg', content: '<img src="月&amp;光.jpg"><img src="cover.jpg">' },
    { permalink: `${site}/excluded/`, cover: '/a/cover.jpg' }
  ];
  const result = extendSitemap(template, { site, posts, routes });
  const $ = load(result.xml, { xml: true });
  const entries = $('urlset > url');
  assert.equal(result.imagePosts, 2);
  assert.equal(result.addedPosts, true);
  assert.equal($('urlset').attr('xmlns:image'), 'http://www.google.com/schemas/sitemap-image/1.1');
  assert.equal($('image\\:image').length, 3);
  assert.equal(entries.first().children('priority').text(), '0.6');
  assert.deepEqual(entries.children('loc').toArray().map(node => $(node).text()),
    [`${site}/a/`, `${site}/b/`, `${site}/`, `${site}/posts/`]);
  const images = entry => entry.children('image\\:image').children('image\\:loc').toArray().map(node => $(node).text());
  assert.deepEqual(images(entries.eq(0)), [`${site}/a/cover.jpg`, `${site}/a/%E6%9C%88&%E5%85%89.jpg`]);
  assert.deepEqual(images(entries.eq(1)), [`${site}/b/cover.jpg`]);
  assert.match(result.xml, /%E6%9C%88&amp;%E5%85%89/);
  const repeated = extendSitemap(result.xml, { site, posts, routes });
  assert.equal(repeated.addedPosts, false);
  assert.equal(repeated.xml, result.xml);
});

test('missing routes do not add a posts entry or image records', () => {
  const posts = [{ permalink: `${site}/a/`, cover: 'absent.jpg' }];
  const result = extendSitemap(template, { site, posts, routes: new Set() });
  assert.deepEqual(result, { xml: template, imagePosts: 0, addedPosts: false });
});
