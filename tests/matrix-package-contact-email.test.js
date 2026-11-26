const { test } = require('node:test')
const assert = require('node:assert/strict')
const { buildContactEmail } = require('../utils/matrixPackageContactEmail')

test('历史和新包规则，域名清理与多域名兼容', () => {
  const domain = ' HTTPS://Example.COM/path,second.com '
  assert.equal(buildContactEmail(domain, { legacy: true }), 'contact@example.com')
  assert.equal(buildContactEmail(domain), 'contact@help.example.com')
  assert.equal(buildContactEmail(''), '')
})
