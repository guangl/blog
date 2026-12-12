// 支持本站 _headers 使用的路径、单个星号通配和缩进的键值对。
// 统一小写头名，保留值中的冒号和大小写，用于产物检查与本地浏览器预览。
export function parseHeadersFile(text) {
  const rules = [];
  let current = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trimEnd();
    if (!line || /^\s*#/.test(line)) continue;
    if (!/^\s/.test(line)) {
      current = { pattern: line, headers: {} };
      rules.push(current);
      continue;
    }
    const separator = line.indexOf(':');
    if (!current || separator < 0) continue;
    const name = line.slice(0, separator).trim().toLowerCase();
    if (name) current.headers[name] = line.slice(separator + 1).trim();
  }
  return rules;
}

function patternMatches(pattern, pathname) {
  // 每条规则至多有一个星号，可跨目录匹配。
  const wildcard = pattern.indexOf('*');
  if (wildcard === -1) return pattern === pathname;
  return pathname.length >= pattern.length - 1
    && pathname.startsWith(pattern.slice(0, wildcard))
    && pathname.endsWith(pattern.slice(wildcard + 1));
}

export function headersFor(rules, pathname) {
  const merged = {};
  for (const rule of rules) {
    if (patternMatches(rule.pattern, pathname)) Object.assign(merged, rule.headers);
  }
  return merged;
}
