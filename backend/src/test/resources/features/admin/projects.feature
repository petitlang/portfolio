@admin @mutates
Feature: The admin manages projects and their metrics

  Background:
    Given I am signed in as the admin

  Scenario: An unpublished project leaves the public site
    When I set "$.published" to the JSON value "false" in "/api/v1/admin/projects/campusmart" as the admin
    Then the response status is 200
    When I GET "/api/v1/projects?lang=en"
    Then the JSON at "$" has 9 items
    When I GET "/api/v1/projects/campusmart?lang=en"
    Then the response is a problem with status 404 and title "Not Found"

  Scenario: A confidential project cannot link a repository
    When I set "$.repoUrl" to "https://github.com/petitlang/secret" in "/api/v1/admin/projects/gogodgo" as the admin
    Then the response is a problem with status 400 and title "Bad Request"
    And the JSON at "$.detail" is "confidential projects must not link a repository"

  Scenario: A new metric shows on the project page
    When I POST "/api/v1/admin/projects/petitlang-fyi/metrics" as the admin with:
      """
      {"sortOrder": 3, "label": {"fr": "Tests", "en": "Tests", "zh": "测试"},
       "value": {"fr": "136", "en": "136", "zh": "136"}}
      """
    Then the response status is 201
    When I GET "/api/v1/projects/petitlang-fyi?lang=en"
    Then the JSON at "$.metrics" has 3 items
    And the JSON at "$.metrics[2].label" is "Tests"
