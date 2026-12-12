/* global hexo */
'use strict';

const { load } = require('cheerio');
const { readRoute } = require('../lib/routes');
const { prepareHome } = require('../lib/pages/home');
const { improveAccessibility } = require('../lib/pages/accessibility');
const { updateMetadata } = require('../lib/pages/metadata');
const { createImages } = require('../lib/pages/images');
const { createScripts } = require('../lib/pages/scripts');
const { createStyles } = require('../lib/pages/styles');

// 每次生成重新获取主题资源。各页共用资源缓存，但只保留当前页的 DOM。
hexo.extend.filter.register('after_generate', async () => {
  const images = await createImages(hexo);
  const scripts = await createScripts(hexo);
  const styles = await createStyles(hexo);

  for (const route of hexo.route.list()) {
    if (!route.endsWith('.html')) continue;
    const html = await readRoute(hexo, route);
    // 独立的文章附件（如 Archify 查看器）必须逐字节原样发布。
    if (!html.includes('stellar-runtime-config')) continue;
    const $ = load(html);
    if (!$('#stellar-runtime-config').length) continue;

    improveAccessibility($, route);
    updateMetadata($, hexo.config, hexo.theme.config.fallbacks);
    await images($, route);
    if (route === 'index.html') prepareHome($, hexo);
    await scripts($, route);
    // 必须在图片、首页内容和 SVG 图标就位后再从最终 DOM 提取关键 CSS。
    styles($, route);
    hexo.route.set(route, $.html());
  }
}, 110);
