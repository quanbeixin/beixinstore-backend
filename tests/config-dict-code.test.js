const { test } = require('node:test')
const assert = require('node:assert/strict')
let duplicate = false
let typeKey = 'package_category'
let calls = []
const conn = {
  beginTransaction: async () => calls.push('begin'),
  commit: async () => calls.push('commit'),
  rollback: async () => calls.push('rollback'),
  release: () => calls.push('release'),
  query: async (sql, params) => {
    if (sql.startsWith('SELECT')) return [[{ type_key: typeKey, item_code: '3' }]]
    if (sql.includes('UPDATE config_dict_items')) {
      if (duplicate) throw Object.assign(new Error('duplicate'), { code: 'ER_DUP_ENTRY' })
      calls.push(['dict', params[0]])
    } else calls.push(['packages', ...params])
    return [{ affectedRows: 1 }]
  },
}
require.cache[require.resolve('../utils/db')] = { exports: { getConnection: async () => conn } }
const Dict = require('../models/ConfigDict')
test('应用类型改码时同步包引用，重复冲突回滚且不改引用', async () => {
  await Dict.updateItem(1, { itemCode: '4', itemName: 'SEO' })
  assert.deepEqual(calls, ['begin', ['dict', '4'], ['packages', '4', '3'], 'commit', 'release'])
  calls = []
  duplicate = true
  await assert.rejects(Dict.updateItem(1, { itemCode: '2', itemName: 'SEO' }), { code: 'ER_DUP_ENTRY' })
  assert.deepEqual(calls, ['begin', 'rollback', 'release'])
})
test('同编码或其他类型修改不会误改包引用', async () => {
  duplicate = false
  for (const [type, code] of [['package_category', '3'], ['other', 'NEW']]) {
    calls = []
    typeKey = type
    await Dict.updateItem(1, { itemCode: code, itemName: '名称' })
    assert.equal(calls.some((call) => Array.isArray(call) && call[0] === 'packages'), false)
  }
})
