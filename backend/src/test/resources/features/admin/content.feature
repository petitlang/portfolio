@admin @mutates
Feature: The admin edits the profile and the public site follows

  Background:
    Given I am signed in as the admin

  Scenario: A new headline shows on the public profile
    When I set "$.headline.en" to "Full-stack engineer in training" in "/api/v1/admin/profile" as the admin
    Then the response status is 200
    When I GET "/api/v1/profile?lang=en"
    Then the JSON at "$.profile.headline" is "Full-stack engineer in training"

  Scenario: Every translation is required
    When I set "$.headline.zh" to "" in "/api/v1/admin/profile" as the admin
    Then the response is a problem with status 400 and title "Bad Request"
    And the JSON at "$.errors[0].field" is "headline.zh"

  Scenario: A deleted experience leaves the public profile
    When I DELETE "/api/v1/admin/experiences/chengdu-i2" as the admin
    Then the response status is 204
    When I GET "/api/v1/profile?lang=en"
    Then the JSON at "$.experiences" has 3 items
