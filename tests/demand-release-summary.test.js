const { test } = require('node:test')
const assert = require('node:assert/strict')
let delivered = false
let fail = true
let sends = 0
let demands = [{ name: '测试需求', owner_name: '张三', feishu_open_id: 'ou_test' }]
const db = {
  query: async (sql, params) => {
    if (sql.includes('GET_LOCK')) return [[{ acquired: 1 }]]
    if (sql.includes('RELEASE_LOCK')) return [[]]
    if (sql.includes('FROM notification_rules')) return [[{ id: 1, biz_line_id: 0 }]]
    if (sql.includes('FROM work_demands')) {
      assert.match(sql, /NOT IN \('DONE', 'CANCELLED'\)/)
      assert.equal(params[0], '2026-11-12')
      return [demands]
    }
    if (sql.startsWith('SELECT 1')) return [delivered ? [{}] : []]
    if (sql.startsWith('INSERT')) { delivered = true; return [{}] }
    throw new Error(sql)
  },
  release() {},
}
require.cache[require.resolve('../utils/db')] = { exports: { ...db, getConnection: async () => db } }
require.cache[require.resolve('../models/NotificationEvent')] = { exports: {
  processEvent: async ({ data }) => {
    sends++
    assert.equal(data.demand_count, 1)
    return { results: [{ status: fail ? 'failed' : 'success', success_count: fail ? 0 : 1 }] }
  },
} }
const { summaryWindow, buildSummary, buildEventData, dispatchScheduledNotifications } = require('../services/demandReleaseSummaryService')

test('18:50北京时间开始，跨年和午夜日期正确', () => {
  assert.equal(summaryWindow(new Date('2026-11-11T10:49:59Z')), null)
  assert.equal(summaryWindow(new Date('2026-11-11T10:50:00Z')), '2026-11-12')
  assert.equal(summaryWindow(new Date('2026-12-31T15:59:59Z')), '2027-01-01')
  assert.equal(summaryWindow(new Date('2026-12-31T16:00:00Z')), null)
})
test('生成真实@标签，无飞书身份时回退姓名，需求文本转义', () => {
  const result = buildSummary([
    { name: '<测试>', feishu_open_id: 'ou_test' },
    { name: '普通需求', owner_name: '李四' },
    { name: '无负责人' },
  ], '2026-11-12')
  assert.match(result.demand_summary, /&lt;测试&gt; {2}<at id=ou_test><\/at>/)
  assert.match(result.demand_summary, /李四/)
  assert.match(result.demand_summary, /未设置负责人/)
})
test('上午试发也读取明日真实数据，业务线过滤生效', async () => {
  const scopeDb = { query: async (sql, params) => {
    assert.match(sql, /AND bg.id = \?/)
    assert.deepEqual(params, ['2026-11-12', 7])
    return [demands]
  } }
  const data = await buildEventData(7, new Date('2026-11-11T00:00:00Z'), scopeDb)
  assert.equal(data.demand_count, 1)
})
test('失败重试，成功去重，无需求不发送', async () => {
  const now = new Date('2026-11-11T10:50:00Z')
  await dispatchScheduledNotifications(now)
  assert.equal(delivered, false)
  fail = false
  await dispatchScheduledNotifications(now)
  await dispatchScheduledNotifications(now)
  assert.equal(sends, 2)
  delivered = false
  demands = []
  await dispatchScheduledNotifications(now)
  assert.equal(sends, 2)
})
