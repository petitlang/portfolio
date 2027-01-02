-- GOGODGO's page links the product's public website. It stays a case study: there is no demo to try.
-- A link already set in /admin is kept.

update project
set demo_url = 'https://www.gogodgo.fr'
where slug = 'gogodgo' and demo_url is null;

-- The second photo of the Shenzhen visits says what the machine does: LED wire bonding, a step of packaging.
-- Each phrase is replaced in place, so edits made in /admin are kept.

update project_entry
set images = (replace(replace(replace(replace(replace(replace(images::text,
        'La machine de près : un microscope à gauche et une lumière rouge au point de travail.',
        'La machine de câblage de près : un microscope à gauche, et une lumière rouge là où elle pose les fils sur les supports des LED.'),
        'Close-up of the machine: a microscope on the left and a red light at the working point.',
        'Close-up of the wire bonder: a microscope on the left, and a red light where it bonds the wires on the LED lead frames.'),
        '机器近景：左边是显微镜，加工的位置亮着一点红光。',
        '焊线机近景：左边是显微镜，一点红光照着 LED 支架上正在焊线的位置。'),
        'Une machine de câblage par fil (wire bonding) en marche.',
        'Câblage des LED (wire bonding), une étape de l''encapsulation : la machine relie chaque puce LED à son support par des fils métalliques très fins.'),
        'A wire bonder at work.',
        'LED wire bonding, one step of LED packaging: the machine connects each LED chip to its lead frame with very fine metal wires.'),
        '正在工作的焊线机。',
        'LED 封装中的焊线工序：机器用极细的金属线，把 LED 芯片和支架的电极连起来。'))::jsonb
where project_slug = 'gogodgo' and entry_id = 'shenzhen-suppliers';

-- AgendaX's test server is no longer a public demo (visitors get a prototype since V15), so the ops panel stops inviting them to try it.

update ops_node
set description = (replace(replace(replace(description::text,
        'Instance de test d''AgendaX, le SaaS de planning, ouverte à l''essai.',
        'Instance de test d''AgendaX, le SaaS de planning.'),
        'Test instance of AgendaX, the scheduling SaaS, open for you to try.',
        'Test instance of AgendaX, the scheduling SaaS.'),
        'AgendaX 排班 SaaS 的测试实例，可以直接试用。',
        'AgendaX 排班 SaaS 的测试实例。'))::jsonb
where key = 'agendax';
