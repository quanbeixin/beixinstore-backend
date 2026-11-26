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

async function loadDemands(connection, lock = false) {
  const [demands] = await connection.query(
    `SELECT id, name, operating_app_package_ids FROM work_demands
     WHERE COALESCE(requires_app_release, 0) = 1 ORDER BY id${lock ? ' FOR UPDATE' : ''}`,
  )
  return demands
}

// Reads never change a frozen version. Unlisted versions use today's plan.
async function resolveInactiveFeatures(rows, connection = pool) {
  const demands = rows.some((row) => !row.demand_effectiveness_frozen_at)
    ? await loadDemands(connection)
    : []
  return rows.map((row) => inactiveFeaturesFromSnapshot(
    row.demand_effectiveness_frozen_at
      ? row.demand_effectiveness_snapshot
      : buildSnapshot(row.version_info, row.matrix_package_id, demands),
  ))
}

async function freezeVersion(connection, packageId, versionNumber, demands) {
  const [versions] = await connection.query(
    `SELECT * FROM matrix_package_versions
     WHERE matrix_package_id = ? AND version_number = ? FOR UPDATE`,
    [packageId, versionNumber],
  )
  const row = versions[0]
  // A version listed once stays frozen, even if the release status changes later.
  if (!row || row.demand_effectiveness_frozen_at) return
  const snapshot = buildSnapshot(row.version_info, row.matrix_package_id, demands)
  await connection.query(
    `UPDATE matrix_package_versions SET demand_effectiveness_snapshot = ?,
     demand_effectiveness_frozen_at = NOW(), updated_at = updated_at WHERE id = ?`,
    [JSON.stringify(snapshot), row.id],
  )
}

// Compatibility backfill for historical listed versions without a snapshot.
// Existing snapshots are retained because past plans cannot be reconstructed.
async function backfillSnapshots(connection = null) {
  const conn = connection || await pool.getConnection()
  try {
    if (!connection) await conn.beginTransaction()
    const demands = await loadDemands(conn, true)
    const [versions] = await conn.query(
      `SELECT v.* FROM matrix_package_versions v
       WHERE v.demand_effectiveness_frozen_at IS NULL
         AND EXISTS (SELECT 1 FROM app_version_releases r
           WHERE r.matrix_package_id = v.matrix_package_id
             AND r.app_version = v.version_number
             AND (r.release_status = 'LISTED' OR r.listed_at IS NOT NULL))
       FOR UPDATE`,
    )
    for (const row of versions) {
      const snapshot = row.demand_effectiveness_snapshot == null
        ? buildSnapshot(row.version_info, row.matrix_package_id, demands)
        : readSnapshot(row.demand_effectiveness_snapshot)
      await conn.query(
        `UPDATE matrix_package_versions SET demand_effectiveness_snapshot = ?,
         demand_effectiveness_frozen_at = NOW(), updated_at = updated_at WHERE id = ?`,
        [JSON.stringify(snapshot), row.id],
      )
    }
    if (!connection) await conn.commit()
    return versions.length
  } catch (error) {
    if (!connection) await conn.rollback()
    throw error
  } finally {
    if (!connection) conn.release()
  }
}

function inactiveFeaturesFromSnapshot(value) {
  return readSnapshot(value).filter((item) => item.effective === false).map((item) => item.feature)
}

module.exports = { buildSnapshot, loadDemands, resolveInactiveFeatures, freezeVersion, backfillSnapshots, inactiveFeaturesFromSnapshot }
