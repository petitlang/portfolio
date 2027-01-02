-- GOGODGO's page links the product's public website. It stays a case study: there is no demo to try.
-- A link already set in /admin is kept.

update project
set demo_url = 'https://www.gogodgo.fr'
where slug = 'gogodgo' and demo_url is null;
