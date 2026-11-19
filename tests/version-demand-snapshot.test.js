const { test } = require('node:test')
const assert = require('node:assert/strict')
require.cache[require.resolve('../utils/db')] = { exports: {} }
const { buildSnapshot, inactiveFeaturesFromSnapshot } = require('../services/versionDemandSnapshot')

test('新版本使用新计划，旧版本回传保留原有生效状态', () => {
  const info = JSON.stringify({ features: ['Adjust SDK 接入'] })
  const before = [{ id: 'REQ1', name: 'Adjust SDK 接入', operating_app_package_ids: [] }]
  const old = buildSnapshot(info, 7, before)
  const after = [{ ...before[0], operating_app_package_ids: [7] }]
  const next = buildSnapshot(info, 7, after)
  assert.deepEqual(inactiveFeaturesFromSnapshot(old), ['Adjust SDK 接入'])
  assert.deepEqual(inactiveFeaturesFromSnapshot(next), [])
  assert.deepEqual(buildSnapshot(info, 7, after, old), old)
  assert.equal(old[0].demand_id, 'REQ1')
})

test('未配置范围默认生效，明确空范围不生效，新功能独立取首次回传计划', () => {
  const old = buildSnapshot('{"features":["旧需求"]}', 7, [{ id: 'REQ1', name: '旧需求', operating_app_package_ids: null }])
  const updated = buildSnapshot('{/* comment */"features":["旧需求","新增需求",]}', 7, [
    { id: 'REQ1', name: '旧需求', operating_app_package_ids: [] },
    { id: 'REQ2', name: '新增需求', operating_app_package_ids: [] },
  ], old)
  assert.equal(updated[0].effective, true)
  assert.deepEqual(inactiveFeaturesFromSnapshot(updated), ['新增需求'])
})
