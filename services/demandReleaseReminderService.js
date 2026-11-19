const pool = require('../utils/db')
const NotificationEvent = require('../models/NotificationEvent')

const EVENT_TYPE = 'demand_release_pre_remind'

function reminderWindow(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now).reduce((result, part) => ({ ...result, [part.type]: part.value }), {})
  if (Number(parts.hour) * 60 + Number(parts.minute) < 570) return null
  const tomorrow = new Date(`${parts.year}-${parts.month}-${parts.day}T00:00:00Z`)
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1)
  return tomorrow.toISOString().slice(0, 10)
}

async function dispatchScheduledNotifications(now = new Date()) {
  const releaseDate = reminderWindow(now)
  if (!releaseDate) return
  const conn = await pool.getConnection()
  let locked = false
  try {
    const [lockRows] = await conn.query("SELECT GET_LOCK('demand_release_pre_remind', 0) AS acquired")
    locked = Number(lockRows[0]?.acquired) === 1
    if (!locked) return
    const [rules] = await conn.query(
      'SELECT id, biz_line_id FROM notification_rules WHERE enabled = 1 AND event_type = ?', [EVENT_TYPE],
    )
    if (!rules.length) return
    const [demands] = await conn.query(
      `SELECT d.id, d.name, bg.id AS business_line_id
       FROM work_demands d
       LEFT JOIN config_dict_items bg ON bg.type_key = 'business_group' AND bg.item_code = d.business_group_code
       WHERE d.expected_release_date = ? AND d.status NOT IN ('DONE', 'CANCELLED')
         AND d.group_chat_mode IN ('auto', 'bind') AND TRIM(COALESCE(d.group_chat_id, '')) <> ''`, [releaseDate],
    )
    for (const demand of demands) {
      for (const rule of rules) {
        if (Number(rule.biz_line_id) && Number(rule.biz_line_id) !== Number(demand.business_line_id)) continue
        const [sent] = await conn.query(
          'SELECT 1 FROM demand_release_reminder_deliveries WHERE demand_id = ? AND release_date = ?',
          [demand.id, releaseDate],
        )
        if (sent.length) break
        try {
          const result = await NotificationEvent.processEvent({
            eventType: EVENT_TYPE,
            data: { demand_id: demand.id, demand_name: demand.name, expected_release_date: releaseDate },
            operatorUserId: null, targetRuleIds: [Number(rule.id)],
          })
          if (result.results?.some((item) => item.status === 'success' && item.success_count > 0)) {
            await conn.query(
              'INSERT IGNORE INTO demand_release_reminder_deliveries (demand_id, release_date, rule_id) VALUES (?, ?, ?)',
              [demand.id, releaseDate, rule.id],
            )
          }
        } catch (error) {
          console.error(`需求上线预提醒失败 ${demand.id}:`, error.message)
        }
      }
    }
  } finally {
    try {
      if (locked) await conn.query("SELECT RELEASE_LOCK('demand_release_pre_remind')")
    } finally { conn.release() }
  }
}

module.exports = { dispatchScheduledNotifications, reminderWindow }
