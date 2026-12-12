/* global hexo */
'use strict';

const { renderHeadersFile } = require('../lib/headers');

hexo.extend.generator.register('cloudflare-headers', () => ({
  path: '_headers',
  data: renderHeadersFile()
}));
