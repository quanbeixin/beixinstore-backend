SET NAMES utf8mb4;

SET @has_package_category_code := (
  SELECT COUNT(*)
  FROM information_schema.columns
  WHERE table_schema = DATABASE()
    AND table_name = 'matrix_packages'
    AND column_name = 'package_category_code'
);

SET @sql := IF(
  @has_package_category_code = 0,
  'ALTER TABLE matrix_packages ADD COLUMN package_category_code VARCHAR(64) NOT NULL DEFAULT ''A1'' COMMENT ''矩阵包类别字典编码'' AFTER package_name',
  'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

UPDATE matrix_packages
SET package_category_code = 'A1'
WHERE package_category_code IS NULL OR TRIM(package_category_code) = '';

SELECT column_name, column_default
FROM information_schema.columns
WHERE table_schema = DATABASE()
  AND table_name = 'matrix_packages'
  AND column_name = 'package_category_code';
