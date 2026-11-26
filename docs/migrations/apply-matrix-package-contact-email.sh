#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
node docs/migrations/run-sql-with-mysql2.js docs/migrations/2026-11-20-matrix-package-contact-email-up.sql
node scripts/backfill-matrix-package-contact-email.js
