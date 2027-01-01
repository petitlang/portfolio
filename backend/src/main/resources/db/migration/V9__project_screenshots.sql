-- Screens of the application shown on a project page, in order:
-- [{"src": "/in-site/path.webp", "alt": {"fr", "en", "zh"}}]. The files are in frontend/public.

alter table project
    add column screenshots jsonb not null default '[]';

update project
set screenshots = '[
  {
    "src": "/projects/agendax/planning-generer.webp",
    "alt": {
      "fr": "Génération du planning de la semaine",
      "en": "Generating the week''s schedule",
      "zh": "生成一周的排班"
    }
  },
  {
    "src": "/projects/agendax/planning-brouillon.webp",
    "alt": {
      "fr": "Planning brouillon avec les places manquantes",
      "en": "Draft schedule with its unfilled shifts",
      "zh": "排班草稿，标出还缺的人手"
    }
  },
  {
    "src": "/projects/agendax/mes-services.webp",
    "alt": {
      "fr": "Services d''un salarié",
      "en": "An employee''s shifts",
      "zh": "员工自己的班次"
    }
  },
  {
    "src": "/projects/agendax/rapport-heures.webp",
    "alt": {
      "fr": "Rapport d''heures du mois",
      "en": "Monthly hours report",
      "zh": "当月工时报表"
    }
  }
]'
where slug = 'agendax';
