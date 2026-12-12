import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// 独立 Archify 查看器原样发布，不经过主题的 HTML 处理。
export function checkDiagram({ path, $, raw }, { config, report }) {
  const diagram = /^\d{4}\/\d{2}\/\d{2}\/([^/]+)\/(archify-[\w-]+\/index\.html)$/.exec(path);
  if (!diagram) return false;
  const [, slug, filename] = diagram;
  const asset = `_posts/${slug}/${filename}`;
  if (!config.skip_render?.includes(asset)) return false;
  const source = resolve(config.source_dir, asset);
  report(existsSync(source) && readFileSync(source, 'utf8') === raw, `${path}: diagram differs from its source asset`);
  report($('meta[name="generator"]').attr('content')?.startsWith('archify '), `${path}: missing Archify generator`);
  report($('.diagram-container > svg [data-node-id]').length > 0, `${path}: missing architecture nodes`);
  const evidence = JSON.parse($('#archify-source-evidence-data').text() || '{}');
  report(evidence.verified === true && evidence.referenceCount > 0, `${path}: missing verified source references`);
  return true;
}

export function checkProtectedPage({ path, $ }, { indexFiles, report }) {
  report($('meta[name="robots"]').attr('content')?.split(/,\s*/).includes('noindex'), `${path}: missing noindex`);
  report($('article.md-text #essay-unlock input[type="password"]').length === 1,
    `${path}: missing protected page form`);
  report($('#essay-content[hidden]').length === 1 && $('#essay-content').html()?.trim() === '',
    `${path}: protected article must be empty until unlocked`);
  for (const [name, text] of Object.entries(indexFiles)) {
    report(!text.includes(path.replace(/index\.html$/, '')), `${path}: listed in ${name}`);
  }
}

export function checkHomepage({ $, raw }, { config, site, homeData, report }) {
  const categoryRoot = new URL(`${config.category_dir}/`, site).href;
  const homeHeadline = (homeData.headline || '').trim();
  if (homeData.hero?.enabled === true) {
    report(Boolean(homeHeadline) && $('.wiki-hero h1').text().trim() === homeHeadline,
      'Native homepage hero is missing or does not show the configured headline');
    report($('.wiki-hero a[href="#start"]').length > 0, 'Homepage reading anchor link is missing');
  } else {
    // Hero 关掉时首页必须直接进正文：不能残留 Hero 容器，否则说明配置和数据对不上。
    report($('.wiki-hero').length === 0,
      'Homepage still renders the wiki hero although hero.enabled is false');
  }
  const topics = $('article nav.home-topics a[href]');
  report(topics.length > 0 && topics.toArray().every(link =>
    new URL($(link).attr('href'), site).href.startsWith(categoryRoot)
    && $(link).find('.ui-collection__description').text().trim()),
    'Homepage topic directory must render category links with descriptions');
  report($('article a[href="/notebooks/"]').length > 0, 'Homepage is missing its notebooks link');
  $('svg use[href^="#home-icon-"]').each((_, use) => {
    const target = $(use).attr('href');
    report($(target).children().length > 0, `Homepage icon has no drawing: ${target}`);
  });
  $('.brand-image img[no-lazy]').each((_, image) => {
    const webp = $(image).siblings('source[type="image/webp"]');
    const candidates = (webp.attr('srcset') || '').split(',').map(entry => entry.trim().split(/\s+/));
    report(candidates.map(([, density]) => density).join(' ') === '1x 2x 3x',
      'Homepage brand image is missing a display density');
  });
  // 阅读锚点本身两态都要有：Hero 关闭时主题仍会输出它，正文从这里开始。
  report($('#start').length === 1, 'Homepage reading anchor is missing');
  // `inject.head_end` 里的图标链接与 Hero 对比度遮罩，删了就要在这里报出来
  report($('link[rel="icon"][href="/favicon.ico"]').length === 1, 'Homepage is missing the /favicon.ico icon link');
  report($('link[rel="apple-touch-icon"][href="/apple-touch-icon.png"]').length === 1,
    'Homepage is missing the apple-touch-icon link');
  report(raw.includes('--text-banner: #fff !important'),
    'Homepage is missing the hero contrast override (inject.head_end)');
  report($('.ds-ghinfo, [data-api*="api.github.com"]').length === 0, 'Homepage still requests GitHub API');

  // 搜索引擎验证与备案信息仅在配置中启用时检查。
  const seo = config.seo || {};
  const seoMeta = {
    google: 'google-site-verification',
    bing: 'msvalidate.01'
  };
  for (const [key, name] of Object.entries(seoMeta)) {
    const token = ((seo.verification || {})[key] || '').trim();
    if (!token) continue;
    report($(`meta[name="${name}"]`).attr('content') === token, `Homepage is missing the ${name} verification meta`);
  }
  const beian = config.beian || {};
  const icp = (beian.icp || '').trim();
  if (icp) {
    report($.html().includes(icp), `Homepage is missing the ICP filing number: ${icp}`);
    report($('a[href^="https://beian.miit.gov.cn"]').length > 0,
      'The ICP filing number must link to https://beian.miit.gov.cn');
  }
  const police = (beian.police || '').trim();
  if (police) {
    report($.html().includes(police), `Homepage is missing the police filing number: ${police}`);
  }
}

export function checkPhotoCard($, slug, params, report) {
  const card = $('div.photo-meta');
  report(card.length === 1, `${slug}: expected exactly one 拍摄参数 card, found ${card.length}`);
  const text = card.text();
  for (const [key, value] of Object.entries(params)) {
    report(text.includes(String(value)), `${slug}: 拍摄参数 ${key} 没有渲染到页面上：${value}`);
  }
}

export function checkGallery({ $, raw }, { site, report }) {
  report(!/<!--\s*gallery(?:-[\w-]+)?\s*-->/.test(raw), 'gallery/index.html still contains a gallery placeholder');
  const galleryItems = [];
  const groupIds = $('h2#photography, h2#illustrations').map((_, node) => node.attribs.id).get();
  report(groupIds.join(',') === 'photography,illustrations', 'Gallery must show photography before illustrations');
  report($('article a[href="#illustrations"]').length > 0, 'Gallery is missing its jump link to illustrations');
  for (const group of groupIds) {
    const section = $(`h2#${group}`).nextUntil('h2');
    const grid = section.filter('.gallery');
    report(grid.find('img.gallery-photo').length > 0 || section.text().includes('暂无图片'),
      `Gallery group needs images or an empty-state message: ${group}`);
    grid.find('img.gallery-photo').each((_, node) => {
      const image = $(node);
      const zoom = image.closest('a[href]');
      const caption = image.closest('figure').find('figcaption');
      const source = caption.find('a[href]');
      const alt = image.attr('alt')?.trim();
      report(zoom.attr('data-fancybox') === `gallery-${group}` && zoom.attr('tabindex') !== '-1',
        `Gallery image needs a keyboard-accessible link in its lightbox group: ${alt}`);
      report(Boolean(alt) && caption.text().includes(alt) && source.length === 1 && Boolean(source.text().trim()),
        `Gallery image needs a description and an article link: ${alt}`);
      galleryItems.push({ group, alt, href: new URL(zoom.attr('href') || '', site).href,
        article: new URL(source.attr('href') || '', site).href });
    });
  }
  return galleryItems;
}
