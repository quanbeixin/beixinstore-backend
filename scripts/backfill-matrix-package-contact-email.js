require('dotenv').config()
const pool = require('../utils/db')
const { buildContactEmail } = require('../utils/matrixPackageContactEmail')

async function main() {
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    const [rows] = await conn.query('SELECT id, domain_info FROM matrix_packages WHERE contact_email IS NULL FOR UPDATE')
    for (const row of rows) {
      await conn.query('UPDATE matrix_packages SET contact_email = ?, updated_at = updated_at WHERE id = ? AND contact_email IS NULL',
        [buildContactEmail(row.domain_info, { legacy: true }), row.id])
    }
    await conn.commit()
    console.log(`已按旧规则保存 ${rows.length} 个历史矩阵包的联系邮箱`)
  } catch (error) {
    await conn.rollback()
    throw error
  } finally { conn.release() }
}

main().catch((error) => { console.error(error.message); process.exitCode = 1 }).finally(() => pool.end())
