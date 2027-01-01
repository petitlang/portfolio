-- GOGODGO is built with a partner brand, and its specification is agreed with them.
-- The distance error starts from 20%: both figures come from the same leave-one-dog-out test.

update project
set context  = '{"en":"Start-up project with a partner brand. Code and schematics are confidential, so this page covers the architecture and the results.","fr":"Projet de start-up mené avec une marque partenaire. Le code et les schémas sont confidentiels : cette page présente l''architecture et les résultats.","zh":"和合作品牌一起做的创业项目。代码和原理图保密，这里只介绍架构和成果。"}'::jsonb,
    sections = jsonb_set(sections, '{2,paragraphs,0}', '{"en":"Several PCB iterations (KiCad, LCEDA), production test firmware and test station (Python, pytest, behave), supplier visits in Shenzhen in July 2026. A 15-volume technical specification, agreed with the partner brand.","fr":"Plusieurs itérations de PCB (KiCad, LCEDA), firmware de test et poste de test de production (Python, pytest, behave), visites de fournisseurs à Shenzhen en juillet 2026. Spécification technique en 15 volumes, décidée avec la marque partenaire.","zh":"PCB 多轮迭代（KiCad、LCEDA），产测固件和测试工位（Python、pytest、behave），2026 年 7 月走访深圳供应商。编写了 15 册技术规格书，内容和合作品牌一起商定。"}'::jsonb, false)
where slug = 'gogodgo';

update project_metric
set label = '{"en":"Distance error (leave-one-dog-out validation)","fr":"Erreur de distance (validation leave-one-dog-out)","zh":"距离误差（留一狗验证）"}'::jsonb,
    value = '{"en":"20% → 9.5%","fr":"20 % → 9,5 %","zh":"20% → 9.5%"}'::jsonb
where project_slug = 'gogodgo' and sort_order = 1;

update project_metric
set label = '{"en":"Technical specification","fr":"Spécification technique","zh":"技术规格书"}'::jsonb
where project_slug = 'gogodgo' and sort_order = 4;

update experience
set bullets = jsonb_set(
    jsonb_set(bullets, '{1}', '{"en":"Edge AI: collected IMU + GNSS field data from 15 dogs; trained a 961-parameter network in PyTorch and ported it to C (~5 KB of flash); cut distance error from 20% to 9.5% (leave-one-dog-out validation).","fr":"IA embarquée : données terrain IMU + GNSS sur 15 chiens ; réseau de 961 paramètres (PyTorch → C, ~5 Ko) ; erreur de distance réduite de 20 % à 9,5 % (validation leave-one-dog-out).","zh":"端侧 AI：采集 15 只狗的 IMU + GNSS 实测数据；用 PyTorch 训练 961 个参数的小网络并移植成 C（约 5 KB Flash）；距离误差从 20% 降到 9.5%（留一狗验证）。"}'::jsonb, false),
    '{2}', '{"en":"ESP32-S3 prototype (ESP-IDF, FreeRTOS, LVGL, dual-partition OTA), then migration to nRF54L15; wrote the 15-volume technical specification, agreed with the partner brand.","fr":"Prototype ESP32-S3 (ESP-IDF, FreeRTOS, LVGL, OTA à double partition), puis migration vers nRF54L15 ; rédaction d''une spécification technique en 15 volumes, décidée avec la marque partenaire.","zh":"ESP32-S3 原型（ESP-IDF、FreeRTOS、LVGL、双分区 OTA），之后迁移到 nRF54L15；编写 15 册技术规格书，和合作品牌一起商定。"}'::jsonb, false)
where id = 'gogodgo';
