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
