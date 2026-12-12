/* global hexo */
'use strict';

const { readRoute } = require('../lib/routes');
const { extendSitemap } = require('../lib/sitemap');

// 路由齐全后再补文章图片与列表入口，忽略未生成的资源。
hexo.extend.filter.register('after_generate', async () => {
  const routes = new Set(hexo.route.list());
  if (!routes.has('sitemap.xml')) return;
  const { xml, imagePosts, addedPosts } = extendSitemap(await readRoute(hexo, 'sitemap.xml'), {
    posts: hexo.locals.get('posts').toArray(),
    site: hexo.config.url,
    routes
  });
  hexo.route.set('sitemap.xml', xml);
  hexo.log.info(`站点地图：${imagePosts} 篇文章带图${addedPosts ? '，补上文章列表入口' : ''}`);
});
