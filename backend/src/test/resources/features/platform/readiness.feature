@platform
Feature: The API tells the deploy script when it is ready

  Scenario: A started API reports that it is ready
    When I GET "/readyz"
    Then the response status is 200
    And the JSON at "$.status" is "UP"

  Scenario: Monitoring endpoints are not on the public port
    When I GET "/actuator/prometheus"
    Then the response status is 404
