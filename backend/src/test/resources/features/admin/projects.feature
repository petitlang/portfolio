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

  Scenario: The admin puts a demo on request, then opens it to everyone again
    When I set "$.demoAccess" to "on-request" in "/api/v1/admin/projects/agendax" as the admin
    Then the response status is 200
    When I GET "/api/v1/projects/agendax?lang=en"
    Then the JSON at "$.demoAccess" is "on-request"
    When I GET "/api/v1/projects?lang=en"
    Then the JSON at "$[?(@.demoAccess == 'on-request')].slug" lists "agendax"
    When I set "$.demoAccess" to "public" in "/api/v1/admin/projects/agendax" as the admin
    Then the response status is 200
    When I GET "/api/v1/projects/agendax?lang=en"
    Then the JSON at "$.demoAccess" is "public"

  Scenario: A demo is either public or on request
    When I set "$.demoAccess" to "invite-only" in "/api/v1/admin/projects/agendax" as the admin
    Then the response is a problem with status 400 and title "Bad Request"
    When I GET "/api/v1/projects/agendax?lang=en"
    Then the JSON at "$.demoAccess" is "public"

  Scenario: Saving a project keeps its screenshots
    When I set "$.tagline.en" to "Scheduling for restaurants." in "/api/v1/admin/projects/agendax" as the admin
    Then the response status is 200
    When I GET "/api/v1/projects/agendax?lang=en"
    Then the JSON at "$.tagline" is "Scheduling for restaurants."
    And the JSON at "$.screenshots" has 4 items

  Scenario: A screenshot is a file of the site
    When I set "$.screenshots[0].src" to "https://example.com/screen.webp" in "/api/v1/admin/projects/agendax" as the admin
    Then the response is a problem with status 400 and title "Bad Request"
    When I GET "/api/v1/projects/agendax?lang=en"
    Then the JSON at "$.screenshots[0].src" is "/projects/agendax/planning-generer.webp"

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
