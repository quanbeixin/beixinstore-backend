-- Beixin Store clean deployment schema
-- Generated without business records or credentials.
SET NAMES utf8mb4;
SET @OLD_FOREIGN_KEY_CHECKS = @@FOREIGN_KEY_CHECKS;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `agent_configs`;
CREATE TABLE `agent_configs` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `agent_code` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `agent_name` varchar(128) COLLATE utf8mb4_unicode_ci NOT NULL,
  `business_purpose` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `scene_code` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `model` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `system_prompt` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `output_format_instruction` text COLLATE utf8mb4_unicode_ci,
  `temperature` decimal(4,2) NOT NULL DEFAULT '0.70',
  `max_tokens` int NOT NULL DEFAULT '2000',
  `enabled` tinyint(1) NOT NULL DEFAULT '1',
  `sort_order` int NOT NULL DEFAULT '100',
  `created_by` bigint DEFAULT NULL,
  `updated_by` bigint DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_agent_configs_code` (`agent_code`),
  KEY `idx_agent_configs_scene_enabled_sort` (`scene_code`,`enabled`,`sort_order`),
  KEY `idx_agent_configs_updated_by` (`updated_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `agent_execution_logs`;
CREATE TABLE `agent_execution_logs` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `scene_code` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `agent_id` bigint NOT NULL,
  `triggered_by` bigint NOT NULL,
  `trigger_source` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `request_payload_json` json DEFAULT NULL,
  `context_summary` longtext COLLATE utf8mb4_unicode_ci,
  `response_text` longtext COLLATE utf8mb4_unicode_ci,
  `status` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `error_message` text COLLATE utf8mb4_unicode_ci,
  `started_at` datetime NOT NULL,
  `finished_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_agent_execution_logs_scene` (`scene_code`),
  KEY `idx_agent_execution_logs_agent` (`agent_id`),
  KEY `idx_agent_execution_logs_user` (`triggered_by`),
  KEY `idx_agent_execution_logs_status` (`status`),
  KEY `idx_agent_execution_logs_started` (`started_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `app_version_releases`;
CREATE TABLE `app_version_releases` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `release_request_no` varchar(64) DEFAULT NULL COMMENT '发版申请ID',
  `matrix_package_id` bigint unsigned DEFAULT NULL COMMENT '关联矩阵包ID',
  `release_type` varchar(50) NOT NULL DEFAULT 'FIRST_RELEASE' COMMENT '发版类型',
  `release_status` varchar(50) NOT NULL DEFAULT 'PENDING_PLAN' COMMENT '发版进度',
  `urgency_code` varchar(20) NOT NULL DEFAULT 'P1' COMMENT '紧急程度',
  `app_version` varchar(80) DEFAULT NULL COMMENT 'APP版本号',
  `app_name` varchar(160) DEFAULT NULL COMMENT 'APP名称',
  `app_developer` varchar(160) DEFAULT NULL COMMENT 'APP开发者',
  `app_company_subject` varchar(160) DEFAULT NULL COMMENT 'APP公司主体',
  `app_console_url` varchar(1000) DEFAULT NULL COMMENT 'APP后台地址',
  `previous_release_info` varchar(255) DEFAULT NULL COMMENT '前序发版',
  `app_id` varchar(120) DEFAULT NULL COMMENT '包ID/应用ID',
  `domain_info` varchar(255) DEFAULT NULL COMMENT '域名',
  `related_demand_id` varchar(64) DEFAULT NULL COMMENT '关联需求ID',
  `related_demand_name` varchar(255) DEFAULT NULL COMMENT '关联需求名称',
  `applicant_user_id` bigint unsigned DEFAULT NULL COMMENT '发版申请人用户ID',
  `applicant_name` varchar(80) DEFAULT NULL COMMENT '发版申请人展示名',
  `requested_at` datetime DEFAULT NULL COMMENT '申请日期',
  `expected_submit_at` datetime DEFAULT NULL COMMENT '送审预期',
  `submitted_at` datetime DEFAULT NULL COMMENT '送审日期',
  `listed_at` datetime DEFAULT NULL COMMENT '上架日期',
  `owner_user_id` bigint unsigned DEFAULT NULL COMMENT '发版负责人用户ID',
  `owner_name` varchar(80) DEFAULT NULL COMMENT '发版负责人展示名',
  `remark` varchar(1000) DEFAULT NULL COMMENT '备注',
  `last_operation_summary` varchar(1000) DEFAULT NULL COMMENT '最近操作记录',
  `last_operation_user_id` bigint unsigned DEFAULT NULL COMMENT '最近操作人用户ID',
  `last_operation_user_name` varchar(80) DEFAULT NULL COMMENT '最近操作人名称',
  `last_operation_at` datetime DEFAULT NULL COMMENT '最近操作时间',
  `created_by` bigint unsigned DEFAULT NULL,
  `updated_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_app_version_release_request_no` (`release_request_no`),
  KEY `idx_app_version_release_status` (`release_status`),
  KEY `idx_app_version_release_type` (`release_type`),
  KEY `idx_app_version_release_submit` (`expected_submit_at`),
  KEY `idx_app_version_release_listed` (`listed_at`),
  KEY `idx_app_version_release_matrix_package` (`matrix_package_id`),
  KEY `idx_app_version_release_related_demand` (`related_demand_id`),
  KEY `idx_app_version_release_requested_at` (`requested_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `bug_assignees`;
CREATE TABLE `bug_assignees` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `bug_id` bigint NOT NULL COMMENT 'Bug ID',
  `user_id` bigint NOT NULL COMMENT '处理人用户ID',
  `is_primary` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否主处理人',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_bug_user` (`bug_id`,`user_id`),
  KEY `idx_bug_id` (`bug_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_bug_primary` (`bug_id`,`is_primary`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Bug处理人关系表（支持多人）';

DROP TABLE IF EXISTS `bug_attachments`;
CREATE TABLE `bug_attachments` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `bug_id` bigint NOT NULL COMMENT '关联Bug',
  `file_name` varchar(255) NOT NULL COMMENT '原始文件名',
  `file_ext` varchar(50) DEFAULT NULL COMMENT '文件后缀',
  `file_size` bigint DEFAULT NULL COMMENT '文件大小',
  `mime_type` varchar(100) DEFAULT NULL COMMENT 'MIME类型',
  `storage_provider` varchar(50) NOT NULL DEFAULT 'ALIYUN_OSS' COMMENT '存储服务商',
  `bucket_name` varchar(100) DEFAULT NULL COMMENT 'Bucket名称',
  `object_key` varchar(500) NOT NULL COMMENT '对象Key',
  `object_url` varchar(1000) DEFAULT NULL COMMENT '访问地址',
  `uploaded_by` bigint NOT NULL COMMENT '上传人',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_bug_id` (`bug_id`),
  KEY `idx_uploaded_by` (`uploaded_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Bug附件表';

DROP TABLE IF EXISTS `bug_change_logs`;
CREATE TABLE `bug_change_logs` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `bug_id` int unsigned NOT NULL,
  `action_type` varchar(32) NOT NULL,
  `action_label` varchar(128) NOT NULL,
  `source` varchar(64) DEFAULT 'BUG',
  `operator_user_id` int DEFAULT NULL,
  `operator_name` varchar(128) DEFAULT NULL,
  `change_summary` varchar(255) DEFAULT NULL,
  `before_json` longtext,
  `after_json` longtext,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_bug_id` (`bug_id`),
  KEY `idx_operator_user_id` (`operator_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

DROP TABLE IF EXISTS `bug_comment_attachments`;
CREATE TABLE `bug_comment_attachments` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `bug_id` bigint NOT NULL COMMENT '关联Bug',
  `comment_log_id` bigint NOT NULL COMMENT '关联评论日志ID（bug_status_logs.id）',
  `file_name` varchar(255) NOT NULL COMMENT '原始文件名',
  `file_ext` varchar(50) DEFAULT NULL COMMENT '文件后缀',
  `file_size` bigint DEFAULT NULL COMMENT '文件大小',
  `mime_type` varchar(100) DEFAULT NULL COMMENT 'MIME类型',
  `storage_provider` varchar(50) NOT NULL DEFAULT 'ALIYUN_OSS' COMMENT '存储服务商',
  `bucket_name` varchar(100) DEFAULT NULL COMMENT 'Bucket名称',
  `object_key` varchar(500) NOT NULL COMMENT '对象Key',
  `object_url` varchar(1000) DEFAULT NULL COMMENT '访问地址',
  `uploaded_by` bigint NOT NULL COMMENT '上传人',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_bug_comment_attachments_bug_id` (`bug_id`),
  KEY `idx_bug_comment_attachments_comment_log_id` (`comment_log_id`),
  KEY `idx_bug_comment_attachments_uploaded_by` (`uploaded_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Bug评论附件表';

DROP TABLE IF EXISTS `bug_saved_views`;
CREATE TABLE `bug_saved_views` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `view_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '视图名称',
  `visibility` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PRIVATE' COMMENT 'PRIVATE/SHARED',
  `view_config` json NOT NULL COMMENT '筛选与分组配置JSON',
  `created_by` bigint NOT NULL COMMENT '创建人用户ID',
  `updated_by` bigint DEFAULT NULL COMMENT '最后修改人用户ID',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_bug_saved_views_creator` (`created_by`),
  KEY `idx_bug_saved_views_visibility` (`visibility`),
  KEY `idx_bug_saved_views_deleted` (`deleted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Bug列表筛选视图';

DROP TABLE IF EXISTS `bug_status_logs`;
CREATE TABLE `bug_status_logs` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `bug_id` bigint NOT NULL COMMENT '关联Bug',
  `from_status_code` varchar(50) DEFAULT NULL COMMENT '变更前状态',
  `to_status_code` varchar(50) NOT NULL COMMENT '变更后状态',
  `operator_id` bigint NOT NULL COMMENT '操作人',
  `remark` text COMMENT '备注',
  `parent_comment_id` bigint DEFAULT NULL COMMENT '父评论日志ID，仅评论/回复使用',
  `edited_at` datetime DEFAULT NULL COMMENT '评论编辑时间',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_bug_id` (`bug_id`),
  KEY `idx_operator_id` (`operator_id`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_bug_status_logs_parent_comment_id` (`parent_comment_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Bug状态变更日志表';

DROP TABLE IF EXISTS `bug_watchers`;
CREATE TABLE `bug_watchers` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `bug_id` bigint NOT NULL COMMENT 'Bug ID',
  `user_id` bigint NOT NULL COMMENT '关注人用户ID',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_bug_watcher` (`bug_id`,`user_id`),
  KEY `idx_bug_id` (`bug_id`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Bug关注人关系表';

DROP TABLE IF EXISTS `bug_workflow_transitions`;
CREATE TABLE `bug_workflow_transitions` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `from_status_code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '来源状态编码',
  `to_status_code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '目标状态编码',
  `action_key` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '动作编码',
  `action_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '动作名称',
  `enabled` tinyint(1) NOT NULL DEFAULT '1' COMMENT '是否启用',
  `sort_order` int NOT NULL DEFAULT '100' COMMENT '排序',
  `require_remark` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否要求备注',
  `require_fix_solution` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否要求修复方案',
  `require_verify_result` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否要求验证结果',
  `created_by` bigint DEFAULT NULL COMMENT '创建人',
  `updated_by` bigint DEFAULT NULL COMMENT '更新人',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_bug_workflow_transition` (`from_status_code`,`action_key`,`to_status_code`),
  KEY `idx_bug_workflow_from_status` (`from_status_code`,`enabled`,`sort_order`),
  KEY `idx_bug_workflow_deleted` (`deleted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Bug流程流转配置';

DROP TABLE IF EXISTS `bugs`;
CREATE TABLE `bugs` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `bug_no` varchar(32) DEFAULT NULL COMMENT 'Bug业务编号',
  `title` varchar(200) NOT NULL COMMENT 'Bug标题',
  `description` text NOT NULL COMMENT 'Bug描述',
  `severity_code` varchar(50) NOT NULL COMMENT '严重程度字典编码',
  `priority_code` varchar(50) NOT NULL COMMENT '优先级字典编码',
  `bug_type_code` varchar(50) DEFAULT NULL COMMENT 'Bug类型字典编码',
  `status_code` varchar(50) NOT NULL COMMENT '状态字典编码',
  `product_code` varchar(50) DEFAULT NULL COMMENT '产品模块字典编码',
  `issue_stage` varchar(50) DEFAULT NULL COMMENT 'Bug阶段字典编码',
  `reproduce_steps` text NOT NULL COMMENT '重现步骤',
  `expected_result` text NOT NULL COMMENT '预期结果',
  `actual_result` text NOT NULL COMMENT '实际结果',
  `environment_info` text COMMENT '环境信息',
  `demand_id` varchar(64) DEFAULT NULL COMMENT '关联需求ID',
  `reporter_id` bigint NOT NULL COMMENT '发现人',
  `assignee_id` bigint NOT NULL COMMENT '处理人',
  `fix_solution` text COMMENT '修复方案',
  `verify_result` text COMMENT '验证结果',
  `closed_at` datetime DEFAULT NULL COMMENT '关闭时间',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL COMMENT '软删除时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_bug_no` (`bug_no`),
  KEY `idx_status_code` (`status_code`),
  KEY `idx_severity_code` (`severity_code`),
  KEY `idx_priority_code` (`priority_code`),
  KEY `idx_bug_type_code` (`bug_type_code`),
  KEY `idx_product_code` (`product_code`),
  KEY `idx_demand_id` (`demand_id`),
  KEY `idx_reporter_id` (`reporter_id`),
  KEY `idx_assignee_id` (`assignee_id`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_issue_stage` (`issue_stage`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Bug主表';

DROP TABLE IF EXISTS `config_dict_items`;
CREATE TABLE `config_dict_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `type_key` varchar(64) NOT NULL,
  `item_code` varchar(64) NOT NULL,
  `item_name` varchar(64) NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `enabled` tinyint(1) NOT NULL DEFAULT '1',
  `color` varchar(32) DEFAULT NULL,
  `remark` varchar(255) DEFAULT NULL,
  `extra_json` json DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_type_item_code` (`type_key`,`item_code`),
  KEY `idx_type_sort` (`type_key`,`sort_order`,`id`),
  CONSTRAINT `fk_dict_items_type_key` FOREIGN KEY (`type_key`) REFERENCES `config_dict_types` (`type_key`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `config_dict_types`;
CREATE TABLE `config_dict_types` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `type_key` varchar(64) NOT NULL,
  `type_name` varchar(64) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `enabled` tinyint(1) NOT NULL DEFAULT '1',
  `is_builtin` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_type_key` (`type_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `culture_push_configs`;
CREATE TABLE `culture_push_configs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `config_name` varchar(128) COLLATE utf8mb4_unicode_ci NOT NULL,
  `enabled` tinyint(1) NOT NULL DEFAULT '1',
  `target_chat_id` varchar(128) COLLATE utf8mb4_unicode_ci NOT NULL,
  `target_chat_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `schedule_type` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `schedule_time` varchar(8) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `schedule_weekdays_json` json DEFAULT NULL,
  `schedule_once_at` datetime DEFAULT NULL,
  `message_title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message_content` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `image_url` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `image_urls_json` json DEFAULT NULL,
  `link_text` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `link_url` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `link_prefix` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `remark` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `last_sent_at` datetime DEFAULT NULL,
  `next_run_at` datetime DEFAULT NULL,
  `last_status` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `last_error_message` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_by` bigint unsigned DEFAULT NULL,
  `updated_by` bigint unsigned DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_culture_push_enabled_next` (`enabled`,`next_run_at`),
  KEY `idx_culture_push_deleted` (`deleted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `culture_push_logs`;
CREATE TABLE `culture_push_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `config_id` bigint unsigned NOT NULL,
  `send_type` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SCHEDULED',
  `scheduled_at` datetime DEFAULT NULL,
  `sent_at` datetime DEFAULT NULL,
  `status` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `error_message` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `request_payload_json` json DEFAULT NULL,
  `response_payload_json` json DEFAULT NULL,
  `created_by` bigint unsigned DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_culture_push_logs_config` (`config_id`,`created_at`),
  KEY `idx_culture_push_logs_status` (`status`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `demand_saved_views`;
CREATE TABLE `demand_saved_views` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `view_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '视图名称',
  `visibility` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PRIVATE' COMMENT 'PRIVATE/SHARED',
  `view_config` json NOT NULL COMMENT '需求池筛选配置JSON',
  `created_by` bigint NOT NULL COMMENT '创建人用户ID',
  `updated_by` bigint DEFAULT NULL COMMENT '最后修改人用户ID',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_demand_saved_views_creator` (`created_by`),
  KEY `idx_demand_saved_views_visibility` (`visibility`),
  KEY `idx_demand_saved_views_deleted` (`deleted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='需求池筛选视图';

DROP TABLE IF EXISTS `demand_score_records`;
CREATE TABLE `demand_score_records` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `slot_id` bigint NOT NULL,
  `task_id` bigint NOT NULL,
  `subject_id` bigint NOT NULL,
  `demand_id` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `evaluatee_user_id` int NOT NULL,
  `evaluator_user_id` int NOT NULL,
  `delivery_score` decimal(5,2) NOT NULL,
  `collaboration_score` decimal(5,2) NOT NULL,
  `responsibility_score` decimal(5,2) NOT NULL,
  `weighted_score` decimal(5,2) NOT NULL,
  `comment` text COLLATE utf8mb4_unicode_ci,
  `submitted_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_demand_score_records_slot` (`slot_id`),
  KEY `idx_demand_score_records_task` (`task_id`),
  KEY `idx_demand_score_records_subject` (`subject_id`),
  KEY `idx_demand_score_records_evaluator` (`evaluator_user_id`),
  KEY `idx_demand_score_records_evaluatee` (`evaluatee_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `demand_score_slots`;
CREATE TABLE `demand_score_slots` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `task_id` bigint NOT NULL,
  `subject_id` bigint NOT NULL,
  `demand_id` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `evaluatee_user_id` int NOT NULL,
  `evaluator_user_id` int NOT NULL,
  `evaluator_name` varchar(128) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `slot_type` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slot_key` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `base_weight` decimal(8,2) NOT NULL DEFAULT '0.00',
  `role_keys_json` json DEFAULT NULL,
  `status` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `skipped_reason` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `declined_at` datetime DEFAULT NULL,
  `submitted_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_demand_score_slot` (`subject_id`,`evaluator_user_id`,`slot_key`),
  KEY `idx_demand_score_slots_task` (`task_id`),
  KEY `idx_demand_score_slots_evaluator` (`evaluator_user_id`,`status`),
  KEY `idx_demand_score_slots_evaluatee` (`evaluatee_user_id`),
  KEY `idx_demand_score_slots_type` (`slot_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `demand_score_subjects`;
CREATE TABLE `demand_score_subjects` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `task_id` bigint NOT NULL,
  `demand_id` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `evaluatee_user_id` int NOT NULL,
  `evaluatee_name` varchar(128) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `source_json` json DEFAULT NULL,
  `status` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `final_score` decimal(5,2) DEFAULT NULL,
  `delivery_score` decimal(5,2) DEFAULT NULL,
  `collaboration_score` decimal(5,2) DEFAULT NULL,
  `responsibility_score` decimal(5,2) DEFAULT NULL,
  `effective_weight` decimal(8,2) NOT NULL DEFAULT '0.00',
  `submitted_role_keys_json` json DEFAULT NULL,
  `missing_role_keys_json` json DEFAULT NULL,
  `result_calculated_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_demand_score_subject` (`task_id`,`evaluatee_user_id`),
  KEY `idx_demand_score_subjects_demand` (`demand_id`),
  KEY `idx_demand_score_subjects_evaluatee` (`evaluatee_user_id`),
  KEY `idx_demand_score_subjects_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `demand_score_tasks`;
CREATE TABLE `demand_score_tasks` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `demand_id` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `demand_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `owner_user_id` int DEFAULT NULL,
  `project_manager_user_id` int DEFAULT NULL,
  `status` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `result_ready` tinyint(1) NOT NULL DEFAULT '0',
  `partial_missing` tinyint(1) NOT NULL DEFAULT '0',
  `deadline_at` datetime NOT NULL,
  `completed_at` datetime DEFAULT NULL,
  `generated_by` int DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_demand_score_tasks_demand` (`demand_id`),
  KEY `idx_demand_score_tasks_status` (`status`),
  KEY `idx_demand_score_tasks_deadline` (`deadline_at`),
  KEY `idx_demand_score_tasks_owner` (`owner_user_id`),
  KEY `idx_demand_score_tasks_pm` (`project_manager_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `demand_value_review_logs`;
CREATE TABLE `demand_value_review_logs` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `review_id` bigint NOT NULL,
  `action_type` varchar(32) NOT NULL,
  `from_status` varchar(32) DEFAULT NULL,
  `to_status` varchar(32) DEFAULT NULL,
  `action_note` text,
  `operator_user_id` int NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_demand_value_review_logs_review_id` (`review_id`),
  KEY `idx_demand_value_review_logs_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `demand_value_review_participant_scores`;
CREATE TABLE `demand_value_review_participant_scores` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `participant_id` bigint NOT NULL,
  `completion_score` int NOT NULL,
  `value_score` int NOT NULL,
  `score_reason` text,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_demand_value_review_participant_score` (`participant_id`),
  KEY `idx_demand_value_review_participant_scores_participant_id` (`participant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `demand_value_review_participants`;
CREATE TABLE `demand_value_review_participants` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `review_id` bigint NOT NULL,
  `user_id` int NOT NULL,
  `status` varchar(32) NOT NULL DEFAULT 'PENDING',
  `created_by` int NOT NULL,
  `updated_by` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_demand_value_review_participant` (`review_id`,`user_id`),
  KEY `idx_demand_value_review_participants_review_id` (`review_id`),
  KEY `idx_demand_value_review_participants_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `demand_value_reviews`;
CREATE TABLE `demand_value_reviews` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `demand_id` varchar(64) NOT NULL,
  `status` varchar(32) NOT NULL DEFAULT 'PENDING',
  `overall_score` int DEFAULT NULL,
  `related_okr` text,
  `review_value_summary` text,
  `review_benefit_result` text,
  `review_improvement_notes` text,
  `skip_reason` text,
  `created_by` int NOT NULL,
  `updated_by` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `submitted_at` datetime DEFAULT NULL,
  `review_date` date DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_demand_value_review_demand` (`demand_id`),
  KEY `idx_demand_value_review_status` (`status`),
  KEY `idx_demand_value_review_updated_at` (`updated_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `departments`;
CREATE TABLE `departments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `parent_id` int DEFAULT NULL,
  `manager_user_id` int DEFAULT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `enabled` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_departments_parent` (`parent_id`),
  CONSTRAINT `departments_ibfk_1` FOREIGN KEY (`parent_id`) REFERENCES `departments` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

DROP TABLE IF EXISTS `developer_accounts`;
CREATE TABLE `developer_accounts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `company_code` varchar(64) DEFAULT NULL COMMENT '公司主体字典编码',
  `company_name` varchar(120) NOT NULL,
  `account_name` varchar(120) NOT NULL,
  `account_id` varchar(120) DEFAULT NULL,
  `status_code` varchar(50) NOT NULL,
  `owner_user_id` bigint unsigned DEFAULT NULL,
  `owner_name` varchar(80) DEFAULT NULL,
  `created_by` bigint unsigned DEFAULT NULL,
  `updated_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_developer_accounts_company` (`company_name`),
  KEY `idx_developer_accounts_status` (`status_code`),
  KEY `idx_developer_accounts_owner` (`owner_name`),
  KEY `idx_developer_accounts_deleted_updated` (`deleted_at`,`updated_at`),
  KEY `idx_developer_accounts_owner_user` (`owner_user_id`),
  KEY `idx_developer_accounts_company_code` (`company_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `efficiency_factor_settings`;
CREATE TABLE `efficiency_factor_settings` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `factor_type` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '系数类型：JOB_LEVEL_WEIGHT / TASK_DIFFICULTY_WEIGHT',
  `item_code` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '对应字典项编码',
  `item_name_snapshot` varchar(128) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '保存时的字典项名称快照',
  `coefficient` decimal(10,2) NOT NULL DEFAULT '1.00' COMMENT '系数值',
  `enabled` tinyint(1) NOT NULL DEFAULT '1' COMMENT '是否启用',
  `remark` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '备注',
  `updated_by` bigint DEFAULT NULL COMMENT '最后维护人',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_efficiency_factor_type_item` (`factor_type`,`item_code`),
  KEY `idx_efficiency_factor_updated_by` (`updated_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='效能系数配置';

DROP TABLE IF EXISTS `feedback_ai_prompt_configs`;
CREATE TABLE `feedback_ai_prompt_configs` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `config_key` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `config_value_json` json NOT NULL,
  `updated_by` bigint DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_feedback_ai_prompt_configs_key` (`config_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `feishu_user_bindings`;
CREATE TABLE `feishu_user_bindings` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `feishu_snapshot_id` bigint DEFAULT NULL,
  `open_id` varchar(191) NOT NULL,
  `union_id` varchar(191) DEFAULT NULL,
  `feishu_user_id` varchar(191) DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_feishu_binding_user_id` (`user_id`),
  UNIQUE KEY `uk_feishu_binding_open_id` (`open_id`),
  KEY `idx_feishu_binding_snapshot_id` (`feishu_snapshot_id`),
  KEY `idx_feishu_binding_union_id` (`union_id`),
  KEY `idx_feishu_binding_user_open` (`feishu_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `feishu_user_snapshots`;
CREATE TABLE `feishu_user_snapshots` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `app_id` varchar(128) NOT NULL DEFAULT '',
  `tenant_key` varchar(128) DEFAULT NULL,
  `open_id` varchar(191) NOT NULL,
  `union_id` varchar(191) DEFAULT NULL,
  `feishu_user_id` varchar(191) DEFAULT NULL,
  `name` varchar(128) NOT NULL DEFAULT '',
  `en_name` varchar(128) DEFAULT NULL,
  `nickname` varchar(128) DEFAULT NULL,
  `mobile` varchar(64) DEFAULT NULL,
  `email` varchar(191) DEFAULT NULL,
  `enterprise_email` varchar(191) DEFAULT NULL,
  `employee_no` varchar(64) DEFAULT NULL,
  `avatar_url` varchar(500) DEFAULT NULL,
  `department_ids_text` longtext,
  `department_names_text` longtext,
  `primary_department_id` varchar(191) DEFAULT NULL,
  `primary_department_name` varchar(191) DEFAULT NULL,
  `leader_user_id` varchar(191) DEFAULT NULL,
  `job_title` varchar(191) DEFAULT NULL,
  `city` varchar(128) DEFAULT NULL,
  `country` varchar(64) DEFAULT NULL,
  `work_station` varchar(191) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `is_resigned` tinyint(1) NOT NULL DEFAULT '0',
  `status_text` longtext,
  `raw_payload` longtext,
  `sync_batch_id` varchar(64) DEFAULT NULL,
  `last_synced_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_feishu_open_id` (`open_id`),
  KEY `idx_feishu_union_id` (`union_id`),
  KEY `idx_feishu_user_id` (`feishu_user_id`),
  KEY `idx_feishu_mobile` (`mobile`),
  KEY `idx_feishu_email` (`email`),
  KEY `idx_feishu_active` (`is_active`,`is_resigned`),
  KEY `idx_feishu_sync_time` (`last_synced_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `matrix_package_delivery_platforms`;
CREATE TABLE `matrix_package_delivery_platforms` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `package_id` bigint unsigned NOT NULL,
  `platform_code` varchar(50) NOT NULL,
  `channel_code` varchar(50) NOT NULL,
  `status_code` varchar(50) NOT NULL,
  `created_by` bigint unsigned DEFAULT NULL,
  `updated_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_matrix_package_delivery_platform` (`package_id`,`platform_code`),
  KEY `idx_matrix_package_delivery_platform` (`platform_code`,`status_code`),
  KEY `idx_matrix_package_delivery_channel` (`channel_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `matrix_package_production_nodes`;
CREATE TABLE `matrix_package_production_nodes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `package_id` bigint unsigned NOT NULL,
  `node_code` varchar(60) NOT NULL,
  `status_code` varchar(40) NOT NULL DEFAULT 'NOT_STARTED',
  `block_reason` varchar(1000) DEFAULT NULL,
  `owner_user_id` bigint unsigned DEFAULT NULL,
  `owner_name` varchar(80) DEFAULT NULL,
  `expected_delivery_date` datetime DEFAULT NULL,
  `expected_delivery_date_source` varchar(20) DEFAULT NULL,
  `started_by` bigint unsigned DEFAULT NULL,
  `started_at` datetime DEFAULT NULL,
  `completed_by` bigint unsigned DEFAULT NULL,
  `completed_at` datetime DEFAULT NULL,
  `updated_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_matrix_package_production_node` (`package_id`,`node_code`),
  KEY `idx_matrix_package_production_node_status` (`status_code`),
  KEY `idx_matrix_package_production_node_package` (`package_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `matrix_package_review_plans`;
CREATE TABLE `matrix_package_review_plans` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `package_id` bigint unsigned NOT NULL COMMENT '矩阵包ID',
  `review_stage_code` varchar(50) NOT NULL DEFAULT 'PENDING_REVIEW_SUBMIT' COMMENT '送审阶段',
  `planned_first_submit_at` datetime DEFAULT NULL COMMENT '计划首次送审时间',
  `actual_first_submit_at` datetime DEFAULT NULL COMMENT '实际首次送审时间',
  `planned_second_submit_at` datetime DEFAULT NULL COMMENT '计划二次送审时间',
  `actual_second_submit_at` datetime DEFAULT NULL COMMENT '实际二次送审时间',
  `ad_account_binding_status` varchar(50) NOT NULL DEFAULT 'NOT_REQUIRED' COMMENT '广告账号绑定状态',
  `owner_user_id` bigint unsigned DEFAULT NULL COMMENT '送审负责人用户ID',
  `owner_name` varchar(80) DEFAULT NULL COMMENT '送审负责人展示名',
  `remark` varchar(1000) DEFAULT NULL COMMENT '备注',
  `created_by` bigint unsigned DEFAULT NULL,
  `updated_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_matrix_package_review_plan_package` (`package_id`),
  KEY `idx_matrix_package_review_plan_stage` (`review_stage_code`),
  KEY `idx_matrix_package_review_plan_owner` (`owner_user_id`),
  KEY `idx_matrix_package_review_plan_first_submit` (`planned_first_submit_at`),
  KEY `idx_matrix_package_review_plan_second_submit` (`planned_second_submit_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `matrix_package_side_notes`;
CREATE TABLE `matrix_package_side_notes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `package_id` bigint unsigned NOT NULL,
  `note_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` mediumtext COLLATE utf8mb4_unicode_ci,
  `confirmed_content` mediumtext COLLATE utf8mb4_unicode_ci,
  `confirmed_by` bigint unsigned DEFAULT NULL,
  `confirmed_at` timestamp NULL DEFAULT NULL,
  `owner_user_id` bigint unsigned DEFAULT NULL,
  `owner_name` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `expected_delivery_date` datetime DEFAULT NULL,
  `expected_delivery_date_source` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_by` bigint unsigned DEFAULT NULL,
  `updated_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_matrix_package_side_note_type` (`package_id`,`note_type`),
  KEY `idx_matrix_package_side_notes_package` (`package_id`),
  KEY `idx_matrix_package_side_notes_type` (`note_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `matrix_package_versions`;
CREATE TABLE `matrix_package_versions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `matrix_package_id` bigint unsigned NOT NULL,
  `version_number` varchar(80) NOT NULL,
  `version_info` mediumtext,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_matrix_package_version_number` (`matrix_package_id`,`version_number`),
  KEY `idx_matrix_package_versions_package_updated` (`matrix_package_id`,`updated_at`),
  CONSTRAINT `fk_matrix_package_versions_package` FOREIGN KEY (`matrix_package_id`) REFERENCES `matrix_packages` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `matrix_packages`;
CREATE TABLE `matrix_packages` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `developer_account_id` bigint unsigned DEFAULT NULL,
  `package_name` varchar(120) NOT NULL,
  `app_id` varchar(80) DEFAULT NULL,
  `new_package_version` varchar(50) DEFAULT NULL,
  `domain_info` varchar(255) DEFAULT NULL,
  `platform` varchar(40) DEFAULT NULL,
  `delivery_channel_code` varchar(50) DEFAULT NULL,
  `delivery_status_code` varchar(50) DEFAULT NULL,
  `has_operated` tinyint(1) NOT NULL DEFAULT '0',
  `owner_user_id` bigint unsigned DEFAULT NULL,
  `owner_name` varchar(80) DEFAULT NULL,
  `status_code` varchar(50) NOT NULL,
  `health_code` varchar(50) DEFAULT NULL,
  `production_stage_code` varchar(50) DEFAULT NULL,
  `expected_cold_ready_date` datetime DEFAULT NULL,
  `expected_cold_ready_date_source` varchar(20) DEFAULT NULL,
  `side_check_deadline_at` datetime DEFAULT NULL,
  `side_check_deadline_source` varchar(20) DEFAULT NULL,
  `latest_progress` varchar(500) DEFAULT NULL,
  `production_checklist` json DEFAULT NULL,
  `linked_demand_id` varchar(64) DEFAULT NULL COMMENT '关联项目管理需求ID',
  `created_by` bigint unsigned DEFAULT NULL,
  `updated_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_matrix_packages_status` (`status_code`),
  KEY `idx_matrix_packages_health` (`health_code`),
  KEY `idx_matrix_packages_owner` (`owner_name`),
  KEY `idx_matrix_packages_deleted_updated` (`deleted_at`,`updated_at`),
  KEY `idx_matrix_packages_developer_account` (`developer_account_id`),
  KEY `idx_matrix_packages_production_stage` (`production_stage_code`),
  KEY `idx_matrix_packages_expected_cold_ready` (`expected_cold_ready_date`),
  KEY `idx_matrix_packages_owner_user` (`owner_user_id`),
  KEY `idx_matrix_packages_linked_demand` (`linked_demand_id`),
  KEY `idx_matrix_packages_delivery_status` (`delivery_status_code`),
  KEY `idx_matrix_packages_delivery_channel` (`delivery_channel_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `menu_visibility_rules`;
CREATE TABLE `menu_visibility_rules` (
  `menu_key` varchar(128) NOT NULL,
  `scope_type` varchar(32) NOT NULL DEFAULT 'ALL',
  `department_id` int DEFAULT NULL,
  `department_ids_json` json DEFAULT NULL,
  `role_keys_json` json DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`menu_key`),
  KEY `idx_scope_dept` (`scope_type`,`department_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `node_status_logs`;
CREATE TABLE `node_status_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `node_id` bigint NOT NULL COMMENT '关联节点ID',
  `from_status` varchar(20) DEFAULT NULL COMMENT '变更前状态',
  `to_status` varchar(20) NOT NULL COMMENT '变更后状态',
  `operator_id` bigint NOT NULL COMMENT '操作人',
  `operation_type` varchar(20) DEFAULT NULL COMMENT '操作类型',
  `remark` text COMMENT '备注',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_node_id` (`node_id`),
  KEY `idx_operator_id` (`operator_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='节点状态变更日志表';

DROP TABLE IF EXISTS `notification_config`;
CREATE TABLE `notification_config` (
  `id` int NOT NULL AUTO_INCREMENT,
  `scene` varchar(50) NOT NULL COMMENT '通知场景',
  `enabled` tinyint NOT NULL DEFAULT '1' COMMENT '是否启用',
  `receiver_roles` json DEFAULT NULL COMMENT '接收角色列表',
  `advance_days` int NOT NULL DEFAULT '1' COMMENT '提前天数',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_scene` (`scene`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='通知配置表';

DROP TABLE IF EXISTS `notification_logs`;
CREATE TABLE `notification_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `notification_id` bigint unsigned NOT NULL DEFAULT '0' COMMENT '关联规则ID',
  `receiver_id` bigint unsigned NOT NULL DEFAULT '0',
  `channel` varchar(16) NOT NULL DEFAULT 'FEISHU' COMMENT '渠道 FEISHU/IN_APP',
  `attempt_no` int unsigned NOT NULL DEFAULT '1' COMMENT '重试次数',
  `status` varchar(16) NOT NULL DEFAULT 'SUCCESS' COMMENT '发送状态 SUCCESS/FAILED/SKIPPED',
  `error_message` varchar(1000) DEFAULT NULL,
  `request_payload` json DEFAULT NULL,
  `response_payload` json DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notification_logs_notification_id` (`notification_id`),
  KEY `idx_notification_logs_status_created` (`status`,`created_at`),
  KEY `idx_notification_logs_receiver_id` (`receiver_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `notification_rule_receivers`;
CREATE TABLE `notification_rule_receivers` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `rule_id` bigint unsigned NOT NULL,
  `receiver_type` varchar(16) NOT NULL COMMENT '接收人类型 ROLE/USER/DEPT/DYNAMIC',
  `receiver_value` varchar(255) NOT NULL COMMENT '接收值（ID或路径）',
  `receiver_label` varchar(255) DEFAULT NULL COMMENT '展示名称',
  `enabled` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notification_rule_receivers_rule_enabled` (`rule_id`,`enabled`),
  KEY `idx_notification_rule_receivers_type_value` (`receiver_type`,`receiver_value`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `notification_rules`;
CREATE TABLE `notification_rules` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `rule_code` varchar(64) NOT NULL,
  `rule_name` varchar(128) NOT NULL,
  `biz_domain` varchar(64) NOT NULL DEFAULT 'default' COMMENT '业务域',
  `biz_line_id` bigint unsigned NOT NULL DEFAULT '0' COMMENT '业务线ID，0表示全局',
  `event_type` varchar(64) NOT NULL,
  `template_id` bigint unsigned DEFAULT NULL,
  `message_title` varchar(255) DEFAULT NULL COMMENT '规则通知标题模板',
  `message_content` text COMMENT '规则通知内容模板',
  `channels_json` json DEFAULT NULL COMMENT '发送渠道配置JSON',
  `frequency` varchar(16) NOT NULL DEFAULT 'IMMEDIATE' COMMENT '发送频率',
  `trigger_condition_type` varchar(16) NOT NULL DEFAULT 'ALWAYS' COMMENT '触发条件类型',
  `trigger_condition_json` json DEFAULT NULL COMMENT '触发条件JSON',
  `enabled` tinyint(1) NOT NULL DEFAULT '1',
  `last_triggered_at` datetime DEFAULT NULL,
  `created_by` bigint DEFAULT NULL COMMENT '创建人ID',
  `updated_by` bigint DEFAULT NULL COMMENT '更新人ID',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_notification_rules_code` (`rule_code`),
  KEY `idx_notification_rules_event_enabled` (`event_type`,`enabled`),
  KEY `idx_notification_rules_event_type` (`event_type`),
  KEY `idx_notification_rules_biz_line` (`biz_line_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `notification_send_control`;
CREATE TABLE `notification_send_control` (
  `id` tinyint unsigned NOT NULL COMMENT '固定单行配置ID',
  `send_mode` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'live' COMMENT '发送模式 live/shadow/whitelist',
  `whitelist_open_ids` text COLLATE utf8mb4_unicode_ci COMMENT '白名单用户 open_id（逗号分隔）',
  `whitelist_chat_ids` text COLLATE utf8mb4_unicode_ci COMMENT '白名单群 chat_id（逗号分隔）',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='通知发送控制配置';

DROP TABLE IF EXISTS `notification_template_files`;
CREATE TABLE `notification_template_files` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `template_key` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `template_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sort_order` int NOT NULL DEFAULT '100',
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `mime_type` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `storage_provider` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bucket_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `object_key` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `object_url` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_by` bigint DEFAULT NULL,
  `updated_by` bigint DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_notification_template_files_key` (`template_key`),
  KEY `idx_notification_template_files_sort` (`sort_order`,`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `notification_templates`;
CREATE TABLE `notification_templates` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `template_code` varchar(64) NOT NULL COMMENT '模板编码',
  `template_name` varchar(128) NOT NULL COMMENT '模板名称',
  `title_template` varchar(255) DEFAULT NULL COMMENT '标题模板',
  `content_template` text COMMENT '内容模板',
  `enabled` tinyint(1) NOT NULL DEFAULT '1' COMMENT '是否启用',
  `created_by` bigint DEFAULT NULL COMMENT '创建人ID',
  `updated_by` bigint DEFAULT NULL COMMENT '更新人ID',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_notification_templates_code` (`template_code`),
  KEY `idx_notification_templates_enabled` (`enabled`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='通知模板';

DROP TABLE IF EXISTS `notification_trigger_cursor`;
CREATE TABLE `notification_trigger_cursor` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `rule_id` bigint unsigned NOT NULL,
  `trigger_key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `expire_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_rule_trigger_key` (`rule_id`,`trigger_key`),
  KEY `idx_expire_at` (`expire_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `permissions`;
CREATE TABLE `permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `permission_code` varchar(128) DEFAULT NULL,
  `permission_name` varchar(128) DEFAULT NULL,
  `module_key` varchar(64) DEFAULT NULL,
  `enabled` tinyint(1) NOT NULL DEFAULT '1',
  `name` varchar(128) DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `uk_permission_code` (`permission_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

DROP TABLE IF EXISTS `pm_activity_logs`;
CREATE TABLE `pm_activity_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int DEFAULT NULL,
  `requirement_id` int DEFAULT NULL,
  `bug_id` int DEFAULT NULL,
  `entity_type` varchar(20) NOT NULL,
  `entity_id` int NOT NULL,
  `action` varchar(50) NOT NULL,
  `action_detail` text,
  `operator_user_id` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pm_activity_logs_project_id` (`project_id`),
  KEY `idx_pm_activity_logs_requirement_id` (`requirement_id`),
  KEY `idx_pm_activity_logs_bug_id` (`bug_id`),
  KEY `idx_pm_activity_logs_entity` (`entity_type`,`entity_id`),
  KEY `idx_pm_activity_logs_operator_user_id` (`operator_user_id`),
  CONSTRAINT `fk_pm_activity_logs_bug_id` FOREIGN KEY (`bug_id`) REFERENCES `pm_bugs` (`id`),
  CONSTRAINT `fk_pm_activity_logs_operator_user_id` FOREIGN KEY (`operator_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_pm_activity_logs_project_id` FOREIGN KEY (`project_id`) REFERENCES `pm_projects` (`id`),
  CONSTRAINT `fk_pm_activity_logs_requirement_id` FOREIGN KEY (`requirement_id`) REFERENCES `pm_requirements` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `pm_bugs`;
CREATE TABLE `pm_bugs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bug_code` varchar(20) DEFAULT NULL,
  `project_id` int NOT NULL,
  `requirement_id` int DEFAULT NULL,
  `demand_id` varchar(20) DEFAULT NULL,
  `title` varchar(200) NOT NULL,
  `description` text,
  `reproduce_steps` text,
  `severity` varchar(20) NOT NULL DEFAULT 'MEDIUM',
  `status` varchar(20) NOT NULL DEFAULT 'OPEN',
  `stage` varchar(20) NOT NULL DEFAULT 'DEVELOPMENT',
  `assignee_user_id` int DEFAULT NULL,
  `estimated_hours` decimal(10,2) NOT NULL DEFAULT '0.00',
  `actual_hours` decimal(10,2) NOT NULL DEFAULT '0.00',
  `due_date` date DEFAULT NULL,
  `resolved_at` datetime DEFAULT NULL,
  `verified_at` datetime DEFAULT NULL,
  `closed_at` datetime DEFAULT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT '0',
  `created_by` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_pm_bugs_bug_code` (`bug_code`),
  KEY `idx_pm_bugs_project_id` (`project_id`),
  KEY `idx_pm_bugs_requirement_id` (`requirement_id`),
  KEY `idx_pm_bugs_status` (`status`),
  KEY `idx_pm_bugs_severity` (`severity`),
  KEY `idx_pm_bugs_assignee_user_id` (`assignee_user_id`),
  KEY `idx_pm_bugs_demand_id` (`demand_id`),
  CONSTRAINT `fk_pm_bugs_assignee_user_id` FOREIGN KEY (`assignee_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_pm_bugs_project_id` FOREIGN KEY (`project_id`) REFERENCES `pm_projects` (`id`),
  CONSTRAINT `fk_pm_bugs_requirement_id` FOREIGN KEY (`requirement_id`) REFERENCES `pm_requirements` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `pm_project_members`;
CREATE TABLE `pm_project_members` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `user_id` int NOT NULL,
  `project_role` varchar(20) NOT NULL DEFAULT 'DEV',
  `is_deleted` tinyint(1) NOT NULL DEFAULT '0',
  `joined_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_by` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_pm_project_members_project_user` (`project_id`,`user_id`),
  KEY `idx_pm_project_members_user_id` (`user_id`),
  KEY `idx_pm_project_members_project_role` (`project_role`),
  CONSTRAINT `fk_pm_project_members_project_id` FOREIGN KEY (`project_id`) REFERENCES `pm_projects` (`id`),
  CONSTRAINT `fk_pm_project_members_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `pm_projects`;
CREATE TABLE `pm_projects` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `project_code` varchar(50) DEFAULT NULL,
  `description` text,
  `status` varchar(20) NOT NULL DEFAULT 'IN_PROGRESS',
  `owner_user_id` int DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT '0',
  `created_by` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_pm_projects_name` (`name`),
  UNIQUE KEY `uk_pm_projects_code` (`project_code`),
  KEY `idx_pm_projects_status` (`status`),
  KEY `idx_pm_projects_owner_user_id` (`owner_user_id`),
  KEY `idx_pm_projects_created_by` (`created_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `pm_requirements`;
CREATE TABLE `pm_requirements` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text,
  `priority` varchar(20) NOT NULL DEFAULT 'MEDIUM',
  `status` varchar(20) NOT NULL DEFAULT 'TODO',
  `stage` varchar(20) NOT NULL DEFAULT 'REQUIREMENT',
  `assignee_user_id` int DEFAULT NULL,
  `estimated_hours` decimal(10,2) NOT NULL DEFAULT '0.00',
  `actual_hours` decimal(10,2) NOT NULL DEFAULT '0.00',
  `start_date` date DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `completed_at` datetime DEFAULT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT '0',
  `created_by` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pm_requirements_project_id` (`project_id`),
  KEY `idx_pm_requirements_status` (`status`),
  KEY `idx_pm_requirements_stage` (`stage`),
  KEY `idx_pm_requirements_priority` (`priority`),
  KEY `idx_pm_requirements_assignee_user_id` (`assignee_user_id`),
  CONSTRAINT `fk_pm_requirements_assignee_user_id` FOREIGN KEY (`assignee_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_pm_requirements_project_id` FOREIGN KEY (`project_id`) REFERENCES `pm_projects` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `pm_user_business_lines`;
CREATE TABLE `pm_user_business_lines` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `project_id` int NOT NULL,
  `created_by` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_pm_user_business_lines_user_id` (`user_id`),
  KEY `idx_pm_user_business_lines_project_id` (`project_id`),
  CONSTRAINT `fk_pm_user_business_lines_project_id` FOREIGN KEY (`project_id`) REFERENCES `pm_projects` (`id`),
  CONSTRAINT `fk_pm_user_business_lines_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `pm_workflow_instance_nodes`;
CREATE TABLE `pm_workflow_instance_nodes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `instance_id` int NOT NULL,
  `node_key` varchar(50) NOT NULL,
  `node_name_snapshot` varchar(100) NOT NULL,
  `sort_order` int NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING/IN_PROGRESS/DONE/SKIPPED/RETURNED',
  `assignee_user_id` int DEFAULT NULL,
  `due_at` datetime DEFAULT NULL,
  `started_at` datetime DEFAULT NULL,
  `finished_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_pm_wf_inst_nodes_key` (`instance_id`,`node_key`),
  UNIQUE KEY `uk_pm_wf_inst_nodes_sort` (`instance_id`,`sort_order`),
  KEY `idx_pm_wf_inst_nodes_instance` (`instance_id`),
  KEY `idx_pm_wf_inst_nodes_assignee` (`assignee_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `pm_workflow_instances`;
CREATE TABLE `pm_workflow_instances` (
  `id` int NOT NULL AUTO_INCREMENT,
  `demand_id` varchar(64) NOT NULL COMMENT 'work_demands.id',
  `project_id` int NOT NULL,
  `template_id` int NOT NULL,
  `template_version_no` int NOT NULL,
  `current_node_key` varchar(50) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'IN_PROGRESS' COMMENT 'IN_PROGRESS/DONE/CANCELLED',
  `started_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `finished_at` datetime DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_pm_wf_instances_demand_id` (`demand_id`),
  KEY `idx_pm_wf_instances_project_status` (`project_id`,`status`),
  KEY `idx_pm_wf_instances_template` (`template_id`,`template_version_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `pm_workflow_operation_logs`;
CREATE TABLE `pm_workflow_operation_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `operator_user_id` int NOT NULL,
  `entity_type` varchar(20) NOT NULL COMMENT 'TEMPLATE/INSTANCE',
  `entity_id` int NOT NULL,
  `action` varchar(50) NOT NULL,
  `detail` text,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pm_wf_op_logs_project_time` (`project_id`,`created_at`),
  KEY `idx_pm_wf_op_logs_entity` (`entity_type`,`entity_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `pm_workflow_template_nodes`;
CREATE TABLE `pm_workflow_template_nodes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `template_id` int NOT NULL,
  `node_key` varchar(50) NOT NULL,
  `node_name` varchar(100) NOT NULL,
  `sort_order` int NOT NULL,
  `is_required` tinyint(1) NOT NULL DEFAULT '1',
  `allow_return_to_keys` json DEFAULT NULL COMMENT '允许回退到的node_key数组',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_pm_wf_tpl_nodes_key` (`template_id`,`node_key`),
  UNIQUE KEY `uk_pm_wf_tpl_nodes_sort` (`template_id`,`sort_order`),
  KEY `idx_pm_wf_tpl_nodes_template_id` (`template_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `pm_workflow_templates`;
CREATE TABLE `pm_workflow_templates` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL COMMENT '业务线ID(pm_projects.id)',
  `template_name` varchar(100) NOT NULL,
  `version_no` int NOT NULL DEFAULT '1',
  `status` varchar(20) NOT NULL DEFAULT 'DRAFT' COMMENT 'DRAFT/PUBLISHED/DISABLED',
  `is_default` tinyint(1) NOT NULL DEFAULT '0',
  `created_by` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `default_project_id` int GENERATED ALWAYS AS ((case when (`is_default` = 1) then `project_id` else NULL end)) STORED,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_pm_wf_templates_project_version` (`project_id`,`version_no`),
  UNIQUE KEY `uk_pm_wf_templates_single_default` (`default_project_id`),
  KEY `idx_pm_wf_templates_project_default` (`project_id`,`is_default`),
  KEY `idx_pm_wf_templates_project_status` (`project_id`,`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `project_members`;
CREATE TABLE `project_members` (
  `id` int NOT NULL AUTO_INCREMENT,
  `demand_id` varchar(64) NOT NULL COMMENT '关联项目ID(work_demands.id)',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_demand_user` (`demand_id`,`user_id`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='项目成员表';

DROP TABLE IF EXISTS `project_templates`;
CREATE TABLE `project_templates` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL COMMENT '模板名称',
  `description` text COMMENT '模板描述',
  `node_config` json NOT NULL COMMENT '节点流程配置',
  `group_chat_config` json DEFAULT NULL COMMENT '自动拉群配置',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '1=启用 0=停用',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='项目模板表';

DROP TABLE IF EXISTS `role_permissions`;
CREATE TABLE `role_permissions` (
  `role_id` int NOT NULL,
  `permission_id` int NOT NULL,
  PRIMARY KEY (`role_id`,`permission_id`),
  KEY `permission_id` (`permission_id`),
  CONSTRAINT `role_permissions_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`),
  CONSTRAINT `role_permissions_ibfk_2` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `role_key` varchar(64) DEFAULT NULL,
  `role_level` int NOT NULL DEFAULT '0',
  `enabled` tinyint(1) NOT NULL DEFAULT '1',
  `is_builtin` tinyint(1) NOT NULL DEFAULT '0',
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  KEY `idx_roles_role_key` (`role_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

DROP TABLE IF EXISTS `schema_migrations`;
CREATE TABLE `schema_migrations` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `filename` varchar(255) NOT NULL,
  `executed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_schema_migrations_filename` (`filename`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `task_collaborators`;
CREATE TABLE `task_collaborators` (
  `id` int NOT NULL AUTO_INCREMENT,
  `task_id` bigint NOT NULL COMMENT '关联任务ID',
  `user_id` bigint NOT NULL COMMENT '协作人ID',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_task_user` (`task_id`,`user_id`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='任务协作人表';

DROP TABLE IF EXISTS `user_change_logs`;
CREATE TABLE `user_change_logs` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `target_user_id` bigint DEFAULT NULL COMMENT '被操作用户ID',
  `action_type` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '操作类型',
  `action_label` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '操作文案',
  `source` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ADMIN' COMMENT '来源：ADMIN/SELF_REGISTER',
  `operator_user_id` bigint DEFAULT NULL COMMENT '操作人ID',
  `operator_name` varchar(128) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '操作人名称',
  `target_username` varchar(128) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '被操作用户名',
  `target_real_name` varchar(128) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '被操作真实姓名',
  `change_summary` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '变更摘要',
  `before_json` longtext COLLATE utf8mb4_unicode_ci COMMENT '变更前快照',
  `after_json` longtext COLLATE utf8mb4_unicode_ci COMMENT '变更后快照',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_change_logs_target_user_id` (`target_user_id`),
  KEY `idx_user_change_logs_operator_user_id` (`operator_user_id`),
  KEY `idx_user_change_logs_action_type` (`action_type`),
  KEY `idx_user_change_logs_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户管理操作日志';

DROP TABLE IF EXISTS `user_departments`;
CREATE TABLE `user_departments` (
  `user_id` int NOT NULL,
  `department_id` int NOT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`,`department_id`),
  KEY `idx_user_departments_department` (`department_id`),
  KEY `idx_user_departments_primary` (`user_id`,`is_primary`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `user_feedback`;
CREATE TABLE `user_feedback` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `date` datetime DEFAULT NULL,
  `user_email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `email_subject` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `product` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '未指定',
  `channel` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '其他',
  `user_question` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_question_cn` text COLLATE utf8mb4_unicode_ci,
  `issue_type` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_request` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_new_request` tinyint(1) NOT NULL DEFAULT '0',
  `ai_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ai_primary_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ai_secondary_categories` json DEFAULT NULL,
  `ai_all_categories` json DEFAULT NULL,
  `ai_sentiment` varchar(32) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ai_reply` text COLLATE utf8mb4_unicode_ci,
  `ai_reply_en` text COLLATE utf8mb4_unicode_ci,
  `support_reply` text COLLATE utf8mb4_unicode_ci,
  `support_reply_en` text COLLATE utf8mb4_unicode_ci,
  `ai_processed` tinyint(1) NOT NULL DEFAULT '0',
  `status` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `created_by` bigint DEFAULT NULL,
  `updated_by` bigint DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `source_uuid` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `source_payload_json` json DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_feedback_source_uuid` (`source_uuid`),
  KEY `idx_user_feedback_date` (`date`),
  KEY `idx_user_feedback_status` (`status`),
  KEY `idx_user_feedback_product` (`product`),
  KEY `idx_user_feedback_ai_processed` (`ai_processed`),
  KEY `idx_user_feedback_created_at` (`created_at`),
  KEY `idx_user_feedback_ai_primary_category` (`ai_primary_category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `user_preferences`;
CREATE TABLE `user_preferences` (
  `user_id` int NOT NULL,
  `display_name` varchar(64) DEFAULT NULL,
  `mobile` varchar(20) DEFAULT NULL,
  `default_home` varchar(64) NOT NULL DEFAULT '/work-logs',
  `date_display_mode` varchar(16) NOT NULL DEFAULT 'datetime',
  `demand_list_compact_default` tinyint(1) NOT NULL DEFAULT '1',
  `app_version_release_group_by_json` longtext,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  KEY `idx_user_preferences_updated_at` (`updated_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `user_roles`;
CREATE TABLE `user_roles` (
  `user_id` int NOT NULL,
  `role_id` int NOT NULL,
  PRIMARY KEY (`user_id`,`role_id`),
  KEY `role_id` (`role_id`),
  CONSTRAINT `user_roles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `user_roles_ibfk_2` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `real_name` varchar(64) DEFAULT NULL,
  `feishu_open_id` varchar(128) DEFAULT NULL COMMENT 'feishu open id',
  `password` varchar(255) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `status` tinyint DEFAULT '1',
  `department_id` int DEFAULT NULL,
  `job_level` varchar(32) DEFAULT NULL COMMENT '职级编码',
  `status_code` varchar(64) NOT NULL DEFAULT 'ACTIVE',
  `include_in_metrics` tinyint(1) NOT NULL DEFAULT '1' COMMENT '是否纳入考核统计：1纳入 0不纳入',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `last_login_at` datetime DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `last_login` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`),
  KEY `fk_department` (`department_id`),
  KEY `idx_users_real_name` (`real_name`),
  CONSTRAINT `fk_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

DROP TABLE IF EXISTS `wf_process_actions`;
CREATE TABLE `wf_process_actions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `instance_id` bigint unsigned NOT NULL,
  `instance_node_id` bigint unsigned DEFAULT NULL,
  `action_type` varchar(64) NOT NULL,
  `from_node_key` varchar(64) DEFAULT NULL,
  `to_node_key` varchar(64) DEFAULT NULL,
  `operator_user_id` int DEFAULT NULL,
  `target_user_id` int DEFAULT NULL,
  `comment` varchar(500) DEFAULT NULL,
  `source_type` varchar(32) DEFAULT NULL,
  `source_id` bigint DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_wf_actions_instance` (`instance_id`,`id`),
  KEY `idx_wf_actions_operator` (`operator_user_id`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `wf_process_instance_nodes`;
CREATE TABLE `wf_process_instance_nodes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `instance_id` bigint unsigned NOT NULL,
  `node_key` varchar(64) NOT NULL,
  `node_name_snapshot` varchar(128) NOT NULL,
  `node_type` varchar(32) NOT NULL DEFAULT 'TASK',
  `phase_key` varchar(32) DEFAULT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `status` varchar(32) NOT NULL DEFAULT 'TODO',
  `assignee_user_id` int DEFAULT NULL,
  `started_at` datetime DEFAULT NULL,
  `completed_at` datetime DEFAULT NULL,
  `due_at` date DEFAULT NULL,
  `remark` varchar(500) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `owner_estimated_hours` decimal(10,2) DEFAULT NULL COMMENT 'Owner预估工时',
  `personal_estimated_hours` decimal(10,2) DEFAULT NULL COMMENT '个人预估工时汇总',
  `actual_hours` decimal(10,2) DEFAULT NULL COMMENT '实际工时汇总',
  `planned_start_time` datetime DEFAULT NULL COMMENT '预期开始时间',
  `planned_end_time` datetime DEFAULT NULL COMMENT '预期结束时间',
  `actual_start_time` datetime DEFAULT NULL COMMENT '实际开始时间',
  `actual_end_time` datetime DEFAULT NULL COMMENT '实际结束时间',
  `reject_reason` text COMMENT '驳回原因',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_wf_instance_node` (`instance_id`,`node_key`),
  KEY `idx_wf_instance_nodes_progress` (`instance_id`,`sort_order`,`status`),
  KEY `idx_wf_instance_nodes_assignee` (`assignee_user_id`,`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `wf_process_instances`;
CREATE TABLE `wf_process_instances` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `biz_type` varchar(32) NOT NULL DEFAULT 'DEMAND',
  `biz_id` varchar(64) NOT NULL,
  `template_id` bigint unsigned NOT NULL,
  `template_version` int NOT NULL DEFAULT '1',
  `status` varchar(32) NOT NULL DEFAULT 'IN_PROGRESS',
  `current_node_key` varchar(64) DEFAULT NULL,
  `started_at` datetime DEFAULT NULL,
  `ended_at` datetime DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_wf_instances_biz` (`biz_type`,`biz_id`),
  KEY `idx_wf_instances_status` (`status`),
  KEY `idx_wf_instances_current_node` (`current_node_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `wf_process_tasks`;
CREATE TABLE `wf_process_tasks` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `instance_id` bigint unsigned NOT NULL,
  `instance_node_id` bigint unsigned NOT NULL,
  `task_title` varchar(255) NOT NULL,
  `assignee_user_id` int NOT NULL,
  `status` varchar(32) NOT NULL DEFAULT 'TODO',
  `priority` varchar(16) NOT NULL DEFAULT 'NORMAL',
  `due_at` date DEFAULT NULL,
  `source_type` varchar(32) DEFAULT NULL,
  `source_id` bigint DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `completed_at` datetime DEFAULT NULL,
  `personal_estimated_hours` decimal(10,2) DEFAULT NULL COMMENT '个人预估工时',
  `actual_hours` decimal(10,2) DEFAULT NULL COMMENT '实际工时',
  `deadline` datetime DEFAULT NULL COMMENT '截止时间',
  PRIMARY KEY (`id`),
  KEY `idx_wf_tasks_assignee_status` (`assignee_user_id`,`status`,`due_at`),
  KEY `idx_wf_tasks_instance` (`instance_id`,`instance_node_id`,`status`),
  KEY `idx_deadline` (`deadline`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `wf_process_template_nodes`;
CREATE TABLE `wf_process_template_nodes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `template_id` bigint unsigned NOT NULL,
  `node_key` varchar(64) NOT NULL,
  `node_name` varchar(128) NOT NULL,
  `node_type` varchar(32) NOT NULL DEFAULT 'TASK',
  `phase_key` varchar(32) DEFAULT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `allow_return_to_prev` tinyint(1) NOT NULL DEFAULT '1',
  `assignee_rule` varchar(32) NOT NULL DEFAULT 'MANUAL',
  `extra_json` json DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_wf_template_node` (`template_id`,`node_key`),
  KEY `idx_wf_template_nodes_sort` (`template_id`,`sort_order`,`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `wf_process_templates`;
CREATE TABLE `wf_process_templates` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `template_key` varchar(64) NOT NULL,
  `template_name` varchar(128) NOT NULL,
  `biz_type` varchar(32) NOT NULL DEFAULT 'DEMAND',
  `version` int NOT NULL DEFAULT '1',
  `is_default` tinyint(1) NOT NULL DEFAULT '0',
  `enabled` tinyint(1) NOT NULL DEFAULT '1',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_wf_template_key_version` (`template_key`,`version`),
  KEY `idx_wf_template_biz_default` (`biz_type`,`is_default`,`enabled`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `work_demand_communications`;
CREATE TABLE `work_demand_communications` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `demand_id` varchar(64) NOT NULL COMMENT '关联需求ID',
  `record_type_code` varchar(50) NOT NULL COMMENT '记录类型字典编码',
  `content` text NOT NULL COMMENT '沟通记录内容',
  `created_by` bigint NOT NULL COMMENT '记录人',
  `updated_by` bigint DEFAULT NULL COMMENT '更新人',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_demand_id` (`demand_id`),
  KEY `idx_record_type_code` (`record_type_code`),
  KEY `idx_created_by` (`created_by`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='需求沟通记录表';

DROP TABLE IF EXISTS `work_demand_phases`;
CREATE TABLE `work_demand_phases` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `demand_id` varchar(20) NOT NULL,
  `phase_key` varchar(32) NOT NULL,
  `phase_name` varchar(64) NOT NULL,
  `owner_user_id` int DEFAULT NULL,
  `estimate_hours` decimal(6,1) NOT NULL DEFAULT '0.0',
  `status` varchar(20) NOT NULL DEFAULT 'TODO',
  `sort_order` int NOT NULL DEFAULT '0',
  `started_at` datetime DEFAULT NULL,
  `completed_at` datetime DEFAULT NULL,
  `remark` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_demand_phase` (`demand_id`,`phase_key`),
  KEY `idx_phase_owner_status` (`owner_user_id`,`status`),
  KEY `idx_phase_demand_sort` (`demand_id`,`sort_order`,`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `work_demands`;
CREATE TABLE `work_demands` (
  `id` varchar(20) NOT NULL,
  `name` varchar(200) NOT NULL,
  `owner_user_id` int NOT NULL,
  `business_group_code` varchar(64) DEFAULT NULL,
  `expected_release_date` date DEFAULT NULL,
  `expected_release_date_source` varchar(20) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'TODO',
  `priority` varchar(10) NOT NULL DEFAULT 'P2',
  `owner_estimate_hours` decimal(6,1) DEFAULT NULL,
  `description` text,
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `completed_at` datetime DEFAULT NULL,
  `management_mode` varchar(20) NOT NULL DEFAULT 'simple' COMMENT 'simple/advanced',
  `template_id` int DEFAULT NULL COMMENT '关联模板ID',
  `participant_roles_json` json DEFAULT NULL,
  `participant_role_user_map_json` json DEFAULT NULL COMMENT '需求角色绑定人员映射{ROLE_KEY:user_id}',
  `project_manager` bigint DEFAULT NULL COMMENT '项目负责人',
  `health_status` varchar(10) NOT NULL DEFAULT 'green' COMMENT '健康度 red/yellow/green',
  `group_chat_mode` varchar(20) NOT NULL DEFAULT 'none' COMMENT '拉群方式: auto/none/bind',
  `group_chat_id` varchar(128) DEFAULT NULL COMMENT '绑定飞书群 chat_id',
  `actual_start_time` datetime DEFAULT NULL COMMENT '实际开始时间',
  `actual_end_time` datetime DEFAULT NULL COMMENT '实际结束时间',
  `doc_link` varchar(500) DEFAULT NULL COMMENT 'PRD文档链接',
  `ui_design_link` varchar(500) DEFAULT NULL COMMENT 'UI设计稿地址',
  `test_case_link` varchar(500) DEFAULT NULL COMMENT '测试用例CASE地址',
  `frontend_tech_solution` text COMMENT '前端技术方案',
  `backend_tech_solution` text COMMENT '后端技术方案',
  `code_branch` varchar(255) DEFAULT NULL COMMENT '代码分支（选填）',
  `release_note` text COMMENT '备注信息（上线表）',
  `business_value_expectation` text COMMENT '需求业务价值预期',
  `requires_app_release` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否需要 APP 发版',
  `overall_estimated_hours` decimal(8,1) NOT NULL DEFAULT '0.0' COMMENT '需求整体预估用时(h)',
  `overall_actual_hours` decimal(8,1) NOT NULL DEFAULT '0.0' COMMENT '需求整体实际用时(h)',
  PRIMARY KEY (`id`),
  KEY `idx_work_demands_owner` (`owner_user_id`),
  KEY `idx_work_demands_status_priority` (`status`,`priority`),
  KEY `idx_work_demands_created_at` (`created_at`),
  KEY `idx_work_demands_business_group_code` (`business_group_code`),
  KEY `idx_work_demands_expected_release_date` (`expected_release_date`),
  KEY `idx_template_id` (`template_id`),
  KEY `idx_project_manager` (`project_manager`),
  KEY `idx_health_status` (`health_status`),
  KEY `idx_work_demands_group_chat_mode` (`group_chat_mode`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `work_item_types`;
CREATE TABLE `work_item_types` (
  `id` int NOT NULL AUTO_INCREMENT,
  `type_key` varchar(64) NOT NULL,
  `name` varchar(64) NOT NULL,
  `require_demand` tinyint(1) NOT NULL DEFAULT '0',
  `enabled` tinyint(1) NOT NULL DEFAULT '1',
  `sort_order` int NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_work_item_types_key` (`type_key`),
  KEY `idx_work_item_types_enabled_sort` (`enabled`,`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `work_log_daily_entries`;
CREATE TABLE `work_log_daily_entries` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `log_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `entry_date` date NOT NULL,
  `actual_hours` decimal(6,1) NOT NULL DEFAULT '0.0',
  `description` varchar(2000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_work_log_daily_entry_user_date` (`user_id`,`entry_date`),
  KEY `idx_work_log_daily_entry_log_date` (`log_id`,`entry_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `work_log_daily_plans`;
CREATE TABLE `work_log_daily_plans` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `log_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `plan_date` date NOT NULL,
  `planned_hours` decimal(6,1) NOT NULL DEFAULT '0.0',
  `source` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SYSTEM_SPLIT',
  `note` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_work_log_daily_plan_log_date` (`log_id`,`plan_date`),
  KEY `idx_work_log_daily_plan_user_date` (`user_id`,`plan_date`),
  KEY `idx_work_log_daily_plan_date` (`plan_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `work_logs`;
CREATE TABLE `work_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `log_date` date NOT NULL,
  `item_type_id` int NOT NULL,
  `description` text NOT NULL,
  `personal_estimate_hours` decimal(5,1) NOT NULL DEFAULT '0.0',
  `self_task_difficulty_code` varchar(32) DEFAULT NULL COMMENT '个人预估任务难度字典编码，仅个人填报维护使用',
  `actual_hours` decimal(5,1) NOT NULL,
  `owner_estimate_hours` decimal(5,1) DEFAULT NULL,
  `owner_estimate_required` tinyint(1) DEFAULT NULL COMMENT '是否需要 Owner 评估快照：1需要，0不需要，NULL按历史口径回退',
  `task_difficulty_code` varchar(32) DEFAULT NULL COMMENT '任务难度字典编码，仅 Owner 内部评估使用',
  `owner_estimated_by` int DEFAULT NULL,
  `owner_estimated_at` datetime DEFAULT NULL,
  `remaining_hours` decimal(5,1) NOT NULL DEFAULT '0.0',
  `log_status` varchar(20) NOT NULL DEFAULT 'IN_PROGRESS',
  `task_source` varchar(20) NOT NULL DEFAULT 'SELF' COMMENT '任务来源: SELF/OWNER_ASSIGN/WORKFLOW_AUTO',
  `demand_id` varchar(20) DEFAULT NULL,
  `phase_key` varchar(32) DEFAULT NULL,
  `assigned_by_user_id` int DEFAULT NULL COMMENT '指派人用户ID',
  `expected_start_date` date DEFAULT NULL,
  `expected_completion_date` date DEFAULT NULL,
  `log_completed_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `relate_task_id` bigint DEFAULT NULL COMMENT '关联任务ID',
  PRIMARY KEY (`id`),
  KEY `idx_work_logs_user_date` (`user_id`,`log_date`),
  KEY `idx_work_logs_demand` (`demand_id`),
  KEY `idx_work_logs_log_date` (`log_date`),
  KEY `idx_work_logs_item_type` (`item_type_id`),
  KEY `idx_work_logs_demand_phase_date` (`demand_id`,`phase_key`,`log_date`),
  KEY `idx_work_logs_owner_estimated_by` (`owner_estimated_by`),
  KEY `idx_work_logs_assigned_by_user_id` (`assigned_by_user_id`),
  KEY `idx_relate_task_id` (`relate_task_id`),
  KEY `idx_task_difficulty_code` (`task_difficulty_code`),
  KEY `idx_self_task_difficulty_code` (`self_task_difficulty_code`),
  KEY `idx_owner_estimate_required` (`owner_estimate_required`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `work_overtime_records`;
CREATE TABLE `work_overtime_records` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `overtime_date` date NOT NULL,
  `duration_hours` decimal(6,1) NOT NULL DEFAULT '0.0',
  `reason` varchar(2000) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING_CONFIRM',
  `confirmed_by` bigint unsigned DEFAULT NULL,
  `confirmed_at` datetime DEFAULT NULL,
  `created_by` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_work_overtime_records_user_date` (`user_id`,`overtime_date`),
  KEY `idx_work_overtime_records_status_date` (`status`,`overtime_date`),
  KEY `idx_work_overtime_records_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP PROCEDURE IF EXISTS `sp_add_column_if_missing`;
DELIMITER $$
CREATE PROCEDURE `sp_add_column_if_missing`(
  IN p_table VARCHAR(128),
  IN p_column VARCHAR(128),
  IN p_definition TEXT
)
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.TABLES
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = p_table
  ) THEN
    IF NOT EXISTS (
      SELECT 1
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = p_table
        AND COLUMN_NAME = p_column
    ) THEN
      SET @sql = CONCAT(
        'ALTER TABLE `', p_table, '` ADD COLUMN `', p_column, '` ',
        p_definition
      );
      PREPARE stmt FROM @sql;
      EXECUTE stmt;
      DEALLOCATE PREPARE stmt;
    END IF;
  END IF;
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS `sp_add_index_if_missing`;
DELIMITER $$
CREATE PROCEDURE `sp_add_index_if_missing`(
  IN p_table VARCHAR(128),
  IN p_index VARCHAR(128),
  IN p_columns_expr TEXT
)
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.TABLES
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = p_table
  ) THEN
    IF NOT EXISTS (
      SELECT 1
      FROM information_schema.STATISTICS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = p_table
        AND INDEX_NAME = p_index
    ) THEN
      SET @sql = CONCAT(
        'ALTER TABLE `', p_table, '` ADD INDEX `', p_index, '` (',
        p_columns_expr, ')'
      );
      PREPARE stmt FROM @sql;
      EXECUTE stmt;
      DEALLOCATE PREPARE stmt;
    END IF;
  END IF;
END$$
DELIMITER ;


SET FOREIGN_KEY_CHECKS = @OLD_FOREIGN_KEY_CHECKS;
