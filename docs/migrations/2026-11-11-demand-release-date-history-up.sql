SET NAMES utf8mb4;
CREATE TABLE IF NOT EXISTS demand_release_date_history (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
 demand_id VARCHAR(64) NOT NULL,
 operator_user_id BIGINT NULL,
 operator_name VARCHAR(128) NOT NULL,
 before_date DATE NULL,
 after_date DATE NULL,
 source VARCHAR(64) NOT NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 KEY idx_demand_history (demand_id, created_at, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
SELECT COUNT(*) AS history_table_exists FROM information_schema.tables
WHERE table_schema=DATABASE() AND table_name='demand_release_date_history';
