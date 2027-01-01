-- AgendaX's public demo is a clickable prototype with fictional data: production belongs to the client.
-- The ops panel keeps watching, and linking to, agendax-test (ops_node is unchanged).
-- The sentence is added to the text in place, so edits made in /admin are kept.

update project
set demo_url = 'https://claude.ai/artifact/E7v6u2KJuvsVLVQbhp2g3k',
    context = context || jsonb_build_object(
        'fr', (context ->> 'fr') || ' La démo est un prototype cliquable avec des données fictives ; l''application en production est réservée au client.',
        'en', (context ->> 'en') || ' The demo is a clickable prototype with fictional data; the production app is reserved for the client.',
        'zh', (context ->> 'zh') || 'Demo 是可点击的原型，数据均为虚构；正式系统只供客户使用。')
where slug = 'agendax';
