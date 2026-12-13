@admin
Feature: Only the admin reaches the admin API

  Scenario: Anonymous visitors are asked to sign in
    When I GET "/api/v1/admin/me"
    Then the response is a problem with status 401 and title "Unauthorized"

  Scenario: A wrong setup token is refused
    When I start the admin setup with the token "not-the-token"
    Then the response is a problem with status 403 and title "Forbidden"

  Scenario: The admin is recognised once signed in
    Given I am signed in as the admin
    When I GET "/api/v1/admin/me" as the admin
    Then the response status is 200
    And the JSON at "$.username" is "admin"

  Scenario: Changes without the CSRF token are refused
    Given I am signed in as the admin
    When I PUT "/api/v1/admin/profile" as the admin without the CSRF token
    Then the response is a problem with status 403 and title "Forbidden"

  @mutates
  Scenario: Setup closes once a passkey is registered
    Given a passkey is already registered
    When I start the admin setup with the right token
    Then the response is a problem with status 409 and title "Conflict"
