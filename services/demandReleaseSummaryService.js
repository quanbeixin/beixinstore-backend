const pool = require('../utils/db')
const NotificationEvent = require('../models/NotificationEvent')
const { reminderWindow } = require('./demandReleaseReminderService')

const EVENT_TYPE = 'demand_release_tomorrow_summary'

function summaryWindow(now = new Date()) {
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(now)
  return time >= '18:50' ? reminderWindow(now) : null
}

function escapeText(value) {
  return String(value || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function buildSummary(demands, releaseDate) {
  return {
    expected_release_date: releaseDate,
    demand_count: demands.length,
    demand_summary: demands.map((demand, index) => {
      const openId = String(demand.feishu_open_id || '').trim()
      const owner = /^ou_[a-zA-Z0-9_-]+$/.test(openId)
        ? `<at id=${openId}></at>`
        : escapeText(demand.owner_name || '未设置负责人')
      return `${index + 1}. ${escapeText(demand.name)}  ${owner}`
    }).join('\n'),
  }
}

async function buildEventData(businessLineId = 0, now = new Date(), db = pool) {
  // 试发读取真实明日需求，不受18:50时间限制。
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now).reduce((result, part) => ({ ...result, [part.type]: part.value }), {})
  const tomorrow = reminderWindow(new Date(`${parts.year}-${parts.month}-${parts.day}T12:00:00+08:00`))
  const params = [tomorrow]
  let scope = ''
  if (Number(businessLineId)) { scope = ' AND bg.id = ?'; params.push(Number(businessLineId)) }
  const [demands] = await db.query(
    `SELECT d.id, d.name, u.feishu_open_id, COALESCE(NULLIF(u.real_name, ''), u.username) AS owner_name
     FROM work_demands d
     LEFT JOIN users u ON u.id = d.owner_user_id
     LEFT JOIN config_dict_items bg ON bg.type_key = 'business_group' AND bg.item_code = d.business_group_code
     WHERE d.expected_release_date = ? AND d.status NOT IN ('DONE', 'CANCELLED')${scope}
     ORDER BY d.id`, params,
  )
  return buildSummary(demands, tomorrow)
}

async function dispatchScheduledNotifications(now = new Date()) {
  const releaseDate = summaryWindow(now)
  if (!releaseDate) return
  const conn = await pool.getConnection()
  let locked = false
  try {
    const [lock] = await conn.query("SELECT GET_LOCK('demand_release_tomorrow_summary', 0) AS acquired")
    locked = Number(lock[0]?.acquired) === 1
    if (!locked) return
    const [rules] = await conn.query('SELECT id, biz_line_id FROM notification_rules WHERE enabled = 1 AND event_type = ?', [EVENT_TYPE])
    for (const rule of rules) {
      try {
        const [sent] = await conn.query('SELECT 1 FROM demand_release_summary_deliveries WHERE rule_id = ? AND release_date = ?', [rule.id, releaseDate])
        if (sent.length) continue
        const data = await buildEventData(rule.biz_line_id, now, conn)
        if (!data.demand_count) continue
        const result = await NotificationEvent.processEvent({ eventType: EVENT_TYPE, data, targetRuleIds: [Number(rule.id)] })
        if (result.results?.some((item) => item.status === 'success' && item.success_count > 0)) {
          await conn.query('INSERT IGNORE INTO demand_release_summary_deliveries (rule_id, release_date) VALUES (?, ?)', [rule.id, releaseDate])
        }
      } catch (error) { console.error('明天待上线需求内容通知失败:', error.message) }
    }
  } finally {
    try { if (locked) await conn.query("SELECT RELEASE_LOCK('demand_release_tomorrow_summary')") }
    finally { conn.release() }
  }
}

module.exports = { EVENT_TYPE, summaryWindow, buildSummary, buildEventData, dispatchScheduledNotifications }
