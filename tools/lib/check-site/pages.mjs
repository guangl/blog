import { load } from 'cheerio';
import hexoUtil from 'hexo-util';
import { checkLinks, normalizeUrl } from './links.mjs';

export function isNoindex($) {
  // none 是 noindex, nofollow 的简写，同时检查 Google 专用的指令。
  return $('head meta[name="robots" i], head meta[name="googlebot" i]').toArray().some(meta =>
    ($(meta).attr('content') || '').toLowerCase().split(/[,\s]+/).some(value =>
      value === 'noindex' || value === 'none'));
}

function checkAccessibility({ $, path }, report) {
  report($('main, [role="main"]').length === 1, `${path}: missing main landmark`);
  const viewport = $('meta[name="viewport"]').attr('content') || '';
  report(viewport.includes('width=device-width'), `${path}: missing responsive viewport`);
  report(!/(?:maximum-scale|minimum-scale|user-scalable)/i.test(viewport),
    `${path}: viewport blocks zooming: ${viewport}`);
  // 键盘用户要能跳过顶栏和 Hero 直接到正文（WCAG 2.4.1）。目标 #main 必须带
  // tabindex="-1"，否则部分浏览器只滚动、不移动焦点。
  const skipLink = $('a.a11y-skip-link');
  report(skipLink.length === 1, `${path}: expected exactly one skip link, found ${skipLink.length}`);
  report(skipLink.attr('href') === '#main', `${path}: skip link must point at #main`);
  report($('#main').attr('tabindex') === '-1', `${path}: skip link target #main needs tabindex="-1"`);
  // skip link 本身也得是页面里第一个可聚焦元素，否则先按 Tab 还是落在顶栏上。
  const focusable = $('body a[href], body button, body input, body select, body textarea, body [tabindex]');
  report(focusable.length > 0 && focusable.first().is('a.a11y-skip-link'),
    `${path}: skip link must be the first focusable element in <body>`);
  // 无障碍：每页恰好一个 h1（lib/pages/accessibility.js 负责把多出来的降级成 h2、
  // 给列表页补视觉隐藏的 h1），且每张图都必须有 alt 属性——alt="" 表示装饰性图片，
  // 与「完全没有 alt」在无障碍树里是两回事。
  const h1List = $('h1');
  report(h1List.length === 1, `${path}: expected exactly one h1, found ${h1List.length}`);
  const imagesWithoutAlt = $('img').filter((_, image) => $(image).attr('alt') === undefined);
  report(imagesWithoutAlt.length === 0,
    `${path}: ${imagesWithoutAlt.length} image(s) without an alt attribute`);
}

function checkImages({ $, path }, { homeData, report }) {
  let firstPhoto;
  if (path === 'gallery/index.html') firstPhoto = $('.gallery img.gallery-photo').first()[0];
  if (path === 'index.html' && homeData.hero?.enabled !== true) {
    const picture = $('article .tag-plugin.grid picture').first();
    firstPhoto = picture.children('img')[0];
    if (firstPhoto) {
      const source = picture.children('source').first();
      const preload = $('head link[rel="preload"][as="image"]');
      report(preload.length === 1 && preload.attr('type') === source.attr('type')
        && preload.attr('imagesrcset') === source.attr('srcset') && !preload.attr('href')
        && preload.attr('fetchpriority') === 'high', 'Homepage photo preload must match the preferred source');
      report(Boolean(preload.attr('imagesizes')) && picture.children('source, img').toArray()
        .every(node => $(node).attr('sizes') === preload.attr('imagesizes')),
        'Homepage photo preload and picture sizes must agree');
    }
  }
  if (firstPhoto) {
    report($(firstPhoto).attr('fetchpriority') === 'high',
      `${path}: first visible photo must have high fetch priority`);
  }
  // 图片优化管线：改写过的图必须是 <picture> + srcset，且带尺寸（避免 CLS）
  $('picture > img').each((_, image) => {
    const $image = $(image);
    if (!$image.closest('.brand-image').length) {
      report(Boolean($image.attr('srcset')), `${path}: <picture> img without srcset: ${$image.attr('src')}`);
    }
    report(Boolean($image.attr('width')) && Boolean($image.attr('height')),
      `${path}: <picture> img without width/height: ${$image.attr('src')}`);
    report(!$image.attr('data-src'), `${path}: <picture> img still carries the theme's data-src`);
  });
  // 首页 / 相册的首屏照片与首页头像立即加载，其余静态图片使用原生懒加载。
  // data: 占位图保留给主题动态图片的兼容适配器。
  $('img').each((_, image) => {
    const $image = $(image);
    if (/^data:/i.test($image.attr('src') || '')) return;
    const firstScreenAvatar = path === 'index.html' && $image.is('[no-lazy]')
      && $image.attr('src') === '/images/avatar.png';
    report($image.attr('loading') === (firstScreenAvatar || image === firstPhoto ? 'eager' : 'lazy'),
      `${path}: incorrect image loading priority: ${$image.attr('src')}`);
  });
}

function checkRuntime({ $, path, url }, { site, report }) {
  report($('style[data-stellar-critical]').text().length > 0,
    `${path}: critical styles missing`);
  report($('link[rel="stylesheet"]').length === 0,
    `${path}: render-blocking stylesheet remains`);
  const fullStyles = $('link[rel="preload"][as="style"][href^="/site-assets/main."]');
  report(fullStyles.length === 1 && fullStyles.attr('onload')?.includes("this.rel='stylesheet'"),
    `${path}: asynchronous full stylesheet missing`);
  const fallbackStyles = load($('noscript').html() || '')('link[rel="stylesheet"]');
  report(fallbackStyles.attr('href') === fullStyles.attr('href'),
    `${path}: stylesheet fallback for disabled JavaScript missing`);
  report($('img.lazy[data-src]').length === 0,
    `${path}: static images still require JavaScript to load`);
  const core = $('script[src^="/site-assets/core."][defer]');
  report(core.length === 1, `${path}: shared deferred core bundle missing`);
  report($('script[src]:not([defer], [async], [type="module"])').length === 0,
    `${path}: parser-blocking external script remains`);
  report(core.attr('data-stellar-permalink') === site.host
    || normalizeUrl(core.attr('data-stellar-permalink')) === normalizeUrl(url.href.replace(/index\.html$/, '')),
    `${path}: deferred script has an incorrect page permalink`);
  report($('script[type="module"][src^="/site-assets/runtime."]').length === 1,
    `${path}: bundled runtime missing`);
  let extensions;
  try {
    extensions = JSON.parse($('#stellar-runtime-config').text())?.extensions;
  } catch {
    return report(false, `${path}: invalid runtime manifest`);
  }
  if (!Array.isArray(extensions)) return report(false, `${path}: missing runtime extensions`);
  const lazy = extensions.find(extension => extension.id === 'lazy-loading');
  report(lazy?.config?.asset?.startsWith('/site-assets/lazyload.'),
    `${path}: lazy loader is not local`);
  report(!extensions.some(extension => ['reveal', 'card-hover'].includes(extension.id)),
    `${path}: decorative animations still load`);
}

function checkMetadata({ $, path, raw }, { site, config, report }) {
  report(!hexoUtil.unescapeHTML(raw).includes('https://guangl.github.io/blog'), `${path}: stale GitHub Pages URL`);
  report(Boolean($('title').text().trim()), `${path}: missing title`);
  report(Boolean($('meta[name="description"]').attr('content')), `${path}: missing description`);
  // scripts/canonical-notice.js 关掉了主题的「非法克隆站 / 官方备用站」浮层，
  // 每个页面都必须保留 opt-out 标记，逻辑可在共享延后执行的脚本里。
  report(raw.includes('data-stellar-no-canonical-tip'), `${path}: missing the canonical-notice opt-out script`);
  // 社交卡片：图片不能被兜底成站点头像（1:1、280px），卡片类型要是大图卡片。
  const ogImage = ($('meta[property="og:image"]').attr('content') || '').trim();
  const avatar = new URL(config.avatar, site).href;
  report(ogImage.length > 0, `${path}: missing og:image`);
  report(/^https?:\/\//.test(ogImage), `${path}: og:image must be an absolute URL: ${ogImage}`);
  report(ogImage !== avatar, `${path}: og:image falls back to the site avatar: ${ogImage}`);
  report(($('meta[name="twitter:card"]').attr('content') || '') === 'summary_large_image',
    `${path}: twitter:card should be summary_large_image`);
  // SEO：作者 CDN 的占位图不应出现在页面里（应使用本站 fallbacks.cover / avatar）
  report(!raw.includes('cdn-x/placeholder'), `${path}: references theme author placeholder CDN`);
  const canonical = $('link[rel="canonical"]');
  if (path !== '404.html') {
    report(canonical.length === 1, `${path}: expected one canonical URL`);
    // 主题输出裸 Unicode 路径，new URL() 会做百分号编码；两者语义相同，比较时统一解码。
    report(normalizeUrl(canonical.attr('href')) === normalizeUrl(new URL(path.replace(/index\.html$/, ''), site).href),
      `${path}: incorrect canonical URL`);
  } else {
    report(canonical.length === 0, '404 page must not have a canonical URL');
    report(['none', 'noindex', 'noindex, nofollow'].includes($('meta[name="robots"]').attr('content')), '404 page must not be indexed');
  }
  report(!$('body').text().includes('CC BY-NC-SA'), `${path}: license conflicts with repository CC BY 4.0`);
}

// 每个 JSON-LD 块只解析一次。统一图片字段后直接交给搜索与站点地图检查。
export function collectArticles({ $, path }, report) {
  const articles = [];
  for (const block of $('script[type="application/ld+json"]').toArray()) {
    let data;
    try {
      data = JSON.parse($(block).text());
    } catch {
      report(false, `${path}: invalid structured data`);
      continue;
    }
    for (const item of Array.isArray(data) ? data : [data]) {
      if (item?.['@type'] !== 'BlogPosting') continue;
      if (!URL.canParse(item.url)) {
        report(false, `${path}: invalid structured data URL: ${item.url}`);
        continue;
      }
      const images = (Array.isArray(item.image) ? item.image : [item.image])
        .map(entry => typeof entry === 'string' ? entry : entry?.url)
        .filter(value => typeof value === 'string' && value.length > 0);
      for (const value of images) {
        report(/^https?:\/\//.test(value), `${path}: structured data image is not absolute: ${value}`);
      }
      articles.push({ headline: item.headline, url: item.url, images });
    }
  }
  return articles;
}

export function checkPage(page, context) {
  checkMetadata(page, context);
  checkAccessibility(page, context.report);
  checkImages(page, context);
  checkRuntime(page, context);
  checkLinks(page, context.localTarget);
  return collectArticles(page, context.report);
}
