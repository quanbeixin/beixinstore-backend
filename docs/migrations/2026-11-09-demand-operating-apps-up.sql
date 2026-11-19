SET NAMES utf8mb4;

SET @has_operating_app_package_ids := (
  SELECT COUNT(*)
  FROM information_schema.columns
  WHERE table_schema = DATABASE()
    AND table_name = 'work_demands'
    AND column_name = 'operating_app_package_ids'
);

SET @sql := IF(
  @has_operating_app_package_ids = 0,
  'ALTER TABLE work_demands ADD COLUMN operating_app_package_ids JSON NULL COMMENT ''计划运营 APP 矩阵包ID列表'' AFTER requires_app_release',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = DATABASE()
  AND table_name = 'work_demands'
  AND column_name = 'operating_app_package_ids';
