#!/usr/bin/env node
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
  if (!normalized) throw new Error(`Missing ${label}`)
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
    console.log(`Administrator created: ${username} (user id: ${result.insertId})`)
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
