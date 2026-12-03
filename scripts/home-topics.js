/* global hexo */
'use strict';

const path = require('node:path');
const yaml = require('js-yaml');

hexo.extend.tag.register('home_topics', (_args, content) => {
  const urlFor = hexo.extend.helper.get('url_for').bind(hexo);
  const items = Object.entries(yaml.load(content)).map(([title, description]) => ({
    title,
    description,
    href: urlFor(`${hexo.config.category_dir}/${title}/`),
    after: '<span aria-hidden="true">→</span>'
  }));
  const collection = hexo.theme.getView('_partial/components/collection').renderSync({
    view_dir: path.join(hexo.theme_dir, 'layout') + path.sep,
    options: { layout: 'grid', columns: 2, variant: 'summary', items }
  });
  return `<nav class="home-topics" aria-label="按主题阅读">${collection}</nav>`;
}, { ends: true });
