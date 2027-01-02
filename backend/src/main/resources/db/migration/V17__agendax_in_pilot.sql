-- AgendaX is in pilot with its client, as on the CV: the site no longer says "in production".
-- Each phrase is replaced in place, so edits made in /admin are kept.

update profile
set about = replace(replace(replace(about::text,
        'en production chez un client', 'en phase pilote chez un client'),
        'running in production for a client', 'in pilot with a client'),
        '已在客户生产环境运行', '正在客户处试运行')::jsonb
where id = 1;

update experience
set bullets = replace(replace(replace(bullets::text,
        'en production chez un client', 'en phase pilote chez un client'),
        'app in production for a multi-site client', 'app in pilot with a multi-site client'),
        '已在一家多门店客户处上线', '正在一家多门店客户处试运行')::jsonb
where id = 'agendax';

update project
set tagline = replace(replace(replace(tagline::text,
        'en production chez un client', 'en phase pilote chez un client'),
        'time tracking in production for a multi-site client', 'time tracking in pilot with a multi-site client'),
        '已在多门店客户处上线', '正在多门店客户处试运行')::jsonb,
    context = replace(replace(context::text,
        'l''application en production est réservée au client', 'la vraie application est réservée au client'),
        'the production app is reserved for the client', 'the real app is reserved for the client')::jsonb
where slug = 'agendax';

-- The role as the CV gives it: back end first, then both ends from client feedback.

update experience
set role = '{"en": "Back-end, then full-stack developer", "fr": "Développeur back-end puis full-stack", "zh": "先做后端，之后做全栈开发"}'::jsonb
where id = 'agendax';

update project
set role = '{"en": "Back-end developer at first, then full-stack, working from client feedback.", "fr": "Développeur back-end au départ, puis full-stack à partir des retours du client.", "zh": "先做后端，之后按客户反馈前后端都改。"}'::jsonb
where slug = 'agendax';
