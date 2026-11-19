const pool = require('../utils/db')
const { backfillSnapshots } = require('../services/versionDemandSnapshot')

async function main() {
  try {
    const count = await backfillSnapshots()
    console.log(`已初始化 ${count} 个版本的需求生效快照`)
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

main()
