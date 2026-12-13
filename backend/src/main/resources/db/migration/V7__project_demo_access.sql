-- Some demos sit behind Cloudflare Access (CampusMart, a deliberately vulnerable shop):
-- the site marks their links "access on request" instead of sending visitors to a login page.

alter table project
    add column demo_access text not null default 'public'
        constraint project_demo_access_check check (demo_access in ('public', 'on-request'));

update project set demo_access = 'on-request' where slug = 'campusmart';
