Feature: A demo behind a sign-in says so before the visitor clicks
  As a recruiter
  I want to see which demos need an account
  So that I ask for access instead of landing on a login page

  Scenario Outline: CampusMart's demo card asks visitors to request access
    When I open "<path>"
    Then the demo "<demo>" opens "https://ctf2.petitlang.fyi" with a lock marked "<marker>"
    And under it, "<note>" links to "mailto:mouzheng.li@petitlang.fyi"

    Examples:
      | path | demo                                   | marker            | note                                               |
      | /fr/ | CampusMart · boutique vulnérable (CTF) | Accès sur demande | Démo protégée : écrivez-moi pour obtenir un accès. |
      | /en/ | CampusMart · vulnerable shop (CTF)     | Access on request | Protected demo: email me for access.               |
      | /zh/ | CampusMart · 漏洞商城靶场              | 需申请访问        | 受保护的演示：发邮件给我获取访问权限。                |

  Scenario: AgendaX is open to everyone
    When I open "/en/"
    Then the demo "AgendaX · restaurant scheduling" opens "https://agendax-test.petitlang.fyi" with no lock
    And nothing under it asks to email for access

  Scenario: The CampusMart project page marks its demo button too
    When I open "/en/projects/campusmart/"
    Then the "Open the demo" button opens "https://ctf2.petitlang.fyi" with a lock marked "Access on request"
    And under it, "Protected demo: email me for access." links to "mailto:mouzheng.li@petitlang.fyi"

  Scenario: The AgendaX project page needs no access request
    When I open "/en/projects/agendax/"
    Then the "Open the demo" button opens "https://agendax-test.petitlang.fyi" with no lock
    And nothing under it asks to email for access

  Scenario: The ops panel marks the CampusMart link too
    When I open "/en/ops/"
    And I click the service "CampusMart"
    Then the "Open CampusMart" link in the details panel has a lock marked "Access on request"
    When I click the service "agendax-test"
    Then the "Open agendax-test" link in the details panel has no lock
