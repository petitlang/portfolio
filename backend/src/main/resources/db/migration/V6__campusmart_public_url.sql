-- CampusMart is online at ctf2.petitlang.fyi: the ops panel and the project link to it.

update ops_node set public_url = 'https://ctf2.petitlang.fyi' where key = 'campusmart';
update project set demo_url = 'https://ctf2.petitlang.fyi' where slug = 'campusmart';
