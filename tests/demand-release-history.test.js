const { test } = require('node:test')
const assert = require('node:assert/strict')
require.cache[require.resolve('../utils/db')] = { exports: {} }
const { recordChange } = require('../services/demandReleaseHistory')
test('新增修改清空均记录，相同日期不记录，保留操作人及来源', async () => {
  for (const [before, after, count] of [[null, '2026-11-12', 1], ['2026-11-12', '2026-11-13', 1], ['2026-11-12', null, 1], ['2026-11-12', '2026-11-12', 0]]) {
    const writes = []
    const conn = { query: async (sql, params) => {
      if (sql.startsWith('SELECT')) return [[{ expected_release_date: after }]]
      writes.push(params)
      return [{}]
    } }
    await recordChange(conn, 'REQ912', before, 123, 'MANUAL')
    assert.equal(writes.length, count)
    if (count) { assert.equal(writes[0][1], 123); assert.equal(writes[0][4], 'MANUAL') }
  }
})
