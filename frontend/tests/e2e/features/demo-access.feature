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
      | path | demo                                   | url                                |
      | /fr/ | CampusMart · boutique vulnérable (CTF) | https://ctf2.petitlang.fyi         |
      | /en/ | CampusMart · vulnerable shop (CTF)     | https://ctf2.petitlang.fyi         |
      | /zh/ | CampusMart · 漏洞商城靶场              | https://ctf2.petitlang.fyi         |
      | /en/ | AgendaX · restaurant scheduling        | https://agendax-test.petitlang.fyi |

  Scenario Outline: A project page opens its demo with no lock
    When I open "<path>"
    Then the "<button>" button opens "<url>" with no lock
    And nothing under it asks to email for access

    Examples:
      | path                     | button          | url                                |
      | /fr/projects/campusmart/ | Ouvrir la démo  | https://ctf2.petitlang.fyi         |
      | /en/projects/campusmart/ | Open the demo   | https://ctf2.petitlang.fyi         |
      | /zh/projects/campusmart/ | 打开演示        | https://ctf2.petitlang.fyi         |
      | /en/projects/agendax/    | Open the demo   | https://agendax-test.petitlang.fyi |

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
