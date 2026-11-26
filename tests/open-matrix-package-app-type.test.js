const { test } = require('node:test')
const assert = require('node:assert/strict')
let rows = []
require.cache[require.resolve('../utils/db')] = { exports: { query: async (sql) => {
  if (sql.includes('FROM matrix_packages mp')) {
    assert.match(sql, /categoryDict.item_code = mp.app_type/)
    return [rows]
  }
  return [[]]
} } }
require.cache[require.resolve('../models/MatrixPackageDeliveryPlatform')] = { exports: { listByPackageIds: async () => new Map() } }
const { listOpenMatrixPackages } = require('../controllers/openMatrixPackageController')

test('开放接口保留字段包装，动态返回应用类型数字编码和值', async () => {
  const oldToken = process.env.MATRIX_PACKAGE_OPEN_API_TOKEN
  process.env.MATRIX_PACKAGE_OPEN_API_TOKEN = 'test-token'
  try {
    for (const [code, value, extra] of [[1, 'A1', { appTypeValue: 'A1' }], [2, 'CHATBOT', '{"appTypeValue":"CHATBOT"}'], [3, 'SEO', { appTypeValue: 'SEO' }], [4, 'NEW_TYPE', { appTypeValue: 'NEW_TYPE' }], [5, '', null]]) {
      rows = [{ id: 123, package_name: '测试包', domain_info: 'changed.com', contact_email: code === 1 ? 'contact@original.com' : 'contact@help.original.com', app_type: String(code), app_type_extra_json: extra }]
      let body
      await listOpenMatrixPackages({ query: { token: 'test-token' }, headers: {} }, {
        json: (payload) => { body = payload },
        status: () => assert.fail('不应返回错误状态'),
      })
      assert.equal(body.success, true)
      assert.deepEqual(body.data[0].appType, { description: '应用类型编码', value: code })
      assert.deepEqual(body.data[0].appTypeValue, { description: '应用类型值', value })
      assert.equal(body.data[0].package_name.value, '测试包')
      assert.equal(body.data[0].side_notes.value.operation.value.contactEmail.value, rows[0].contact_email)
    }
  } finally {
    if (oldToken === undefined) delete process.env.MATRIX_PACKAGE_OPEN_API_TOKEN
    else process.env.MATRIX_PACKAGE_OPEN_API_TOKEN = oldToken
  }
})
