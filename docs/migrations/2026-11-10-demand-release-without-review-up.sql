SET NAMES utf8mb4;
SET @has_field := (
 SELECT COUNT(*) FROM information_schema.columns
 WHERE table_schema = DATABASE() AND table_name = 'work_demands'
 AND column_name = 'release_without_code_change'
);
SET @sql := IF(@has_field = 0,
 'ALTER TABLE work_demands ADD COLUMN release_without_code_change TINYINT(1) NOT NULL DEFAULT 0 COMMENT ''是否仅发版无代码变更'' AFTER requires_app_release',
 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
SELECT column_name, column_default FROM information_schema.columns
WHERE table_schema = DATABASE() AND table_name = 'work_demands' AND column_name = 'release_without_code_change';
