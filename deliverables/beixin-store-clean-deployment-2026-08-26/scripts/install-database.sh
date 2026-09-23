#!/usr/bin/env bash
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
  if [[ -z "${!variable_name:-}" ]]; then
    echo "Missing environment variable: $variable_name" >&2
    exit 1
  fi
done

DB_PORT="${DB_PORT:-3306}"
MYSQL_ARGS=(--protocol=TCP -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" --default-character-set=utf8mb4 "$DB_NAME")
export MYSQL_PWD="$DB_PASSWORD"

TABLE_COUNT="$(mysql "${MYSQL_ARGS[@]}" -Nse "SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()")"
if [[ "$TABLE_COUNT" != "0" && "${ALLOW_NON_EMPTY_DATABASE:-0}" != "1" ]]; then
  echo "Target database is not empty ($TABLE_COUNT objects). Set ALLOW_NON_EMPTY_DATABASE=1 only after review." >&2
  exit 1
fi

mysql "${MYSQL_ARGS[@]}" < "$PACKAGE_DIR/database/01-schema.sql"
mysql "${MYSQL_ARGS[@]}" < "$PACKAGE_DIR/database/02-system-seed.sql"

if [[ "$WITH_TEMPLATES" == "1" ]]; then
  mysql "${MYSQL_ARGS[@]}" < "$PACKAGE_DIR/database/03-optional-templates.sql"
fi

if [[ "$RUN_VERIFY" == "1" ]]; then
  mysql "${MYSQL_ARGS[@]}" < "$PACKAGE_DIR/database/verify.sql"
fi

unset MYSQL_PWD
echo "Database installation completed."
