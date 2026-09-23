#!/usr/bin/env node
/* eslint-disable no-console */

const crypto = require('crypto')
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')
const dotenv = require('dotenv')
const mysql = require('mysql2')
const mysqlPromise = require('mysql2/promise')

const CORE_SEED_TABLES = [
  'config_dict_types',
  'config_dict_items',
  'roles',
  'permissions',
  'role_permissions',
  'work_item_types',
  'bug_workflow_transitions',
  'efficiency_factor_settings',
  'notification_config',
]

const OPTIONAL_TEMPLATE_TABLES = [
  'project_templates',
  'wf_process_templates',
  'wf_process_template_nodes',
]

const OMITTED_COLUMNS = new Set(['created_by', 'updated_by', 'created_at', 'updated_at'])
const SENSITIVE_ENV_KEYS = [
  'DB_HOST',
  'DB_USER',
  'DB_PASSWORD',
  'JWT_SECRET',
  'ALIYUN_OSS_ACCESS_KEY_ID',
  'ALIYUN_OSS_ACCESS_KEY_SECRET',
  'ALIYUN_OSS_SECURITY_TOKEN',
  'LARK_APP_ID',
  'LARK_APP_SECRET',
  'MATRIX_META_SYNC_SESSION',
  'MATRIX_PACKAGE_OPEN_API_TOKEN',
  'OPENAI_API_KEY',
  'DEEPSEEK_API_KEY',
  'AGENT_AI_API_KEY',
]

function parseArgs(argv) {
  const result = {}
  for (let index = 0; index < argv.length; index += 1) {
    const current = argv[index]
    if (!current.startsWith('--')) continue
    const [rawKey, inlineValue] = current.split('=', 2)
    const key = rawKey.slice(2)
    if (inlineValue !== undefined) {
      result[key] = inlineValue
    } else if (argv[index + 1] && !argv[index + 1].startsWith('--')) {
      result[key] = argv[index + 1]
      index += 1
    } else {
      result[key] = true
    }
  }
  return result
}

function requiredEnv(name) {
  const value = process.env[name]
  if (!value) throw new Error(`Missing required environment variable: ${name}`)
  return value
}

function quoteIdentifier(value) {
  return `\`${String(value).replace(/`/g, '``')}\``
}

function normalizeSqlValue(value) {
  if (value && typeof value === 'object' && !Buffer.isBuffer(value) && !(value instanceof Date)) {
    return JSON.stringify(value)
  }
  return value
}

function formatSqlValue(value) {
  return mysql.escape(normalizeSqlValue(value))
}

function sanitizeCreateStatement(sql) {
  return String(sql || '')
    .replace(/\sAUTO_INCREMENT=\d+/gi, '')
    .replace(/DEFINER=`[^`]+`@`[^`]+`\s*/gi, '')
}

function sanitizeTemplateJson(value) {
  if (value === null || value === undefined || value === '') return value
  let parsed = value
  if (typeof value === 'string') {
    try {
      parsed = JSON.parse(value)
    } catch {
      return value
    }
  }

  const walk = (entry) => {
    if (Array.isArray(entry)) return entry.map(walk)
    if (!entry || typeof entry !== 'object') return entry
    return Object.entries(entry).reduce((result, [key, nestedValue]) => {
      if (/(^|_)(user|department|chat|feishu|open|owner|assignee)_?ids?$/i.test(key)) return result
      if (/^(target_chat_id|feishu_open_id|email|phone)$/i.test(key)) return result
      result[key] = walk(nestedValue)
      return result
    }, {})
  }

  return JSON.stringify(walk(parsed))
}

function sanitizeSeedRow(tableName, sourceRow) {
  const row = { ...sourceRow }
  OMITTED_COLUMNS.forEach((column) => delete row[column])

  if (tableName === 'project_templates') {
    row.group_chat_config = JSON.stringify({})
    row.node_config = sanitizeTemplateJson(row.node_config)
  }
  if (tableName === 'wf_process_template_nodes') {
    row.extra_json = sanitizeTemplateJson(row.extra_json)
  }
  return row
}

async function getPrimaryKeyColumns(connection, databaseName, tableName) {
  const [rows] = await connection.query(
    `SELECT COLUMN_NAME
     FROM information_schema.KEY_COLUMN_USAGE
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND CONSTRAINT_NAME = 'PRIMARY'
     ORDER BY ORDINAL_POSITION`,
    [databaseName, tableName],
  )
  return rows.map((row) => row.COLUMN_NAME)
}

async function buildSeedSection(connection, databaseName, tableName) {
  const primaryKeyColumns = new Set(await getPrimaryKeyColumns(connection, databaseName, tableName))
  const orderBy = primaryKeyColumns.size > 0
    ? ` ORDER BY ${Array.from(primaryKeyColumns).map(quoteIdentifier).join(', ')}`
    : ''
  const [sourceRows] = await connection.query(`SELECT * FROM ${quoteIdentifier(tableName)}${orderBy}`)
  if (sourceRows.length === 0) {
    return { rowCount: 0, sql: `-- ${tableName}: no rows\n` }
  }

  const rows = sourceRows.map((row) => sanitizeSeedRow(tableName, row))
  const columns = Object.keys(rows[0])
  const updateColumns = columns.filter((column) => !primaryKeyColumns.has(column))
  const fallbackColumn = columns[0]
  const updateSql = updateColumns.length > 0
    ? updateColumns.map((column) => `${quoteIdentifier(column)} = VALUES(${quoteIdentifier(column)})`).join(',\n  ')
    : `${quoteIdentifier(fallbackColumn)} = VALUES(${quoteIdentifier(fallbackColumn)})`
  const chunks = []
  const chunkSize = 200

  for (let index = 0; index < rows.length; index += chunkSize) {
    const chunk = rows.slice(index, index + chunkSize)
    const values = chunk
      .map((row) => `(${columns.map((column) => formatSqlValue(row[column])).join(', ')})`)
      .join(',\n')
    chunks.push(
      `INSERT INTO ${quoteIdentifier(tableName)} (${columns.map(quoteIdentifier).join(', ')}) VALUES\n${values}\n` +
      `ON DUPLICATE KEY UPDATE\n  ${updateSql};`,
    )
  }

  return {
    rowCount: rows.length,
    sql: `-- ${tableName}: ${rows.length} row(s)\n${chunks.join('\n\n')}\n`,
  }
}

function sqlHeader(title) {
  return [
    `-- ${title}`,
    '-- Generated without business records or credentials.',
    'SET NAMES utf8mb4;',
    'SET @OLD_FOREIGN_KEY_CHECKS = @@FOREIGN_KEY_CHECKS;',
    'SET FOREIGN_KEY_CHECKS = 0;',
    '',
  ].join('\n')
}

function sqlFooter() {
  return '\nSET FOREIGN_KEY_CHECKS = @OLD_FOREIGN_KEY_CHECKS;\n'
}

async function buildSchemaSql(connection, databaseName) {
  const [tableRows] = await connection.query(
    `SELECT TABLE_NAME
     FROM information_schema.TABLES
     WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE'
     ORDER BY TABLE_NAME`,
    [databaseName],
  )
  const parts = [sqlHeader('Beixin Store clean deployment schema')]

  const tableDefinitions = await Promise.all(tableRows.map(async (table) => {
    const tableName = table.TABLE_NAME
    const [rows] = await connection.query(`SHOW CREATE TABLE ${quoteIdentifier(tableName)}`)
    return {
      tableName,
      createSql: sanitizeCreateStatement(rows[0]['Create Table']),
    }
  }))

  for (const definition of tableDefinitions) {
    const { tableName, createSql } = definition
    parts.push(`DROP TABLE IF EXISTS ${quoteIdentifier(tableName)};`)
    parts.push(`${createSql};\n`)
  }

  const [routineRows] = await connection.query(
    `SELECT ROUTINE_NAME, ROUTINE_TYPE
     FROM information_schema.ROUTINES
     WHERE ROUTINE_SCHEMA = ?
     ORDER BY ROUTINE_TYPE, ROUTINE_NAME`,
    [databaseName],
  )

  const routineDefinitions = await Promise.all(routineRows.map(async (routine) => {
    const routineType = routine.ROUTINE_TYPE.toUpperCase()
    const routineName = routine.ROUTINE_NAME
    const [rows] = await connection.query(`SHOW CREATE ${routineType} ${quoteIdentifier(routineName)}`)
    const createKey = routineType === 'PROCEDURE' ? 'Create Procedure' : 'Create Function'
    return {
      routineType,
      routineName,
      createSql: sanitizeCreateStatement(rows[0][createKey]),
    }
  }))

  for (const definition of routineDefinitions) {
    const { routineType, routineName, createSql } = definition
    parts.push(`DROP ${routineType} IF EXISTS ${quoteIdentifier(routineName)};`)
    parts.push('DELIMITER $$')
    parts.push(`${createSql}$$`)
    parts.push('DELIMITER ;\n')
  }

  parts.push(sqlFooter())
  return {
    sql: parts.join('\n'),
    tableNames: tableRows.map((row) => row.TABLE_NAME),
    routineNames: routineRows.map((row) => `${row.ROUTINE_TYPE}:${row.ROUTINE_NAME}`),
  }
}

async function buildSeedSql(connection, databaseName, title, tableNames) {
  const parts = [sqlHeader(title)]
  const counts = {}
  const sections = await Promise.all(tableNames.map(async (tableName) => ({
    tableName,
    section: await buildSeedSection(connection, databaseName, tableName),
  })))
  for (const { tableName, section } of sections) {
    counts[tableName] = section.rowCount
    parts.push(section.sql)
  }
  parts.push(sqlFooter())
  return { sql: parts.join('\n'), counts }
}

function buildInstallScript() {
  return `#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PACKAGE_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
WITH_TEMPLATES=0
RUN_VERIFY=0

for arg in "$@"; do
  case "$arg" in
    --with-templates) WITH_TEMPLATES=1 ;;
    --verify) RUN_VERIFY=1 ;;
    *) echo "Unknown argument: $arg" >&2; exit 2 ;;
  esac
done

for command_name in mysql; do
  command -v "$command_name" >/dev/null 2>&1 || { echo "Missing command: $command_name" >&2; exit 1; }
done

for variable_name in DB_HOST DB_USER DB_PASSWORD DB_NAME; do
  if [[ -z "\${!variable_name:-}" ]]; then
    echo "Missing environment variable: $variable_name" >&2
    exit 1
  fi
done

DB_PORT="\${DB_PORT:-3306}"
MYSQL_ARGS=(--protocol=TCP -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" --default-character-set=utf8mb4 "$DB_NAME")
export MYSQL_PWD="$DB_PASSWORD"

TABLE_COUNT="$(mysql "\${MYSQL_ARGS[@]}" -Nse "SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()")"
if [[ "$TABLE_COUNT" != "0" && "\${ALLOW_NON_EMPTY_DATABASE:-0}" != "1" ]]; then
  echo "Target database is not empty ($TABLE_COUNT objects). Set ALLOW_NON_EMPTY_DATABASE=1 only after review." >&2
  exit 1
fi

mysql "\${MYSQL_ARGS[@]}" < "$PACKAGE_DIR/database/01-schema.sql"
mysql "\${MYSQL_ARGS[@]}" < "$PACKAGE_DIR/database/02-system-seed.sql"

if [[ "$WITH_TEMPLATES" == "1" ]]; then
  mysql "\${MYSQL_ARGS[@]}" < "$PACKAGE_DIR/database/03-optional-templates.sql"
fi

if [[ "$RUN_VERIFY" == "1" ]]; then
  mysql "\${MYSQL_ARGS[@]}" < "$PACKAGE_DIR/database/verify.sql"
fi

unset MYSQL_PWD
echo "Database installation completed."
`
}

function buildCreateAdminScript() {
  return `#!/usr/bin/env node
/* eslint-disable no-console */

const path = require('path')
const bcrypt = require('bcryptjs')
const dotenv = require('dotenv')
const mysql = require('mysql2/promise')

function parseArgs(argv) {
  const result = {}
  for (let index = 0; index < argv.length; index += 1) {
    const current = argv[index]
    if (!current.startsWith('--')) continue
    const key = current.slice(2)
    const value = argv[index + 1]
    if (value && !value.startsWith('--')) {
      result[key] = value
      index += 1
    }
  }
  return result
}

function required(value, label) {
  const normalized = String(value || '').trim()
  if (!normalized) throw new Error(\`Missing \${label}\`)
  return normalized
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const envPath = path.resolve(args.env || process.env.BOOTSTRAP_ENV_FILE || '.env')
  dotenv.config({ path: envPath })

  const username = required(args.username || process.env.BOOTSTRAP_ADMIN_USERNAME, 'administrator username')
  const realName = required(args['real-name'] || process.env.BOOTSTRAP_ADMIN_REAL_NAME, 'administrator real name')
  const password = required(args.password || process.env.BOOTSTRAP_ADMIN_PASSWORD, 'administrator password')
  if (!/^[A-Za-z0-9._-]{3,50}$/.test(username)) throw new Error('Username must be 3-50 letters, digits, dots, underscores, or hyphens')
  if (password.length < 12 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    throw new Error('Password must be at least 12 characters and contain letters and digits')
  }

  const connection = await mysql.createConnection({
    host: required(process.env.DB_HOST, 'DB_HOST'),
    port: Number(process.env.DB_PORT || 3306),
    user: required(process.env.DB_USER, 'DB_USER'),
    password: required(process.env.DB_PASSWORD, 'DB_PASSWORD'),
    database: required(process.env.DB_NAME, 'DB_NAME'),
    timezone: process.env.DB_TIME_ZONE || '+08:00',
  })

  try {
    await connection.beginTransaction()
    const [existingRows] = await connection.query('SELECT id FROM users WHERE username = ? LIMIT 1', [username])
    if (existingRows.length > 0) throw new Error('Username already exists')

    const [roleRows] = await connection.query("SELECT id FROM roles WHERE UPPER(role_key) = 'SUPER_ADMIN' LIMIT 1")
    if (roleRows.length === 0) throw new Error('SUPER_ADMIN role is missing; import 02-system-seed.sql first')

    const passwordHash = await bcrypt.hash(password, 10)
    const [result] = await connection.query(
      "INSERT INTO users (username, real_name, password, status, status_code, include_in_metrics) VALUES (?, ?, ?, 1, 'ACTIVE', 0)",
      [username, realName.slice(0, 64), passwordHash],
    )
    await connection.query('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)', [result.insertId, roleRows[0].id])
    await connection.commit()
    console.log(\`Administrator created: \${username} (user id: \${result.insertId})\`)
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    await connection.end()
  }
}

main().catch((error) => {
  console.error(error.message || error)
  process.exit(1)
})
`
}

function buildBackendEnvExample() {
  return `# Required
NODE_ENV=production
HOST=0.0.0.0
PORT=3000
DB_HOST=mysql.example.internal
DB_PORT=3306
DB_USER=beixin_store_app
DB_PASSWORD=replace-with-a-strong-password
DB_NAME=beixin_store
DB_TIME_ZONE=+08:00
JWT_SECRET=replace-with-at-least-32-random-characters
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=https://admin.example.invalid
TRUST_PROXY=1

# Optional integrations. Leave empty to disable until configured.
ALIYUN_OSS_ACCESS_KEY_ID=
ALIYUN_OSS_ACCESS_KEY_SECRET=
ALIYUN_OSS_BUCKET=
ALIYUN_OSS_ENDPOINT=
ALIYUN_OSS_REGION=
ALIYUN_OSS_PUBLIC_BASE_URL=
ALIYUN_OSS_UPLOAD_DIR=beixin-store
FEISHU_APP_ID=
FEISHU_APP_SECRET=
NOTIFICATION_SEND_MODE=shadow
NOTIFICATION_PORTAL_BASE_URL=https://admin.example.invalid
MATRIX_PACKAGE_OPEN_API_TOKEN=
MATRIX_PACKAGE_OPEN_API_CORS_ORIGINS=
MATRIX_META_SYNC_BASE_URL=
MATRIX_META_SYNC_PATH=
MATRIX_META_SYNC_SESSION=
MATRIX_GOOGLE_PLAY_METADATA_BASE_URL=
MATRIX_GOOGLE_PLAY_METADATA_PATH=
OPENAI_API_KEY=
OPENAI_BASE_URL=
DEEPSEEK_API_KEY=
DEEPSEEK_BASE_URL=
AGENT_AI_API_KEY=
AGENT_AI_BASE_URL=https://cc.geesdev.com/v1
AGENT_AI_DEFAULT_MODEL=gpt-5.5
AGENT_AI_WIRE_API=responses
AGENT_AI_MODEL_REASONING_EFFORT=medium
AGENT_AI_DISABLE_RESPONSE_STORAGE=true
AGENT_AI_SERVICE_TIER=fast
FEEDBACK_PUBLIC_FORM_TOKEN=
`
}

function buildFrontendEnvExample() {
  return `VITE_API_BASE_URL=/api
VITE_APP_TITLE=Project Management
VITE_MATRIX_RESOURCE_TEMPLATE_API_URL=
VITE_MATRIX_RESOURCE_TEMPLATE_API_KEY=
`
}

function buildVerifySql(expectedTableCount, coreCounts, templateCounts) {
  const coreChecks = Object.entries(coreCounts)
    .map(([tableName, expected]) => `SELECT '${tableName}' AS check_name, ${expected} AS expected_minimum, COUNT(*) AS actual FROM ${quoteIdentifier(tableName)};`)
  const templateChecks = Object.entries(templateCounts)
    .map(([tableName, expected]) => `SELECT '${tableName} (optional)' AS check_name, ${expected} AS expected_if_imported, COUNT(*) AS actual FROM ${quoteIdentifier(tableName)};`)
  return [
    '-- Run after installation in the target database.',
    `SELECT 'base_tables' AS check_name, ${expectedTableCount} AS expected, COUNT(*) AS actual`,
    'FROM information_schema.TABLES',
    "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE';",
    '',
    ...coreChecks,
    '',
    ...templateChecks,
    '',
    "SELECT 'super_admin_role' AS check_name, COUNT(*) AS actual FROM roles WHERE UPPER(role_key) = 'SUPER_ADMIN';",
    "SELECT 'administrators' AS check_name, COUNT(*) AS actual FROM users u JOIN user_roles ur ON ur.user_id = u.id JOIN roles r ON r.id = ur.role_id WHERE UPPER(r.role_key) = 'SUPER_ADMIN';",
    '',
  ].join('\n')
}

function buildReadme(expectedTableCount) {
  return `# 独立业务线部署交付包

本交付包用于在空 MySQL 数据库中初始化一套不含现有业务数据的系统。结构快照包含 ${expectedTableCount} 张基础表；核心 seed 只包含通用字典、角色权限和基础流程配置。

## 明确不包含

用户、部门、需求、项目、Bug、矩阵包、开发者账号、附件、评论、通知日志、飞书绑定、群聊 ID、AI 配置、密码、Token、Cookie、AccessKey 和当前环境连接信息均未导出。

## 前置条件

- MySQL 8.0 或兼容版本
- Node.js 18+
- 已安装后端项目依赖（管理员脚本使用后端的 mysql2、bcryptjs 和 dotenv）
- 一个已创建的空数据库和具备建表、写入权限的数据库账号

## 1. 配置后端

将 \`config/backend.env.example\` 中需要的变量填写到后端项目的 \`.env\`。请为新环境单独生成数据库密码、JWT 密钥和所有第三方 Token，禁止复用来源环境密钥。

## 2. 初始化数据库

在当前终端设置连接变量：

\`\`\`bash
export DB_HOST=mysql.example.internal
export DB_PORT=3306
export DB_USER=beixin_store_app
export DB_PASSWORD='replace-with-a-strong-password'
export DB_NAME=beixin_store
\`\`\`

只安装结构和核心配置：

\`\`\`bash
./scripts/install-database.sh
\`\`\`

需要复用来源系统的项目和流程模板时：

\`\`\`bash
./scripts/install-database.sh --with-templates
\`\`\`

安装脚本默认拒绝非空数据库。不要在已有业务库中设置 \`ALLOW_NON_EMPTY_DATABASE=1\`，除非已经人工审查影响。

## 3. 创建首个管理员

从后端项目目录执行本交付包中的脚本，避免在命令历史中传递密码：

\`\`\`bash
export BOOTSTRAP_ADMIN_USERNAME=admin
export BOOTSTRAP_ADMIN_REAL_NAME='系统管理员'
export BOOTSTRAP_ADMIN_PASSWORD='replace-with-a-strong-password-123'
node deployment-handoff/scripts/create-admin.js --env .env
unset BOOTSTRAP_ADMIN_PASSWORD
\`\`\`

脚本会创建账号并关联 \`SUPER_ADMIN\` 角色，不会打印明文密码。

## 4. 前端配置与启动

根据 \`config/frontend.env.example\` 配置前端构建环境。生产环境建议由 Nginx 将 \`/api\` 代理到后端服务。

## 5. 接收方验证

本交付包生成时未创建临时数据库，也未执行导入验证。接收方导入后可执行：

\`\`\`bash
export MYSQL_PWD="$DB_PASSWORD"
mysql --protocol=TCP -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" "$DB_NAME" < database/verify.sql
unset MYSQL_PWD
\`\`\`

然后启动后端，检查 \`GET /health\` 并使用首次管理员登录。

## 文件完整性

\`\`\`bash
shasum -a 256 -c checksums.sha256
\`\`\`

详细文件范围和行数见 \`MANIFEST.md\`。
`
}

function gitValue(args, cwd) {
  try {
    return execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()
  } catch {
    return 'unavailable'
  }
}

function buildManifest({ generatedAt, serverVersion, tableNames, routineNames, coreCounts, templateCounts, backendRoot }) {
  const frontendRoot = path.resolve(backendRoot, '../frontend')
  const backendHead = gitValue(['rev-parse', 'HEAD'], backendRoot)
  const frontendHead = gitValue(['rev-parse', 'HEAD'], frontendRoot)
  const backendDirty = Boolean(gitValue(['status', '--short'], backendRoot))
  const frontendDirty = Boolean(gitValue(['status', '--short'], frontendRoot))
  const lines = [
    '# 交付清单',
    '',
    `- 生成时间：${generatedAt}`,
    `- MySQL 版本：${serverVersion}`,
    `- 基础表数量：${tableNames.length}`,
    `- 存储过程/函数：${routineNames.length ? routineNames.join(', ') : '无'}`,
    `- 后端提交：${backendHead}${backendDirty ? '（生成时工作区有未提交改动）' : ''}`,
    `- 前端提交：${frontendHead}${frontendDirty ? '（生成时工作区有未提交改动）' : ''}`,
    '- 生成时验证：仅静态检查，未执行数据库导入和应用启动验证',
    '',
    '## 核心初始化数据',
    '',
    ...Object.entries(coreCounts).map(([tableName, count]) => `- ${tableName}: ${count} 行`),
    '',
    '## 可选模板数据',
    '',
    ...Object.entries(templateCounts).map(([tableName, count]) => `- ${tableName}: ${count} 行`),
    '',
    '## 结构表清单',
    '',
    ...tableNames.map((tableName) => `- ${tableName}`),
    '',
  ]
  return lines.join('\n')
}

function collectFiles(rootDir) {
  const result = []
  const visit = (currentDir) => {
    fs.readdirSync(currentDir, { withFileTypes: true }).forEach((entry) => {
      const absolutePath = path.join(currentDir, entry.name)
      if (entry.isDirectory()) visit(absolutePath)
      else result.push(absolutePath)
    })
  }
  visit(rootDir)
  return result.sort()
}

function writeChecksums(outputDir) {
  const lines = collectFiles(outputDir)
    .filter((filePath) => path.basename(filePath) !== 'checksums.sha256')
    .map((filePath) => {
      const digest = crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex')
      return `${digest}  ${path.relative(outputDir, filePath)}`
    })
  fs.writeFileSync(path.join(outputDir, 'checksums.sha256'), `${lines.join('\n')}\n`, 'utf8')
}

function assertSeedWhitelist(sql, allowedTables, label) {
  const insertTargets = Array.from(sql.matchAll(/INSERT INTO\s+`([^`]+)`/gi)).map((match) => match[1])
  const unexpected = insertTargets.filter((tableName) => !allowedTables.includes(tableName))
  if (unexpected.length > 0) throw new Error(`${label} contains unexpected INSERT targets: ${unexpected.join(', ')}`)
}

function assertNoSensitiveValues(outputDir) {
  const files = collectFiles(outputDir)
  const corpus = files
    .filter((filePath) => path.basename(filePath) !== 'checksums.sha256')
    .map((filePath) => fs.readFileSync(filePath, 'utf8'))
    .join('\n')
  const leaks = SENSITIVE_ENV_KEYS.filter((key) => {
    const value = String(process.env[key] || '').trim()
    return value.length >= 8 && corpus.includes(value)
  })
  if (leaks.length > 0) throw new Error(`Sensitive environment values found in output: ${leaks.join(', ')}`)
  const seedCorpus = [
    path.join(outputDir, 'database/02-system-seed.sql'),
    path.join(outputDir, 'database/03-optional-templates.sql'),
  ].map((filePath) => fs.readFileSync(filePath, 'utf8')).join('\n')
  if (/INSERT INTO\s+`?(users|departments|work_demands|bugs|matrix_packages|developer_accounts|feishu_user_bindings)`?/i.test(seedCorpus)) {
    throw new Error('Business table data found in output')
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const backendRoot = path.resolve(__dirname, '..')
  const envPath = path.resolve(backendRoot, args.env || '.env')
  dotenv.config({ path: envPath })

  const generatedAt = new Date().toISOString()
  const dateLabel = generatedAt.slice(0, 10)
  const outputDir = path.resolve(backendRoot, args.out || `deliverables/beixin-store-clean-deployment-${dateLabel}`)
  if (fs.existsSync(outputDir)) throw new Error(`Output directory already exists: ${outputDir}`)

  const databaseName = requiredEnv('DB_NAME')
  const connection = mysqlPromise.createPool({
    host: requiredEnv('DB_HOST'),
    port: Number(process.env.DB_PORT || 3306),
    user: requiredEnv('DB_USER'),
    password: requiredEnv('DB_PASSWORD'),
    database: databaseName,
    timezone: process.env.DB_TIME_ZONE || '+08:00',
    dateStrings: true,
    jsonStrings: true,
    supportBigNumbers: true,
    bigNumberStrings: true,
    connectionLimit: 12,
    waitForConnections: true,
  })

  try {
    const [[versionRow]] = await connection.query('SELECT VERSION() AS version')
    const schema = await buildSchemaSql(connection, databaseName)
    const coreSeed = await buildSeedSql(connection, databaseName, 'Beixin Store core system seed', CORE_SEED_TABLES)
    const templateSeed = await buildSeedSql(connection, databaseName, 'Beixin Store optional project and workflow templates', OPTIONAL_TEMPLATE_TABLES)

    fs.mkdirSync(path.join(outputDir, 'database'), { recursive: true })
    fs.mkdirSync(path.join(outputDir, 'scripts'), { recursive: true })
    fs.mkdirSync(path.join(outputDir, 'config'), { recursive: true })

    fs.writeFileSync(path.join(outputDir, 'database/01-schema.sql'), schema.sql, 'utf8')
    fs.writeFileSync(path.join(outputDir, 'database/02-system-seed.sql'), coreSeed.sql, 'utf8')
    fs.writeFileSync(path.join(outputDir, 'database/03-optional-templates.sql'), templateSeed.sql, 'utf8')
    fs.writeFileSync(
      path.join(outputDir, 'database/verify.sql'),
      buildVerifySql(schema.tableNames.length, coreSeed.counts, templateSeed.counts),
      'utf8',
    )
    fs.writeFileSync(path.join(outputDir, 'scripts/install-database.sh'), buildInstallScript(), { mode: 0o755 })
    fs.writeFileSync(path.join(outputDir, 'scripts/create-admin.js'), buildCreateAdminScript(), { mode: 0o755 })
    fs.writeFileSync(path.join(outputDir, 'config/backend.env.example'), buildBackendEnvExample(), 'utf8')
    fs.writeFileSync(path.join(outputDir, 'config/frontend.env.example'), buildFrontendEnvExample(), 'utf8')
    fs.writeFileSync(path.join(outputDir, 'README.md'), buildReadme(schema.tableNames.length), 'utf8')
    fs.writeFileSync(
      path.join(outputDir, 'MANIFEST.md'),
      buildManifest({
        generatedAt,
        serverVersion: versionRow.version,
        tableNames: schema.tableNames,
        routineNames: schema.routineNames,
        coreCounts: coreSeed.counts,
        templateCounts: templateSeed.counts,
        backendRoot,
      }),
      'utf8',
    )

    assertSeedWhitelist(coreSeed.sql, CORE_SEED_TABLES, 'Core seed')
    assertSeedWhitelist(templateSeed.sql, OPTIONAL_TEMPLATE_TABLES, 'Template seed')
    assertNoSensitiveValues(outputDir)
    writeChecksums(outputDir)

    console.log(JSON.stringify({
      output_dir: outputDir,
      tables: schema.tableNames.length,
      routines: schema.routineNames.length,
      core_seed_rows: Object.values(coreSeed.counts).reduce((sum, count) => sum + count, 0),
      optional_template_rows: Object.values(templateSeed.counts).reduce((sum, count) => sum + count, 0),
    }, null, 2))
  } catch (error) {
    fs.rmSync(outputDir, { recursive: true, force: true })
    throw error
  } finally {
    await connection.end()
  }
}

main().catch((error) => {
  console.error(error.stack || error.message || error)
  process.exit(1)
})
