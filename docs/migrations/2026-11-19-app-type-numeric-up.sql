SET NAMES utf8mb4;
START TRANSACTION;

CREATE TEMPORARY TABLE app_type_mapping (
 old_code VARCHAR(64) NOT NULL PRIMARY KEY,
 new_code VARCHAR(64) NOT NULL,
 app_value VARCHAR(255) NOT NULL
);
INSERT INTO app_type_mapping (old_code, new_code, app_value)
SELECT item_code,
 CASE UPPER(item_code) WHEN 'A1' THEN '1' WHEN 'CHATBOT' THEN '2' WHEN 'SEO' THEN '3'
 ELSE CAST(1000 + id AS CHAR) END,
 COALESCE(NULLIF(JSON_UNQUOTE(JSON_EXTRACT(extra_json, '$.appTypeValue')), ''), item_code)
FROM config_dict_items WHERE type_key = 'package_category' AND item_code NOT REGEXP '^[1-9][0-9]*$';

UPDATE matrix_packages p JOIN app_type_mapping m ON m.old_code = p.app_type SET p.app_type = m.new_code;
UPDATE config_dict_items d JOIN app_type_mapping m ON m.old_code = d.item_code
SET d.item_code = m.new_code,
 d.extra_json = JSON_SET(COALESCE(d.extra_json, JSON_OBJECT()), '$.appTypeValue', m.app_value)
WHERE d.type_key = 'package_category';

COMMIT;
DROP TEMPORARY TABLE app_type_mapping;
ALTER TABLE matrix_packages ALTER COLUMN app_type SET DEFAULT '1';

SELECT item_code, item_name, extra_json FROM config_dict_items WHERE type_key = 'package_category' ORDER BY sort_order, id;
SELECT app_type, COUNT(*) AS total FROM matrix_packages GROUP BY app_type;
