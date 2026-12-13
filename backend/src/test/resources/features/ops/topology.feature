@ops
Feature: The ops topology is served in every language

  Scenario: The diagram lists every service and connection
    When I GET "/api/v1/ops/topology?lang=en"
    Then the response status is 200
    And the JSON at "$.nodes" has 10 items
    And the JSON at "$.edges" has 9 items
    And the JSON at "$.nodes[3].label" is "Spring Boot"
    And the JSON at "$.nodes[3].kind" is "backend"
    And the JSON at "$.nodes[3].position.x" is "720"
    And the JSON at "$.nodes[9].publicUrl" is "https://agendax-test.petitlang.fyi"

  Scenario: A service nothing watches stays in unknown status
    When I GET "/api/v1/ops/topology?lang=en"
    Then the JSON at "$.nodes[0].id" is "visitor"
    And the JSON at "$.nodes[0].status" is "unknown"

  Scenario: Labels follow the requested language
    When I GET "/api/v1/ops/topology?lang=zh"
    Then the JSON at "$.nodes[0].label" is "访客"
