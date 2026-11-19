SET NAMES utf8mb4;
CREATE TABLE IF NOT EXISTS demand_release_summary_deliveries (
 rule_id BIGINT UNSIGNED NOT NULL,
 release_date DATE NOT NULL,
 sent_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY (rule_id, release_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO notification_rules
 (rule_code, rule_name, biz_domain, biz_line_id, event_type, message_title, message_content,
 channels_json, frequency, trigger_condition_type, trigger_condition_json, enabled)
SELECT 'demand_release_tomorrow_summary', '明天待上线需求内容通知', 'default', 0, 'demand_release_tomorrow_summary',
 '明天待上线需求内容通知',
 '计划上线日期：${expected_release_date}，共 ${demand_count} 项\n\n${demand_summary}\n\n辛苦各需求负责人推进集成回归流程，确保按计划上线。',
 JSON_ARRAY('FEISHU'), 'IMMEDIATE', 'ALWAYS', JSON_OBJECT('trigger_mode', 'event'), 0
WHERE NOT EXISTS (SELECT 1 FROM notification_rules WHERE event_type = 'demand_release_tomorrow_summary' AND biz_line_id = 0);
