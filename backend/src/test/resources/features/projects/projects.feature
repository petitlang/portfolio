@projects
Feature: Projects are listed and detailed in the visitor's language

  Scenario: Projects come in their set order
    When I GET "/api/v1/projects?lang=en"
    Then the JSON at "$" has 10 items
    And the JSON at "$[0].slug" is "gogodgo"
    And the JSON at "$[9].slug" is "handwriting-recognition"

  Scenario Outline: Projects can be filtered by category
    When I GET "/api/v1/projects?lang=en&category=<category>"
    Then the JSON at "$[*].slug" lists "<slugs>"

    Examples:
      | category | slugs                                                   |
      | security | campusmart, merkle-audit-log                            |
      | java     | agendax, petitlang-fyi, zookeeper-lab, merkle-audit-log |

  Scenario: A project page carries its details
    When I GET "/api/v1/projects/agendax?lang=en"
    Then the JSON at "$.title" is "AgendaX · restaurant scheduling"
    And the JSON at "$.period" is "May 2026 – present"
    And the JSON at "$.demoUrl" is "https://claude.ai/artifact/E7v6u2KJuvsVLVQbhp2g3k"
    And the JSON at "$.metrics" has 2 items

  Scenario Outline: AgendaX's page says its demo is a prototype with fictional data
    When I GET "/api/v1/projects/agendax?lang=<lang>"
    Then the JSON at "$.context" is "<context>"

    Examples:
      | lang | context |
      | fr   | Application web et mobile pour des restaurants : plannings, pointage et heures travaillées selon le droit du travail français. La démo est un prototype cliquable avec des données fictives ; la vraie application est réservée au client. |
      | en   | Web and mobile app for restaurants: schedules, time tracking and worked hours under French labour rules. The demo is a clickable prototype with fictional data; the real app is reserved for the client. |
      | zh   | 面向餐厅的 Web 和移动应用：按法国劳动法处理排班、考勤和工时。Demo 是可点击的原型，数据均为虚构；正式系统只供客户使用。 |

  Scenario: Every demo is open to everyone, CampusMart included
    When I GET "/api/v1/projects/campusmart?lang=en"
    Then the JSON at "$.demoAccess" is "public"
    When I GET "/api/v1/projects?lang=en"
    Then every JSON value at "$[*].demoAccess" is "public"

  Scenario: AgendaX shows its screens, described in the visitor's language
    When I GET "/api/v1/projects/agendax?lang=fr"
    Then the JSON at "$.screenshots[*].src" lists "/projects/agendax/planning-generer.webp, /projects/agendax/planning-brouillon.webp, /projects/agendax/mes-services.webp, /projects/agendax/rapport-heures.webp"
    And the JSON at "$.screenshots[0].alt" is "Génération du planning de la semaine"
    When I GET "/api/v1/projects/agendax?lang=en"
    Then the JSON at "$.screenshots[0].alt" is "Generating the week's schedule"

  Scenario: A project without screenshots has an empty list
    When I GET "/api/v1/projects/campusmart?lang=en"
    Then the JSON at "$.screenshots" has 0 items

  Scenario: The confidential project links its official website, but no repository
    When I GET "/api/v1/projects/gogodgo?lang=fr"
    Then the JSON at "$.confidential" is "true"
    And the JSON at "$.repoUrl" is null
    And the JSON at "$.demoUrl" is "https://www.gogodgo.fr"

  Scenario Outline: An unknown project is a clean 404
    When I GET "/api/v1/projects/<slug>?lang=en"
    Then the response is a problem with status 404 and title "Not Found"

    Examples:
      | slug     |
      | nope     |
      | AgendaX  |
      | agenda_x |

  Scenario Outline: An unknown category is refused clearly
    When I GET "/api/v1/projects?category=<category>"
    Then the response is a problem with status 400 and title "Bad Request"
    And the JSON at "$.detail" is "category must be one of web, java, python, ai, embedded, security, distributed, data, devops, testing"

    Examples:
      | category |
      | cooking  |
      | WEB      |
