function parseVersion(value) {
  const text = String(value || '').trim()
  if (!/^\d+(\.\d+)*$/.test(text)) return null
  return text.split('.').map((part) => BigInt(part))
}

function compareParts(left, right) {
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    const a = left[index] ?? 0n
    const b = right[index] ?? 0n
    if (a !== b) return a > b ? 1 : -1
  }
  return 0
}

// Candidates are listed versions with version info, ordered newest first.
function selectVersionComparisonBaseline(currentVersion, candidates) {
  const current = parseVersion(currentVersion)
  if (!current) return null
  let baseline = null
  let baselineParts = null
  for (const candidate of candidates) {
    const parts = parseVersion(candidate.version_number)
    if (!parts || compareParts(parts, current) >= 0) continue
    if (!baselineParts || compareParts(parts, baselineParts) > 0) {
      baseline = candidate
      baselineParts = parts
    }
  }
  return baseline
}

module.exports = { selectVersionComparisonBaseline }
