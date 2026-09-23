-- Run after installation in the target database.
SELECT 'base_tables' AS check_name, 85 AS expected, COUNT(*) AS actual
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE';

SELECT 'config_dict_types' AS check_name, 26 AS expected_minimum, COUNT(*) AS actual FROM `config_dict_types`;
SELECT 'config_dict_items' AS check_name, 197 AS expected_minimum, COUNT(*) AS actual FROM `config_dict_items`;
SELECT 'roles' AS check_name, 7 AS expected_minimum, COUNT(*) AS actual FROM `roles`;
SELECT 'permissions' AS check_name, 58 AS expected_minimum, COUNT(*) AS actual FROM `permissions`;
SELECT 'role_permissions' AS check_name, 169 AS expected_minimum, COUNT(*) AS actual FROM `role_permissions`;
SELECT 'work_item_types' AS check_name, 5 AS expected_minimum, COUNT(*) AS actual FROM `work_item_types`;
SELECT 'bug_workflow_transitions' AS check_name, 11 AS expected_minimum, COUNT(*) AS actual FROM `bug_workflow_transitions`;
SELECT 'efficiency_factor_settings' AS check_name, 12 AS expected_minimum, COUNT(*) AS actual FROM `efficiency_factor_settings`;
SELECT 'notification_config' AS check_name, 10 AS expected_minimum, COUNT(*) AS actual FROM `notification_config`;

SELECT 'project_templates (optional)' AS check_name, 5 AS expected_if_imported, COUNT(*) AS actual FROM `project_templates`;
SELECT 'wf_process_templates (optional)' AS check_name, 25 AS expected_if_imported, COUNT(*) AS actual FROM `wf_process_templates`;
SELECT 'wf_process_template_nodes (optional)' AS check_name, 862 AS expected_if_imported, COUNT(*) AS actual FROM `wf_process_template_nodes`;

SELECT 'super_admin_role' AS check_name, COUNT(*) AS actual FROM roles WHERE UPPER(role_key) = 'SUPER_ADMIN';
SELECT 'administrators' AS check_name, COUNT(*) AS actual FROM users u JOIN user_roles ur ON ur.user_id = u.id JOIN roles r ON r.id = ur.role_id WHERE UPPER(r.role_key) = 'SUPER_ADMIN';
