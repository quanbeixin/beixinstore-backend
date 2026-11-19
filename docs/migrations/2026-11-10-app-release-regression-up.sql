SET NAMES utf8mb4;
SET @has_regression := (
 SELECT COUNT(*) FROM information_schema.columns
 WHERE table_schema = DATABASE() AND table_name = 'app_version_releases'
 AND column_name = 'regression_status'
);
SET @sql := IF(@has_regression = 0,
 'ALTER TABLE app_version_releases ADD COLUMN regression_status VARCHAR(20) NOT NULL DEFAULT ''PENDING'' COMMENT ''回归进度 PENDING/PASSED''',
 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

INSERT INTO roles (name, role_key, role_level, enabled, is_builtin)
SELECT 'App版本回归管理员', 'APP_VERSION_REGRESSION_MANAGER', 30, 1, 0
WHERE NOT EXISTS (
 SELECT 1 FROM roles WHERE UPPER(role_key) = 'APP_VERSION_REGRESSION_MANAGER' OR LOWER(name) = 'app版本回归管理员'
);
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
INNER JOIN permissions p ON p.permission_code = 'demand.view'
LEFT JOIN role_permissions rp ON rp.role_id = r.id AND rp.permission_id = p.id
WHERE (UPPER(r.role_key) = 'APP_VERSION_REGRESSION_MANAGER' OR LOWER(r.name) = 'app版本回归管理员')
AND rp.role_id IS NULL;

SELECT column_name, column_default FROM information_schema.columns
WHERE table_schema = DATABASE() AND table_name = 'app_version_releases' AND column_name = 'regression_status';
SELECT id, name, role_key FROM roles WHERE UPPER(role_key) = 'APP_VERSION_REGRESSION_MANAGER' OR LOWER(name) = 'app版本回归管理员';
