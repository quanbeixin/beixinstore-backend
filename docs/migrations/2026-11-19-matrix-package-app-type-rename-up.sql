SET NAMES utf8mb4;

SET @has_app_type := (
  SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'matrix_packages' AND column_name = 'app_type'
);
SET @has_package_category_code := (
  SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'matrix_packages' AND column_name = 'package_category_code'
);

SET @sql := IF(
  @has_app_type = 0 AND @has_package_category_code = 1,
  'ALTER TABLE matrix_packages CHANGE COLUMN package_category_code app_type VARCHAR(64) NOT NULL DEFAULT ''A1'' COMMENT ''矩阵包类别字典编码''',
  IF(@has_app_type = 0,
    'ALTER TABLE matrix_packages ADD COLUMN app_type VARCHAR(64) NOT NULL DEFAULT ''A1'' COMMENT ''矩阵包类别字典编码'' AFTER package_name',
    'SELECT 1')
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

UPDATE config_dict_types
SET type_name = '应用类型', description = '矩阵包的应用类型枚举。'
WHERE type_key = 'package_category';

SELECT column_name, column_default
FROM information_schema.columns
WHERE table_schema = DATABASE() AND table_name = 'matrix_packages' AND column_name = 'app_type';
