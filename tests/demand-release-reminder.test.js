const { test } = require('node:test')
const assert = require('node:assert/strict')
let delivered = false
let sends = 0
let fail = false
let locked = 0
const conn = {
  query: async (sql) => {
    if (sql.includes('GET_LOCK')) { locked++; return [[{ acquired: 1 }]] }
    if (sql.includes('RELEASE_LOCK')) { locked--; return [[]] }
    if (sql.includes('FROM notification_rules')) return [[{ id: 1, biz_line_id: 0 }]]
    if (sql.includes('FROM work_demands')) {
      assert.match(sql, /NOT IN \('DONE', 'CANCELLED'\)/)
      assert.match(sql, /group_chat_mode IN/)
      return [[{ id: 'REQ912', name: '测试' }]]
    }
    if (sql.startsWith('SELECT 1')) return [delivered ? [{}] : []]
    if (sql.startsWith('INSERT')) { delivered = true; return [{}] }
    throw new Error(sql)
  },
  release: () => assert.equal(locked, 0),
}
require.cache[require.resolve('../utils/db')] = { exports: { getConnection: async () => conn } }
require.cache[require.resolve('../models/NotificationEvent')] = { exports: {
  processEvent: async () => {
    sends++
    return { results: [{ status: fail ? 'failed' : 'success', success_count: fail ? 0 : 1 }] }
  },
} }
const { reminderWindow, dispatchScheduledNotifications } = require('../services/demandReleaseReminderService')

test('按北京时间判断09:30，并正确跨月跨年', () => {
  assert.equal(reminderWindow(new Date('2026-11-11T01:29:59Z')), null)
  assert.equal(reminderWindow(new Date('2026-11-11T01:30:00Z')), '2026-11-12')
  assert.equal(reminderWindow(new Date('2026-12-31T14:00:00Z')), '2027-01-01')
})
test('失败可重试，发送成功后不重复发送，释放互斥锁', async () => {
  const now = new Date('2026-11-11T01:30:00Z')
  fail = true
  await dispatchScheduledNotifications(now)
  assert.equal(delivered, false)
  fail = false
  await dispatchScheduledNotifications(now)
  await dispatchScheduledNotifications(now)
  assert.equal(sends, 2)
  assert.equal(delivered, true)
})
