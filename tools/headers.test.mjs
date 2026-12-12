import assert from 'node:assert/strict';
import test from 'node:test';
import policy from '../lib/headers.js';
import { headersFor, parseHeadersFile } from './lib/headers.mjs';

test('preview preserves every security header checked by the live audit', () => {
  const rules = parseHeadersFile(policy.renderHeadersFile());
  const expected = Object.fromEntries(Object.entries(policy.SECURITY_HEADERS)
    .map(([name, value]) => [name.toLowerCase(), value]));
  assert.deepEqual(headersFor(rules, '/posts/index.html'), expected);
  assert.ok(expected['content-security-policy']);
  assert.equal(expected['cache-control'], undefined);
});

test('cache rules distinguish fingerprinted assets, nested images, feeds and pages', () => {
  const rules = parseHeadersFile(policy.renderHeadersFile());
  const cache = path => headersFor(rules, path)['cache-control'];
  assert.match(cache('/site-assets/runtime.abcdef0123456789.js'), /immutable/);
  assert.match(cache('/2026/09/13/photo/cover.jpg'), /max-age=86400/);
  assert.match(cache('/search.json'), /max-age=3600/);
  assert.equal(cache('/photo/coverXjpg'), undefined);
  assert.equal(cache('/about/'), undefined);
});

test('header parser accepts consecutive rules and values containing URLs', () => {
  const text = [
    '# Comment', '/*', '  X-Link: https://example.org/Photo:1', '  # Comment',
    '/feed', '\tCache-Control: max-age=60', ''
  ].join('\r\n');
  assert.deepEqual(parseHeadersFile(text), [
    { pattern: '/*', headers: { 'x-link': 'https://example.org/Photo:1' } },
    { pattern: '/feed', headers: { 'cache-control': 'max-age=60' } }
  ]);
});
