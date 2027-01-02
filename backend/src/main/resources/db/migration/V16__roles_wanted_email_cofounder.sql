-- The internships wanted (AI agents, full-stack, AI product management) and the email to write to.

update profile
set headline = '{"en": "ISEP engineering student · AI agents, full-stack & AI product", "fr": "Élève-ingénieur ISEP · Agents IA, full-stack & produit IA", "zh": "ISEP 工程师在读 · AI Agent、全栈与 AI 产品"}'::jsonb,
    open_to = '{"en": "End-of-studies internship of at least 6 months in AI agents, full-stack development or AI product management, starting in February 2027 and ending by the end of August 2027.", "fr": "Stage de fin d''études de 6 mois minimum en agents IA, développement full-stack ou product management IA, début en février 2027, fin au plus tard fin août 2027.", "zh": "寻找至少 6 个月的毕业实习，方向为 AI Agent、全栈开发或 AI 产品经理，2027 年 2 月开始，最晚 2027 年 8 月底结束。"}'::jsonb,
    about = '{"en": "I build products end to end, from firmware to web application: BLE firmware on Zephyr, an on-device machine learning model, production test tools, and a full-stack SaaS application (Vue 3, Spring Boot, PostgreSQL) running in production for a client. I work daily with AI coding agents (Codex, Claude Code), kept in check by specifications, tests and CI. I am looking for an internship in AI agents, full-stack development or AI product management.", "fr": "Je construis des produits de bout en bout, du firmware à l''application web : firmware BLE sous Zephyr, modèle d''IA embarqué, outils de test de production, et une application SaaS full-stack (Vue 3, Spring Boot, PostgreSQL) en production chez un client. Je développe au quotidien avec des agents de code IA (Codex, Claude Code), encadrés par des spécifications, des tests et une CI. Je cherche un stage en agents IA, en développement full-stack ou en product management IA.", "zh": "我从固件做到 Web 应用，端到端交付产品：Zephyr 上的 BLE 固件、跑在设备上的机器学习模型、产线测试工具，还有一个已在客户生产环境运行的全栈 SaaS 应用（Vue 3、Spring Boot、PostgreSQL）。我每天和 AI 编程 Agent（Codex、Claude Code）一起开发，用规格书、测试和 CI 把关。我在找 AI Agent、全栈开发或 AI 产品经理方向的实习。"}'::jsonb,
    email = 'mouzhengli2002@gmail.com'
where id = 1;

-- At GOGODGO: co-founder, in charge of the hardware and of the parts that talk to the software.

update experience
set role = '{"en": "Co-founder and hardware lead", "fr": "Cofondateur, responsable hardware", "zh": "联合创始人，负责硬件"}'::jsonb
where id = 'gogodgo';

update project
set role = '{"en": "Co-founder and hardware lead: board, firmware, edge AI, production tooling and the interface with the software.", "fr": "Cofondateur, responsable hardware : carte, firmware, IA embarquée, outils de production et liaison avec le logiciel.", "zh": "联合创始人，负责硬件：电路板、固件、端侧 AI、产线工具，以及和软件对接的部分。"}'::jsonb
where slug = 'gogodgo';
