function buildContactEmail(domainInfo, { legacy = false } = {}) {
  const domain = String(domainInfo || '')
    .trim()
    .split(/[\s,，;；]+/)[0]
    .replace(/^[a-z][a-z\d+.-]*:\/\//i, '')
    .split(/[/?#]/)[0]
    .replace(/^\.+|\.+$/g, '')
    .toLowerCase()
  return domain ? `contact@${legacy ? '' : 'help.'}${domain}` : ''
}

module.exports = { buildContactEmail }
