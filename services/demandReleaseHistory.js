const pool = require('../utils/db')

async function captureDate(connection, demandId) {
  const [[row]] = await connection.query('SELECT expected_release_date FROM work_demands WHERE id = ? FOR UPDATE', [demandId])
  return row?.expected_release_date || null
}

async function recordChange(connection, demandId, before, operatorId = null, source = 'SYSTEM') {
  const [[row]] = await connection.query('SELECT expected_release_date FROM work_demands WHERE id = ?', [demandId])
  const after = row?.expected_release_date || null
  const date = (value) => value ? String(value).slice(0, 10) : null
  if (date(before) === date(after)) return
  await connection.query(
    `INSERT INTO demand_release_date_history (demand_id, operator_user_id, operator_name, before_date, after_date, source)
     SELECT ?, ?, COALESCE(NULLIF(real_name, ''), username), ?, ?, ? FROM users WHERE id = ?
     UNION ALL SELECT ?, NULL, '系统', ?, ?, ? WHERE ? IS NULL`,
    [demandId, operatorId, date(before), date(after), source, operatorId, demandId, date(before), date(after), source, operatorId],
  )
}

async function list(demandId) {
  const [rows] = await pool.query(
    `SELECT id, operator_user_id, operator_name, before_date, after_date, source,
      DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS created_at
     FROM demand_release_date_history WHERE demand_id = ? ORDER BY created_at DESC, id DESC`, [demandId],
  )
  return rows
}
module.exports = { captureDate, recordChange, list }
