const { test } = require('node:test')
const assert = require('node:assert/strict')
let saved = 'contact@old.com'
let fail = false
let writes = []
const conn = {
  beginTransaction: async () => writes.push('begin'),
  query: async (sql, params) => {
    if (sql.startsWith('UPDATE matrix_packages')) {
      if (fail) throw new Error('保存失败')
      saved = params[0]
      writes.push('email')
    } else writes.push('note')
    return [{}]
  },
  commit: async () => writes.push('commit'),
  rollback: async () => writes.push('rollback'),
  release: () => writes.push('release'),
}
require.cache[require.resolve('../utils/db')] = { exports: {
  query: async () => [[{ note_type: 'OPERATION', content: '{}' }]],
  getConnection: async () => conn,
} }
require.cache[require.resolve('../models/MatrixPackage')] = { exports: { getById: async () => ({ id: 1, contactEmail: saved }) } }
const Notes = require('../models/MatrixPackageSideNote')
test('手动保存邮箱并回显，未提交邮箱时不覆盖，格式错误拒绝', async () => {
  const result = await Notes.patchFields(1, 'OPERATION', { fields: { contactEmail: ' custom@example.com ' } }, 85)
  assert.equal(result[0].contactEmail, 'custom@example.com')
  assert.deepEqual(writes, ['begin', 'note', 'email', 'commit', 'release'])
  writes = []
  await Notes.patchFields(1, 'OPERATION', { fields: { appName: '测试' } }, 85)
  assert.equal(saved, 'custom@example.com')
  assert.equal(writes.includes('email'), false)
  writes = []
  await assert.rejects(Notes.patchFields(1, 'OPERATION', { fields: { contactEmail: 'invalid' } }), /联系邮箱格式/)
  assert.deepEqual(writes, [])
})
test('邮箱同步失败则回滚补充信息更新', async () => {
  fail = true
  writes = []
  await assert.rejects(Notes.patchFields(1, 'OPERATION', { fields: { contactEmail: 'new@example.com' } }), /保存失败/)
  assert.deepEqual(writes, ['begin', 'note', 'rollback', 'release'])
})
