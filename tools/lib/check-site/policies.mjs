import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parseHeadersFile } from '../headers.mjs';

// robots.txt 的抓取策略：默认封禁、搜索引擎与 AI 搜索放行、AI 训练与数据采集拒绝。
// 改策略时这里的期望值要一起改；只做「组是否被整体放行/封禁」的粗粒度判断。
function parseRobots(text) {
  const groups = [];
  let current = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) continue;
    const [rawKey, ...rest] = line.split(':');
    const key = rawKey.trim().toLowerCase();
    const value = rest.join(':').trim();
    if (key === 'user-agent') {
      // 连续多个 User-agent 属于同一组；已经写过规则则另起一组。
      if (!current || current.rules.length > 0) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
    } else if (current && (key === 'allow' || key === 'disallow')) {
      current.rules.push({ key, value });
    }
  }
  return groups;
}

function checkRobots({ output, site, report }) {
  const robotsText = readFileSync(resolve(output, 'robots.txt'), 'utf8');
  report(robotsText.includes(new URL('sitemap.xml', site).href), 'robots.txt has wrong sitemap URL');
  const robotsGroups = parseRobots(robotsText);
  const robotsGroup = agent => robotsGroups.find(group => group.agents.includes(agent));
  const robotsBlocksAll = group => group.rules.some(rule => rule.key === 'disallow' && rule.value === '/');
  const robotsAllowsAll = group => group.rules.some(rule => rule.key === 'allow' && rule.value === '/');

  const defaultRobotsGroup = robotsGroup('*');
  report(!!defaultRobotsGroup && robotsBlocksAll(defaultRobotsGroup),
    'robots.txt must block every crawler by default (User-agent: * / Disallow: /)');
  for (const agent of ['googlebot', 'bingbot', 'baiduspider']) {
    const group = robotsGroup(agent);
    report(!!group && robotsAllowsAll(group) && !robotsBlocksAll(group),
      `robots.txt must allow the ${agent} search crawler`);
  }
  // 「可以引用我、不要拿去训练」是这份策略的核心取舍：AI 搜索与用户触发抓取放行，
  // AI 训练与数据采集继续拒绝。名单调整时这两组期望值必须同步。
  for (const agent of ['oai-searchbot', 'chatgpt-user', 'claude-searchbot', 'claude-user',
    'perplexitybot', 'perplexity-user', 'meta-externalfetcher']) {
    const group = robotsGroup(agent);
    report(!!group && robotsAllowsAll(group) && !robotsBlocksAll(group),
      `robots.txt must allow the ${agent} AI search crawler`);
  }
  for (const agent of ['gptbot', 'claudebot', 'ccbot', 'bytespider', 'google-extended',
    'applebot-extended', 'meta-externalagent']) {
    const group = robotsGroup(agent);
    report(!!group && robotsBlocksAll(group),
      `robots.txt must keep the ${agent} AI training crawler blocked`);
  }
}

function checkHeaders({ output, report }, assets) {
  const headerBlocks = parseHeadersFile(readFileSync(resolve(output, '_headers'), 'utf8'));
  const catchAll = headerBlocks.find(block => block.pattern === '/*');
  report(Boolean(catchAll), '_headers is missing the catch-all /* block');
  if (catchAll) {
    for (const name of ['strict-transport-security', 'content-security-policy', 'x-content-type-options',
      'x-frame-options', 'referrer-policy', 'permissions-policy']) {
      report(Boolean(catchAll.headers[name]), `_headers: /* is missing ${name}`);
    }
    report(!catchAll.headers['cache-control'],
      '_headers: /* must not set Cache-Control (Cloudflare comma-joins overlapping rules)');
    const csp = catchAll.headers['content-security-policy'] || '';
    for (const token of ["default-src 'self'", "frame-ancestors 'none'", "object-src 'none'",
      'https://gcore.jsdelivr.net', 'https://unpkg.com', 'https://cdnjs.cloudflare.com',
      'connect-src \'self\' https://api.github.com']) {
      report(csp.includes(token), `_headers: CSP is missing ${token}`);
    }
    // MathJax 的字形从 cdnjs 拉，font-src 漏了就是一堆豆腐块
    report(/font-src[^;]*cdnjs\.cloudflare\.com/.test(csp), '_headers: CSP font-src does not allow MathJax fonts');
    // 相册页的 Fancybox 样式表来自 jsdelivr，style-src 漏了灯箱就是死的（点了没反应）
    report(/style-src[^;]*gcore\.jsdelivr\.net/.test(csp), '_headers: CSP style-src does not allow the lightbox stylesheet');
  }
  for (const pattern of ['/css/*', '/js/*', '/site-assets/*', '/*.jpg', '/*.webp', '/*.avif']) {
    report(headerBlocks.some(block => block.pattern === pattern && block.headers['cache-control']),
      `_headers: missing Cache-Control for ${pattern}`);
  }
  for (const block of headerBlocks) {
    const immutable = (block.headers['cache-control'] || '').includes('immutable');
    report(immutable === (block.pattern === '/site-assets/*'),
      `_headers: immutable cache must be limited to /site-assets/*: ${block.pattern}`);
  }
  for (const asset of assets) {
    report(/\.[a-f0-9]{16}\.(?:css|js|mjs|txt)$/.test(asset),
      `Long-cached asset has no content fingerprint: ${asset}`);
  }
  report(headerBlocks.length <= 100, `_headers has ${headerBlocks.length} rules, Cloudflare allows 100`);

  // 第二条通道（腾讯云 ECS + Nginx）不认 `_headers` 文件，安全头是在
  // deploy/server-setup.sh 的 Nginx 模板里另写一遍的。两处的 CSP 字符串必须逐字符相同，
  // 否则同一个站点在两条通道上的策略会悄悄分叉。这里直接比对。
  const nginxConfig = readFileSync('deploy/server-setup.sh', 'utf8');
  const nginxCsp = /add_header Content-Security-Policy "([^"]+)"/.exec(nginxConfig);
  report(Boolean(nginxCsp), 'deploy/server-setup.sh is missing the Nginx Content-Security-Policy header');
  if (nginxCsp && catchAll) {
    report(nginxCsp[1] === catchAll.headers['content-security-policy'],
      'CSP differs between lib/headers.js and deploy/server-setup.sh');
  }
  for (const header of ['X-Frame-Options', 'Permissions-Policy', 'Cross-Origin-Resource-Policy']) {
    report(new RegExp(`add_header ${header} "`).test(nginxConfig),
      `deploy/server-setup.sh is missing the Nginx ${header} header`);
  }
}

function checkIndexNow({ config, output, report }) {
  const indexnowKey = (config.seo?.indexnow_key || '').trim();
  if (indexnowKey) {
    const keyFile = resolve(output, `${indexnowKey}.txt`);
    report(indexnowKey.length >= 8, 'IndexNow key must be at least 8 characters');
    report(existsSync(keyFile), `Missing IndexNow key file: ${indexnowKey}.txt`);
    if (existsSync(keyFile)) {
      report(readFileSync(keyFile, 'utf8').trim() === indexnowKey, 'IndexNow key file content does not match seo.indexnow_key');
    }
  }
}

function checkIcons({ output, report }) {
  // 站内自定义图标（source/_data/icons.yml）：顶栏用了 default:camera，图标集里没有
  // 对应条目时主题只会渲染一个空 svg，页面照常通过——这里守住它真的被合并进去了。
  const dirIconKeys = ['default:camera'];
  const iconSetsPath = resolve(output, 'js/icons/default.json');
  if (existsSync(iconSetsPath)) {
    const iconSets = JSON.parse(readFileSync(iconSetsPath, 'utf8'));
    for (const key of dirIconKeys) {
      report(Boolean(iconSets.default && iconSets.default[key]),
        `js/icons/default.json is missing ${key}（检查 source/_data/icons.yml）`);
    }
  }
}

function checkDocs(report) {
  // README 与文档之间用相对路径互相引用。这些链接不参与站点构建，所以断了也没人会发现；
  // 2026-10-17 就出现过 docs/ 整个目录从工作区消失、而所有检查照常通过的情况。
  // 这里把「仓库内的文档链接」也纳入自检。
  for (const doc of ['README.md', 'docs/domain-deployment.md', 'docs/mainland-hosting.md', 'docs/site-audit.md']) {
    if (!existsSync(doc)) {
      report(false, `Missing documentation file: ${doc}`);
      continue;
    }
    const text = readFileSync(doc, 'utf8');
    for (const match of text.matchAll(/\]\((?!https?:|#|mailto:)([^)#\s]+\.(?:md|yml|sh|js|mjs|conf|txt))/g)) {
      const target = resolve(dirname(doc), decodeURIComponent(match[1]));
      report(existsSync(target), `${doc}: link points at a missing file: ${match[1]}`);
    }
  }
}

export function checkPolicies(context, assets) {
  checkRobots(context);
  checkHeaders(context, assets);
  checkIndexNow(context);
  checkIcons(context);
  checkDocs(context.report);
}
