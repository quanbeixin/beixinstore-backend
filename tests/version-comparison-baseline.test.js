const { test } = require('node:test')
const assert = require('node:assert/strict')
const { selectVersionComparisonBaseline: select } = require('../utils/versionComparisonBaseline')
const versions = (...numbers) => numbers.map((version_number) => ({ version_number }))

test('历史版本跳过更高与相同版本，按版本号选择而非上架时间', () => {
  assert.equal(select('0.0.6', versions('0.0.7', '0.0.4', '0.0.6', '0.0.5')).version_number, '0.0.5')
  assert.equal(select('0.0.6', versions('0.0.7', '0.0.4')).version_number, '0.0.4')
})

test('逐段数字比较支持多位数、跨段及不同段数', () => {
  assert.equal(select('0.0.10', versions('0.0.9', '0.0.11', '0.0.2')).version_number, '0.0.9')
  assert.equal(select('1.0.0', versions('0.9.99', '1.0', '0.10.0')).version_number, '0.10.0')
  assert.equal(select('1.1', versions('1', '1.0.1')).version_number, '1.0.1')
})

test('无低版本或不可解析版本时不选择错误基准，同版本优先保留最新记录', () => {
  for (const current of ['0.0.1', '', 'invalid']) {
    assert.equal(select(current, versions('0.0.1', '0.0.2', 'invalid')), null)
  }
  assert.equal(select('0.0.6', []), null)
  const rows = versions('0.0.5', '0.0.5')
  assert.equal(select('0.0.6', rows), rows[0])
})
