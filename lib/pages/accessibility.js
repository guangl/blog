'use strict';

const VISUALLY_HIDDEN = 'a11y-visually-hidden';
const SKIP_LINK = 'a11y-skip-link';

const A11Y_CSS = `<style>
.${VISUALLY_HIDDEN}{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}
.${SKIP_LINK}{position:absolute;top:-4em;left:0;z-index:100;padding:.6em 1em;background:#fff;color:#111;font-weight:600;text-decoration:none;border-radius:0 0 .4em 0;box-shadow:0 1px 4px rgba(0,0,0,.3)}
.${SKIP_LINK}:focus{top:0}
</style>`;

function listingHeading(path) {
  const clean = path.replace(/index\.html$/, '').replace(/\/+$/, '').replace(/\/page\/\d+$/, '');
  if (clean === 'posts') return '所有文章';
  if (clean === 'archives') return '归档';
  if (clean === 'categories') return '分类';
  if (clean === 'tags') return '标签';
  if (clean === 'settings') return '设置';
  if (clean === 'notebooks') return '笔记本';
  if (/^notebooks\/dba$/.test(clean)) return 'DBA 手记';
  const notebookTag = /^notebooks\/dba\/tags\/(.+?)$/.exec(clean);
  if (notebookTag) return `DBA 手记：${notebookTag[1]}`;
  const month = /^archives\/(\d{4})\/(\d{2})$/.exec(clean);
  if (month) return `${month[1]} 年 ${Number(month[2])} 月归档`;
  const year = /^archives\/(\d{4})$/.exec(clean);
  if (year) return `${year[1]} 年归档`;
  if (clean.startsWith('categories/')) return `分类：${clean.slice('categories/'.length)}`;
  if (clean.startsWith('tags/')) return `标签：${clean.slice('tags/'.length)}`;
  return '';
}

function improveAccessibility($, route) {
  const viewport = $('meta[name="viewport"][content]');
  if (viewport.length) {
    const settings = viewport.attr('content').split(',').map(token => token.trim())
      .filter(token => token && !/^(maximum-scale|minimum-scale|user-scalable)\s*=/i.test(token));
    viewport.attr('content', settings.join(', '));
  }

  const main = $('main#main');
  const headings = $('h1');
  headings.slice(1).each((_, heading) => {
    heading.name = 'h2';
  });
  if (!headings.length) {
    const heading = listingHeading(route);
    if (heading) main.prepend($('<h1>').addClass(VISUALLY_HIDDEN).text(heading));
  }

  $('img:not([alt])').each((_, element) => {
    const image = $(element);
    const decorative = image.hasClass('bg') || image.closest('[aria-hidden="true"]').length;
    const title = decorative ? '' : image.closest('.post-cover').siblings('.post-title').first().text();
    image.attr('alt', title.replace(/\s+/g, ' ').trim());
  });

  if (main.length && !$('a.' + SKIP_LINK).length) {
    main.attr('tabindex', '-1');
    $('body').prepend($('<a href="#main">').addClass(SKIP_LINK).text('跳到主要内容'));
  }
  if (!$('style').text().includes('.' + SKIP_LINK + '{')) $('head').append(A11Y_CSS);
}

module.exports = { improveAccessibility };
