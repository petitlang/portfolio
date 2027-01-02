Feature: The ops panel shows how the services fit together
  As a recruiter interested in infrastructure work
  I want to see what runs where and whether it is up
  So that I can judge the operations side of the site

  Scenario: The diagram shows every service with its status
    When I open "/en/ops/"
    Then the main heading is "Ops panel"
    And the diagram shows these services:
      | service       |
      | Visitor       |
      | Cloudflare    |
      | cloudflared   |
      | Spring Boot   |
      | PostgreSQL    |
      | Prometheus    |
      | node_exporter |
      | cAdvisor      |
      | CampusMart    |
      | agendax-test  |
    And every service shows the status "Status unknown"

  Scenario: Live statuses replace the unknown lights
    Given the API reports these statuses:
      | node    | status   |
      | api     | up       |
      | agendax | degraded |
    When I open "/en/ops/"
    Then the service "Spring Boot" shows the status "Up"
    And the service "agendax-test" shows the status "Degraded"
    And the service "PostgreSQL" shows the status "Status unknown"

  Scenario: The panel says when the home server is offline
    When I open "/en/ops/"
    Then the page shows the notice "n100 offline: live status is unavailable."
    And every service shows the status "Status unknown"

  Scenario: The legend explains every status light
    When I open "/en/ops/"
    Then the legend lists these statuses:
      | status           |
      | Up               |
      | Degraded         |
      | Down             |
      | Status unknown   |
      | Not deployed yet |

  Scenario: The French ops panel is translated
    When I open "/fr/ops/"
    Then the main heading is "Supervision"
    And every service shows the status "État inconnu"

  Scenario: Chinese service descriptions are not cut off
    When I open "/zh/ops/"
    Then no service description is cut off

  Scenario: Clicking a service shows what it does and what it talks to
    When I open "/en/ops/"
    And I click the service "Spring Boot"
    Then the details panel shows "Spring Boot", a "Backend" service
    And the details panel lists these connections:
      | direction | service     | over   |
      | from      | cloudflared | API    |
      | to        | PostgreSQL  | SQL    |
      | to        | Prometheus  | PromQL |
    And only these services stay highlighted:
      | service     |
      | cloudflared |
      | Spring Boot |
      | PostgreSQL  |
      | Prometheus  |

  Scenario: A connection in the details panel leads to the other service
    When I open "/en/ops/"
    And I click the service "Spring Boot"
    And I follow the connection to "PostgreSQL"
    Then the details panel shows "PostgreSQL", a "Database" service

  Scenario: A service open to the public can be visited from its details
    When I open "/en/ops/"
    And I click the service "CampusMart"
    Then the "Open CampusMart" link in the details panel points to "https://ctf2.petitlang.fyi"

  # AgendaX's demo is a prototype hosted elsewhere: its test server stays
  # monitored, but it is no longer a place to send visitors to.
  Scenario: A service whose project shows its demo elsewhere is watched, not linked
    When I open "/en/ops/"
    And I click the service "agendax-test"
    Then the details panel shows "agendax-test", a "Demo" service
    And the details panel offers no link

  Scenario Outline: The address of a service that is not linked is not in the page either
    When I download "<file>"
    Then the server answers 200
    And the file mentions "https://ctf2.petitlang.fyi"
    And the file does not mention "agendax-test.petitlang.fyi"

    Examples:
      | file              |
      | /fr/ops/          |
      | /en/ops/          |
      | /zh/ops/          |
      | /fr/ops/index.txt |
      | /en/ops/index.txt |
      | /zh/ops/index.txt |

  Scenario: Choosing a service type highlights only those services
    When I open "/en/ops/"
    And I show only the "Monitoring" services
    Then only these services stay highlighted:
      | service       |
      | Prometheus    |
      | node_exporter |
      | cAdvisor      |
    When I show all the services again
    Then every service is highlighted

  Scenario: Closing the details brings the whole diagram back
    When I open "/fr/ops/"
    And I click the service "PostgreSQL"
    Then the details panel shows "PostgreSQL", a "Base de données" service
    When I close the details panel
    Then every service is highlighted
    And the details panel says "Cliquez sur un service pour voir son rôle et ses connexions."

  Scenario: Services moved around can be put back in place
    When I open "/en/ops/"
    And I drag the service "Spring Boot" 120 pixels down
    Then the service "Spring Boot" is 120 pixels lower than it started
    When I reset the layout
    Then the service "Spring Boot" is back where it started

  Scenario: The diagram is drawn in the page itself, before any script runs
    When I download "/en/ops/"
    Then the page draws 10 services and 9 connections
