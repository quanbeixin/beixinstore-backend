const { test } = require('node:test')
const assert = require('node:assert/strict')
const values = { 1: 'A1', 2: 'CHATBOT', 3: 'SEO', 4: 'NEW_APP' }
let savedType = 1
require.cache[require.resolve('../utils/db')] = { exports: { query: async (sql, params) => {
  if (sql.includes('FROM config_dict_items') && sql.includes('enabled = 1')) {
    return [params[0] === 'package_category' && !values[params[1]] ? [] : [{ item_code: params[1] }]]
  }
  if (sql.includes('INSERT INTO matrix_packages')) {
    assert.equal((sql.match(/\?/g) || []).length, params.length)
    savedType = params[2]
    return [{ insertId: 123 }]
  }
  if (sql.includes('WHERE mp.id = ?')) {
    assert.match(sql, /category.extra_json/)
    return [[{ id: 123, app_type: String(savedType), app_type_extra: { appTypeValue: values[savedType] } }]]
  }
  throw new Error(sql)
} } }
const MatrixPackage = require('../models/MatrixPackage')

test('默认A1数字编码，新类别从字典动态校验，保存并返回数字和值', async () => {
  for (const appType of [undefined, 2, 3, 4]) {
    const payload = { package_name: '测试包', domain_info: 'example.com' }
    if (appType !== undefined) payload.appType = appType
    const result = await MatrixPackage.create(payload, 1)
    assert.equal(result.appType, appType || 1)
    assert.equal(result.appTypeValue, values[appType || 1])
    assert.equal(typeof result.appType, 'number')
  }
})
test('拒绝未配置编码和旧文本编码', async () => {
  for (const appType of [99, 'A1', '', 0]) {
    await assert.rejects(MatrixPackage.normalizePayload({ package_name: '测试包', appType }), /应用类型不合法/)
  }
})
