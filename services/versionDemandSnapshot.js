const pool = require('../utils/db')

function normalizeDemandFeature(value) {
  return String(value || '').trim().replace(/\s+/g, ' ').toLowerCase()
}

function stripVersionInfoComments(value) {
  const source = String(value || '')
  let result = ''
  let inString = false
  let escaped = false
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index]
    const next = source[index + 1]
    if (inString) {
      result += char
      if (escaped) escaped = false
      else if (char === '\\') escaped = true
      else if (char === '"') inString = false
    } else if (char === '"') {
      inString = true
      result += char
    } else if (char === '/' && next === '/') {
      index += 2
      while (index < source.length && source[index] !== '\n') index += 1
      result += '\n'
    } else if (char === '/' && next === '*') {
      index += 2
      while (index < source.length && !(source[index] === '*' && source[index + 1] === '/')) index += 1
      index += 1
    } else {
      result += char
    }
  }
  return result.replace(/,\s*([}\]])/g, '$1')
}

function readVersionFeatures(value) {
  try {
    const parsed = JSON.parse(stripVersionInfoComments(value))
    return Array.isArray(parsed?.features) ? parsed.features : []
  } catch {
    return []
  }
}

function readPackageIds(value) {
  try {
    const parsed = Array.isArray(value) ? value : JSON.parse(String(value || ''))
    return Array.isArray(parsed) ? parsed.map(Number).filter((id) => Number.isInteger(id) && id > 0) : null
  } catch {
    return null
  }
}


function readSnapshot(value) {
  if (!value) return []
  const parsed = typeof value === 'string' ? JSON.parse(value) : value
  return Array.isArray(parsed) ? parsed : []
}

function buildSnapshot(versionInfo, packageId, demands, previous = []) {
  const existing = new Map(previous.map((item) => [normalizeDemandFeature(item.feature), item]))
  const byName = new Map(demands.map((item) => [normalizeDemandFeature(item.name), item]))
  for (const feature of readVersionFeatures(versionInfo)) {
    const key = normalizeDemandFeature(feature)
    if (!key || existing.has(key)) continue
    const demand = byName.get(key)
    const ids = readPackageIds(demand?.operating_app_package_ids)
    existing.set(key, { feature: String(feature), demand_id: demand?.id || null, effective: ids === null || ids.includes(Number(packageId)) })
  }
  return [...existing.values()]
}

async function snapshotVersion(connection, row, demands) {
  const snapshot = buildSnapshot(row.version_info, row.matrix_package_id, demands, readSnapshot(row.demand_effectiveness_snapshot))
  await connection.query('UPDATE matrix_package_versions SET demand_effectiveness_snapshot = ?, updated_at = updated_at WHERE id = ?', [JSON.stringify(snapshot), row.id])
  return snapshot
}

async function backfillSnapshots() {
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const [demands] = await connection.query('SELECT id, name, operating_app_package_ids FROM work_demands WHERE COALESCE(requires_app_release, 0) = 1 ORDER BY id FOR UPDATE')
    const [versions] = await connection.query('SELECT id, matrix_package_id, version_info, demand_effectiveness_snapshot FROM matrix_package_versions WHERE demand_effectiveness_snapshot IS NULL FOR UPDATE')
    for (const version of versions) await snapshotVersion(connection, version, demands)
    await connection.commit()
    return versions.length
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

function inactiveFeaturesFromSnapshot(value) {
  return readSnapshot(value).filter((item) => item.effective === false).map((item) => item.feature)
}

module.exports = { buildSnapshot, snapshotVersion, backfillSnapshots, inactiveFeaturesFromSnapshot }
