import { existsSync, statSync } from 'node:fs';
import { resolve, sep } from 'node:path';

// 主题会混用裸 Unicode 路径和百分号编码。保留转义过的斜杠等保留字符。
export function normalizeUrl(value) {
  try {
    const url = new URL(value);
    url.pathname = decodeURI(url.pathname);
    return url.href;
  } catch {
    return value;
  }
}

export function createLocalTarget({ config, site, output, report }) {
  const verified = new Set();
  return function localTarget(value, base, context) {
    if (!value || /^(?:#|data:|mailto:|tel:|javascript:)/i.test(value)) return;
    let target;
    try {
      const url = new URL(value, base);
      if (url.origin !== site.origin) return;
      if (url.pathname === config.root.replace(/\/$/, '')) url.pathname += '/';
      if (!url.pathname.startsWith(config.root)) {
        return report(false, `${context}: link leaves ${config.root}: ${value}`);
      }
      target = resolve(output, decodeURIComponent(url.pathname.slice(config.root.length)));
    } catch {
      return report(false, `${context}: invalid local URL: ${value}`);
    }
    if (target !== output && !target.startsWith(output + sep)) {
      return report(false, `${context}: path escapes output: ${value}`);
    }
    if (verified.has(target)) return;
    if (!existsSync(target)) {
      return report(false, `${context}: missing local target: ${value}`);
    }
    if (statSync(target).isDirectory() && !existsSync(resolve(target, 'index.html'))) {
      return report(false, `${context}: missing directory index: ${value}`);
    }
    verified.add(target);
  };
}

// 浏览器按空白读取候选 URL，逗号也可能是 data: 或文件名的一部分。
export function checkLinks({ $, url, path }, localTarget) {
  $('a[href], link[href], script[src], img[src], img[data-src], source[srcset]').each((_, element) => {
    for (const attribute of ['href', 'src', 'data-src']) {
      localTarget($(element).attr(attribute), url, path);
    }
  });
  $('img[srcset], source[srcset], link[imagesrcset]').each((_, element) => {
    const candidates = $(element).attr('srcset') || $(element).attr('imagesrcset') || '';
    for (const [, src] of candidates.matchAll(/(\S+?)(?:,(?=\s|$)|\s+[^,]*,?|$)/g)) {
      localTarget(src, url, path);
    }
  });
}
