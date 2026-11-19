SET NAMES utf8mb4;
SET @has_snapshot := (
 SELECT COUNT(*) FROM information_schema.columns
 WHERE table_schema = DATABASE() AND table_name = 'matrix_package_versions'
 AND column_name = 'demand_effectiveness_snapshot'
);
SET @sql := IF(@has_snapshot = 0,
 'ALTER TABLE matrix_package_versions ADD COLUMN demand_effectiveness_snapshot JSON NULL COMMENT ''版本需求生效状态快照''',
 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
