'use strict';

// Hexo 与线上体检共享这份策略。此模块不依赖 Hexo，也不读写文件。
// Stellar 在页面内嵌脚本和样式，因此保留 unsafe-inline。新增第三方服务时，
// 需同时更新此处和 deploy/server-setup.sh，并通过产物检查比对两套 CSP。

// 主题运行时按需加载的第三方来源（见 public/js/runtime/extensions/）
const SCRIPT_SOURCES = [
  "'self'",
  "'unsafe-inline'",
  "https://gcore.jsdelivr.net", // mermaid、marked
  "https://unpkg.com", // swiper
  "https://cdnjs.cloudflare.com" // MathJax（仅含公式的页面）
];

// 相册的 lightbox 扩展按需加载 Fancybox 样式表。
const STYLE_SOURCES = [
  "'self'",
  "'unsafe-inline'",
  "https://gcore.jsdelivr.net" // Fancybox（@fancyapps/ui）
];

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  `script-src ${SCRIPT_SOURCES.join(" ")}`,
  `style-src ${STYLE_SOURCES.join(" ")}`,
  "img-src 'self' data:",
  // MathJax 从 cdnjs 加载公式字体。
  "font-src 'self' data: https://cdnjs.cloudflare.com",
  "media-src 'self'",
  "frame-src 'self'",
  "connect-src 'self' https://api.github.com", // 仓库信息卡片
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests"
].join("; ");

const STRICT_TRANSPORT_SECURITY = "max-age=31536000; includeSubDomains";

const SECURITY_HEADERS = {
  "Strict-Transport-Security": STRICT_TRANSPORT_SECURITY,
  "Content-Security-Policy": CONTENT_SECURITY_POLICY,
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  // 只允许本站资源被本站页面引用，避免被其它站当图床 / 脚本源
  "Cross-Origin-Resource-Policy": "same-origin"
};

// Cloudflare 会将重叠规则的同名头用逗号拼接，因此按互斥目录和扩展名分组。
// site-assets/ 中的文件名必须含内容指纹。原始主题文件只有查询串版本号，
// 保持短缓存，不能获得 immutable。HTML 继续使用 Pages 默认的回源校验。
const ASSET_CACHE = "public, max-age=86400, stale-while-revalidate=604800";
const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";
const FEED_CACHE = "public, max-age=3600, stale-while-revalidate=86400";

const CACHE_RULES = [
  ["/site-assets/*", IMMUTABLE_CACHE],
  ["/css/*", ASSET_CACHE],
  ["/js/*", ASSET_CACHE],
  ["/*.jpg", ASSET_CACHE],
  ["/*.jpeg", ASSET_CACHE],
  ["/*.png", ASSET_CACHE],
  ["/*.webp", ASSET_CACHE],
  ["/*.avif", ASSET_CACHE],
  ["/*.svg", ASSET_CACHE],
  ["/*.ico", ASSET_CACHE],
  ["/*.gif", ASSET_CACHE],
  ["/search.json", FEED_CACHE],
  ["/*.xml", FEED_CACHE],
  ["/robots.txt", FEED_CACHE]
];

function renderHeadersFile() {
  const rules = [
    ['/*', SECURITY_HEADERS],
    ...CACHE_RULES.map(([pattern, value]) => [pattern, { 'Cache-Control': value }])
  ];
  return rules.map(([pattern, headers]) => [
    pattern,
    ...Object.entries(headers).map(([name, value]) => `  ${name}: ${value}`)
  ].join('\n')).join('\n\n') + '\n';
}

module.exports = { SECURITY_HEADERS, renderHeadersFile };
