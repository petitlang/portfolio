@admin @mutates
Feature: The admin writes a project's journal, as a draft first

  Background:
    Given I am signed in as the admin
    And everything saved earlier has been published

  Scenario: A new step stays a draft until it is published
    When I write the journal entry "client-feedback" of "petitlang-fyi" as the admin
    Then the response status is 201
    And the JSON at "$.status" is "draft"
    When I GET "/api/v1/projects/petitlang-fyi/journal?lang=en"
    Then the JSON at "$" has 5 items
    When I GET "/api/v1/projects/petitlang-fyi/journal/client-feedback?lang=en"
    Then the response is a problem with status 404 and title "Not Found"
    When I set "$.status" to "published" in "/api/v1/admin/projects/petitlang-fyi/journal/client-feedback" as the admin
    Then the response status is 200
    When I GET "/api/v1/projects/petitlang-fyi/journal?lang=en"
    Then the JSON at "$" has 6 items
    And the JSON at "$[5].title" is "A client wrote back"

  Scenario: A withdrawn step leaves the public site but not the editor
    When I set "$.status" to "draft" in "/api/v1/admin/projects/petitlang-fyi/journal/backend-online" as the admin
    Then the response status is 200
    When I GET "/api/v1/projects/petitlang-fyi/journal/backend-online?lang=en"
    Then the response is a problem with status 404 and title "Not Found"
    When I GET "/api/v1/projects/petitlang-fyi/journal?lang=en"
    Then the JSON at "$" has 4 items
    When I GET "/api/v1/admin/projects/petitlang-fyi/journal" as the admin
    Then the JSON at "$" has 5 items

  Scenario: Drafting rebuilds nothing, publishing rebuilds the site once
    When I write the journal entry "client-feedback" of "petitlang-fyi" as the admin
    And I set "$.sortOrder" to the JSON value "7" in "/api/v1/admin/projects/petitlang-fyi/journal/client-feedback" as the admin
    And I set "$.status" to "published" in "/api/v1/admin/projects/petitlang-fyi/journal/client-feedback" as the admin
    Then 1 change waits for the publisher
    When the clock moves on 61 seconds
    And the publisher checks for due rebuilds
    Then 1 site rebuild has been requested

  Scenario: The journal of a confidential project links nothing
    When I set "$.links" to the JSON value "[{"label": {"fr": "a", "en": "b", "zh": "c"}, "url": "https://example.com"}]" in "/api/v1/admin/projects/gogodgo/journal/esp32-s3-prototype" as the admin
    Then the response is a problem with status 400 and title "Bad Request"
    And the JSON at "$.detail" is "the journal of a confidential project must not link anything"

  Scenario: A project whose journal has links cannot become confidential
    Given I set "$.repoUrl" to the JSON value "null" in "/api/v1/admin/projects/petitlang-fyi" as the admin
    When I set "$.confidential" to the JSON value "true" in "/api/v1/admin/projects/petitlang-fyi" as the admin
    Then the response is a problem with status 409 and title "Conflict"
    And the JSON at "$.detail" is "its journal has links: remove them before making the project confidential"

  Scenario: Two steps of one project cannot share an id
    When I write the journal entry "backend-online" of "petitlang-fyi" as the admin
    Then the response is a problem with status 409 and title "Conflict"

  Scenario: A step left half translated is refused, with the language that is missing
    When I set "$.reasoning.zh" to "" in "/api/v1/admin/projects/petitlang-fyi/journal/backend-online" as the admin
    Then the response is a problem with status 400 and title "Bad Request"
    And the JSON at "$.errors[0].field" is "reasoning.zh"

  Scenario: Drafts are only for the admin
    When I GET "/api/v1/admin/projects/petitlang-fyi/journal"
    Then the response is a problem with status 401 and title "Unauthorized"
