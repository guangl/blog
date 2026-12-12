'use strict';

const { createHash } = require('node:crypto');
const { extname } = require('node:path');
const { text } = require('node:stream/consumers');

async function readRoute(hexo, name) {
  const stream = hexo.route.get(name);
  if (!stream) throw new Error(`Missing Hexo route: ${name}`);
  return text(stream);
}

function emitAsset(hexo, filename, content) {
  const extension = extname(filename);
  const hash = createHash('sha256').update(content).digest('hex').slice(0, 16);
  const route = filename.slice(0, -extension.length) + '.' + hash + extension;
  hexo.route.set(route, content);
  return hexo.extend.helper.get('url_for').call(hexo, route);
}

module.exports = { readRoute, emitAsset };
