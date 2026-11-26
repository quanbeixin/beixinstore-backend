SET NAMES utf8mb4;
SET @has_frozen_at := (
 SELECT COUNT(*) FROM information_schema.columns
 WHERE table_schema = DATABASE() AND table_name = 'matrix_package_versions'
 AND column_name = 'demand_effectiveness_frozen_at'
);
SET @sql := IF(@has_frozen_at = 0,
 'ALTER TABLE matrix_package_versions ADD COLUMN demand_effectiveness_frozen_at DATETIME NULL COMMENT ''首次上架需求生效快照冻结时间''',
 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
