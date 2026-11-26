SET NAMES utf8mb4;
SET @has_contact_email := (
 SELECT COUNT(*) FROM information_schema.columns
 WHERE table_schema = DATABASE() AND table_name = 'matrix_packages' AND column_name = 'contact_email'
);
SET @sql := IF(@has_contact_email = 0,
 'ALTER TABLE matrix_packages ADD COLUMN contact_email VARCHAR(320) NULL DEFAULT NULL COMMENT ''创建时保存的联系邮箱，NULL待历史初始化'' AFTER domain_info',
 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
