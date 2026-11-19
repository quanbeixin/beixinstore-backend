SET NAMES utf8mb4;
CREATE TABLE IF NOT EXISTS demand_release_reminder_deliveries (
  demand_id VARCHAR(64) NOT NULL,
  release_date DATE NOT NULL,
  rule_id BIGINT UNSIGNED NOT NULL,
  sent_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (demand_id, release_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO notification_rules
  (rule_code, rule_name, biz_domain, biz_line_id, event_type, message_title, message_content,
   channels_json, frequency, trigger_condition_type, trigger_condition_json, enabled)
SELECT 'demand_release_pre_remind', '需求上线预提醒', 'default', 0, 'demand_release_pre_remind',
  '需求上线预提醒',
  '【需求上线预提醒】\n需求：${demand_id} · ${demand_name}\n计划上线日期：${expected_release_date}（明天）\n辛苦大家推进集成回归流程，确认相关事项，避免遗漏。',
  JSON_ARRAY('FEISHU'), 'IMMEDIATE', 'ALWAYS', JSON_OBJECT('trigger_mode', 'event'), 1
WHERE NOT EXISTS (SELECT 1 FROM notification_rules WHERE event_type = 'demand_release_pre_remind' AND biz_line_id = 0);

INSERT IGNORE INTO notification_rule_receivers
  (rule_id, receiver_type, receiver_value, receiver_label, enabled)
SELECT id, 'DYNAMIC', '__demand_bound_chat__', '需求绑定群', 1
FROM notification_rules WHERE event_type = 'demand_release_pre_remind' AND biz_line_id = 0;
