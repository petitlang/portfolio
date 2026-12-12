Feature: The home page presents Mouzheng like a professional profile
  As a recruiter
  I want the essentials and the live demos on one page
  So that I can decide quickly whether to get in touch

  Scenario: The visitor can get in touch from the profile
    When I open "/en/"
    Then the "Email me" link points to "mailto:mouzheng.li@petitlang.fyi"
    And the "LinkedIn" link points to "https://www.linkedin.com/in/mouzheng-li"
    And the "GitHub" link points to "https://github.com/petitlang"
    And the "View CV" link points to "/en/cv/"

  Scenario: The live demos board lists what runs on the home server
    When I open "/en/"
    Then the "Running right now" board shows 3 demos
    And these demos show:
      | demo                               | status         | open link                          |
      | AgendaX · restaurant scheduling    | Status unknown | https://agendax-test.petitlang.fyi |
      | petitlang.fyi · this website       | Status unknown | /en/ops/                           |
      | CampusMart · vulnerable shop (CTF) | Status unknown | none                               |

  Scenario: Each live demo says at a glance what kind of project it is
    When I open "/en/"
    Then the live demos carry these categories:
      | demo                               | categories         |
      | AgendaX · restaurant scheduling    | Web, Java, AI      |
      | petitlang.fyi · this website       | Web, Java, DevOps  |
      | CampusMart · vulnerable shop (CTF) | Cybersecurity, Web |
