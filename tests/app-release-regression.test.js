const { test } = require('node:test')
const assert = require('node:assert/strict')
const sent = []
const queries = []
let managers = [{ id: 12, display_name: '管理员', feishu_open_id: 'test-manager' }]
let applicant = []
require.cache[require.resolve('../utils/db')] = { exports: { query: async (sql, params) => { queries.push({ sql, params }); return [sql.includes('FROM users\n') ? applicant : managers] } } }
require.cache[require.resolve('../utils/notificationSender')] = { exports: { sendNotification: async (payload) => { sent.push(payload); return { success: true } } } }
const service = require('../services/appVersionReleaseNotificationService')

test('双向回归状态变化均通知发版管理员，重复状态不通知', async () => {
  for (const [before, after] of [['PENDING', 'PASSED'], ['PASSED', 'PENDING']]) {
    const result = await service.notifyRegressionStatusChanged({
      beforeRelease: { regression_status: before },
      afterRelease: { id: 1, app_name: 'Photora', app_version: '0.1.8', regression_status: after },
      operatorName: '回归人员',
    })
    assert.equal(result.success, true)
  }
  assert.equal(sent.length, 2)
  assert.match(sent[0].content, /待回归 → 回归通过/)
  assert.match(sent[1].content, /回归通过 → 待回归/)
  assert.equal(sent[0].targets[0].target_id, 'test-manager')
  assert.match(sent[0].content, /Photora/)
  assert.match(sent[0].content, /回归人员/)
  await service.notifyRegressionStatusChanged({ beforeRelease: { regression_status: 'PASSED' }, afterRelease: { regression_status: 'PASSED' } })
  assert.equal(sent.length, 2)
})

require.cache[require.resolve('../middleware/auth')] = { exports: Object.assign((req, res, next) => next(), { requirePermission: () => (req, res, next) => next() }) }
require.cache[require.resolve('../controllers/appVersionReleaseController')] = { exports: new Proxy({}, { get: () => (req, res, next) => next() }) }
const router = require('../routes/appVersionReleaseRoutes')
const gate = router.stack.find((layer) => layer.route?.path === '/:id/regression').route.stack[0].handle

test('超级管理员及回归管理员可操作，兼容已有 ROLE_10 角色名称', () => {
  for (const access of [{ is_super_admin: true }, { role_keys: ['APP_VERSION_REGRESSION_MANAGER'] }, { role_keys: ['ROLE_10'], role_names: ['App版本回归管理员'] }]) {
    let allowed = false
    gate({ userAccess: access }, {}, () => { allowed = true })
    assert.equal(allowed, true)
  }
  for (const access of [{ role_keys: ['APP_RELEASE_MANAGER'] }, {}]) {
    let status
    const res = { status(code) { status = code; return this }, json() {} }
    gate({ userAccess: access }, res, () => assert.fail('不应放行'))
    assert.equal(status, 403)
  }
})


test('新申请通知同时查询发版及回归管理员，回归变更不额外通知回归管理员', async () => {
  await service.notifyApplicationCreated([{ id: 1, app_name: 'Photora' }])
  const applicationQuery = queries.at(-1)
  assert.ok(applicationQuery.params.includes('APP_RELEASE_MANAGER'))
  assert.ok(applicationQuery.params.includes('APP_VERSION_REGRESSION_MANAGER'))
  assert.match(applicationQuery.sql, /app版本回归管理员/)
  assert.match(applicationQuery.sql, /SELECT DISTINCT/)
  assert.equal(sent.at(-1).metadata.source, 'app_version_release_application_created')
  await service.notifyRegressionStatusChanged({ beforeRelease: { regression_status: 'PENDING' }, afterRelease: { id: 1, regression_status: 'PASSED' } })
  assert.equal(queries.at(-1).params.includes('APP_VERSION_REGRESSION_MANAGER'), false)
})

test('双向变更通知申请人，同管理员去重，无管理员仍通知申请人', async () => {
  for (const [before, after] of [['PENDING', 'PASSED'], ['PASSED', 'PENDING']]) {
    applicant = [{ id: 85, display_name: '申请人', feishu_open_id: 'test-applicant' }]
    await service.notifyRegressionStatusChanged({ beforeRelease: { regression_status: before }, afterRelease: { applicant_user_id: 85, regression_status: after } })
    assert.deepEqual(sent.at(-1).targets.map((target) => target.target_id), ['test-manager', 'test-applicant'])
  }
  applicant = managers
  await service.notifyRegressionStatusChanged({ beforeRelease: { regression_status: 'PENDING' }, afterRelease: { applicant_user_id: 12, regression_status: 'PASSED' } })
  assert.equal(sent.at(-1).targets.length, 1)
  managers = []
  applicant = [{ id: 85, display_name: '申请人', feishu_open_id: 'test-applicant' }]
  await service.notifyRegressionStatusChanged({ beforeRelease: { regression_status: 'PENDING' }, afterRelease: { applicant_user_id: 85, regression_status: 'PASSED' } })
  assert.equal(sent.at(-1).targets[0].target_id, 'test-applicant')
  applicant = []
  const count = sent.length
  const result = await service.notifyRegressionStatusChanged({ beforeRelease: { regression_status: 'PENDING' }, afterRelease: { applicant_user_id: 85, regression_status: 'PASSED' } })
  assert.equal(result.reason, 'NO_REGRESSION_NOTIFICATION_TARGETS')
  assert.equal(sent.length, count)
})
