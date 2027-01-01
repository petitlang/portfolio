-- CampusMart no longer sits behind a sign-in: its links open for everyone.

update project set demo_access = 'public' where slug = 'campusmart';
