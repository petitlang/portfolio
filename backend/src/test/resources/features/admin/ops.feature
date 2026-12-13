@admin @mutates
Feature: The admin edits the ops topology and its layout

  Background:
    Given I am signed in as the admin

  Scenario: A saved layout moves the service on the public diagram
    When I PUT "/api/v1/admin/ops/layout" as the admin with:
      """
      {"positions": [{"id": "api", "x": 800.4, "y": 210.6}]}
      """
    Then the response status is 204
    When I GET "/api/v1/ops/topology?lang=en"
    Then the JSON at "$.nodes[3].position.x" is "800"
    And the JSON at "$.nodes[3].position.y" is "211"

  Scenario: A service marked not deployed says so after the next check
    When I set "$.deployed" to the JSON value "false" in "/api/v1/admin/ops/nodes/campusmart" as the admin
    Then the response status is 200
    When the monitor runs 1 rounds
    And I GET "/api/v1/ops/status"
    Then the JSON at "$.nodes[?(@.id=='campusmart')].status" lists "not-deployed"

  Scenario: A service still connected cannot be deleted
    When I DELETE "/api/v1/admin/ops/nodes/db" as the admin
    Then the response is a problem with status 409 and title "Conflict"
    And the JSON at "$.detail" is "node 'db' still has connections: api-db"
