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

test('未上架忽略旧快照实时计算，已上架保留快照且无需读取当前计划', async () => {
  const { resolveInactiveFeatures } = require('../services/versionDemandSnapshot')
  const row = {
    matrix_package_id: 109,
    version_info: JSON.stringify({ features: ['启动屏UI优化'] }),
    demand_effectiveness_snapshot: [{ feature: '启动屏UI优化', demand_id: 'REQ942', effective: true }],
  }
  const demands = [{ id: 'REQ942', name: '启动屏UI优化', operating_app_package_ids: [30] }]
  const connection = { query: async () => [demands] }
  assert.deepEqual(await resolveInactiveFeatures([row], connection), [['启动屏UI优化']])
  demands[0].operating_app_package_ids = [109]
  assert.deepEqual(await resolveInactiveFeatures([row], connection), [[]])
  const frozen = { ...row, demand_effectiveness_frozen_at: '2026-11-24 12:00:00' }
  assert.deepEqual(await resolveInactiveFeatures([frozen], { query: () => { throw Error('不应读取当前配置') } }), [[]])
})

test('上架覆盖未冻结旧快照，重复上架不覆盖历史，缺少版本信息时等待后续上传', async () => {
  const { freezeVersion } = require('../services/versionDemandSnapshot')
  const row = {
    id: 111, matrix_package_id: 109,
    version_info: JSON.stringify({ features: ['启动屏UI优化'] }),
    demand_effectiveness_snapshot: [{ feature: '启动屏UI优化', effective: true }],
  }
  const demands = [{ id: 'REQ942', name: '启动屏UI优化', operating_app_package_ids: [] }]
  let writes = 0
  const connection = { query: async (sql, params) => {
    if (sql.startsWith('SELECT')) return [[row]]
    writes += 1
    assert.equal(JSON.parse(params[0])[0].effective, false)
    assert.match(sql, /demand_effectiveness_frozen_at = NOW\(\)/)
    row.demand_effectiveness_frozen_at = '2026-11-24 12:00:00'
    return [{ affectedRows: 1 }]
  } }
  await freezeVersion(connection, 109, '0.0.4', demands)
  demands[0].operating_app_package_ids = [109]
  await freezeVersion(connection, 109, '0.0.4', demands)
  assert.equal(writes, 1)
  await freezeVersion({ query: async () => [[]] }, 109, '0.0.5', demands)
})

test('历史初始化仅处理已上架版本，保留已有快照，事务失败交由调用方回滚', async () => {
  const { backfillSnapshots } = require('../services/versionDemandSnapshot')
  const old = [{ feature: '启动屏UI优化', effective: false }]
  const connection = { query: async (sql, params) => {
    if (sql.includes('FROM work_demands')) return [[]]
    if (sql.includes('SELECT v.*')) {
      assert.match(sql, /release_status = 'LISTED' OR r.listed_at IS NOT NULL/)
      assert.match(sql, /demand_effectiveness_frozen_at IS NULL/)
      return [[{ id: 111, demand_effectiveness_snapshot: old }]]
    }
    assert.deepEqual(JSON.parse(params[0]), old)
    return [{ affectedRows: 1 }]
  } }
  assert.equal(await backfillSnapshots(connection), 1)
  await assert.rejects(backfillSnapshots({ query: async () => { throw Error('数据库失败') } }), /数据库失败/)
})

test('已上架版本重复上传保留冻结状态，写入失败会回滚并释放连接', async () => {
  const pool = require('../utils/db')
  const Version = require('../models/MatrixPackageVersion')
  const demands = [{ id: 'REQ942', name: '启动屏UI优化', operating_app_package_ids: [109] }]
  const row = { id: 111, matrix_package_id: 109, version_number: '0.0.4',
    version_info: '{"features":["启动屏UI优化"]}', demand_effectiveness_frozen_at: '2026-11-24 12:00:00',
    demand_effectiveness_snapshot: [{ feature: '启动屏UI优化', effective: false }] }
  const events = []
  let fail = false
  pool.getConnection = async () => ({
    beginTransaction: async () => events.push('begin'),
    commit: async () => events.push('commit'),
    rollback: async () => events.push('rollback'),
    release: () => events.push('release'),
    query: async (sql) => {
      if (sql.includes('FROM work_demands')) return [demands]
      if (sql.includes('INSERT INTO matrix_package_versions')) {
        if (fail) throw Error('上传失败')
        return [{ affectedRows: 1 }]
      }
      if (sql.includes('FROM app_version_releases')) return [[{ id: 212 }]]
      if (sql.includes('SELECT * FROM matrix_package_versions')) return [[row]]
      throw Error(`不应覆盖已冻结版本: ${sql}`)
    },
  })
  pool.query = async () => [[row]]
  try {
    const result = await Version.upsert({ matrixPackageId: 109, versionNumber: '0.0.4', versionInfo: row.version_info })
    assert.deepEqual(result.inactive_features, ['启动屏UI优化'])
    assert.deepEqual(events, ['begin', 'commit', 'release'])
    events.length = 0
    fail = true
    await assert.rejects(Version.upsert({ matrixPackageId: 109, versionNumber: '0.0.4' }), /上传失败/)
    assert.deepEqual(events, ['begin', 'rollback', 'release'])
  } finally {
    delete pool.getConnection
    delete pool.query
  }
})
