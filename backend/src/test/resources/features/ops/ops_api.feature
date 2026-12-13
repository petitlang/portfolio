@ops
Feature: Live status, incidents, uptime and metrics of the services

  @mutates
  Scenario: Every visitor shares the latest status, cached for 10 seconds
    Given "agendax" answers "ok 100ms" on its next 3 checks
    When the monitor runs 3 rounds
    And I GET "/api/v1/ops/status"
    Then the response status is 200
    And the JSON at "$.nodes[?(@.id=='agendax')].status" lists "up"
    And the JSON at "$.nodes[?(@.id=='visitor')].status" lists "unknown"
    And the response header "Cache-Control" is "public, max-age=10"

  Scenario: At most 50 incidents can be asked for
    When I GET "/api/v1/ops/incidents?limit=0"
    Then the response is a problem with status 400 and title "Bad Request"

  @mutates
  Scenario: Uptime is the share of good checks
    Given "agendax" answers "fail timeout" on its next 1 checks
    When the monitor runs 4 rounds
    And I GET "/api/v1/ops/uptime?days=30"
    Then the JSON at "$[?(@.nodeId=='agendax')].percent" lists "75.0"
    And the JSON at "$[?(@.nodeId=='cloudflare')].percent" lists "100.0"

  Scenario: Metrics of an unknown service are not found
    When I GET "/api/v1/ops/nodes/nope/series?metric=latency&range=24h"
    Then the response is a problem with status 404 and title "Not Found"

  Scenario: Metrics are rate-limited per visitor
    When I GET "/api/v1/ops/nodes/agendax/series?metric=latency&range=1h" 31 times with header "CF-Connecting-IP" set to "203.0.113.9"
    Then the response is a problem with status 429 and title "Too Many Requests"
    And the response has a "Retry-After" header
