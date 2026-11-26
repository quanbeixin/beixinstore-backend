#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
node docs/migrations/run-sql-with-mysql2.js docs/migrations/2026-11-10-version-demand-snapshot-up.sql
node docs/migrations/run-sql-with-mysql2.js docs/migrations/2026-11-24-version-demand-freeze-up.sql
node scripts/backfill-version-demand-snapshots.js
