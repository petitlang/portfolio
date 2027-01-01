Feature: A demo open to everyone asks the visitor for nothing
  As a recruiter
  I want to open a demo straight from the site
  So that I only ask for access when a demo really needs it

  # Every demo on the site is public. What a demo behind a sign-in shows instead
  # (a lock and a note to email) is checked in tests/unit/demo-access.test.tsx.

  Scenario Outline: The home page opens the demos with no lock
    When I open "<path>"
    Then the demo "<demo>" opens "<url>" with no lock
    And nothing under it asks to email for access

    Examples:
      | path | demo                                   | url                                               |
      | /fr/ | CampusMart · boutique vulnérable (CTF) | https://ctf2.petitlang.fyi                        |
      | /en/ | CampusMart · vulnerable shop (CTF)     | https://ctf2.petitlang.fyi                        |
      | /zh/ | CampusMart · 漏洞商城靶场              | https://ctf2.petitlang.fyi                        |
      | /en/ | AgendaX · restaurant scheduling        | https://claude.ai/artifact/E7v6u2KJuvsVLVQbhp2g3k |

  Scenario Outline: A project page opens its demo with no lock
    When I open "<path>"
    Then the "<button>" button opens "<url>" with no lock
    And nothing under it asks to email for access

    Examples:
      | path                     | button         | url                                               |
      | /fr/projects/campusmart/ | Ouvrir la démo | https://ctf2.petitlang.fyi                        |
      | /en/projects/campusmart/ | Open the demo  | https://ctf2.petitlang.fyi                        |
      | /zh/projects/campusmart/ | 打开演示       | https://ctf2.petitlang.fyi                        |
      | /en/projects/agendax/    | Open the demo  | https://claude.ai/artifact/E7v6u2KJuvsVLVQbhp2g3k |

  # AgendaX in production belongs to its client: visitors try a prototype instead.
  Scenario Outline: AgendaX's demo is a prototype in its own tab, and the page says so
    Given I open "<path>"
    When I click the "<button>" button
    Then "https://claude.ai/artifact/E7v6u2KJuvsVLVQbhp2g3k" opens in a new tab
    And the page is still "<path>"
    And the "<section>" section says "<note>"

    Examples:
      | path                  | button         | section  | note |
      | /fr/projects/agendax/ | Ouvrir la démo | Contexte | La démo est un prototype cliquable avec des données fictives ; l'application en production est réservée au client. |
      | /en/projects/agendax/ | Open the demo  | Context  | The demo is a clickable prototype with fictional data; the production app is reserved for the client. |
      | /zh/projects/agendax/ | 打开演示       | 背景     | Demo 是可点击的原型，数据均为虚构；正式系统只供客户使用。 |

  Scenario: The home page keeps its place while a demo opens beside it
    Given I open "/fr/"
    When I open the demo "AgendaX · planning pour la restauration" from its card
    Then "https://claude.ai/artifact/E7v6u2KJuvsVLVQbhp2g3k" opens in a new tab
    And the page is still "/fr/"

  Scenario Outline: The ops panel opens the demos with no lock
    When I open "<path>"
    And I click the service "<service>"
    Then the "<link>" link in the details panel has no lock

    Examples:
      | path     | service      | link               |
      | /fr/ops/ | CampusMart   | Ouvrir CampusMart  |
      | /en/ops/ | CampusMart   | Open CampusMart    |
      | /zh/ops/ | CampusMart   | 打开 CampusMart    |
      | /en/ops/ | agendax-test | Open agendax-test  |
