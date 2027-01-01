@projects
Feature: A project's journal is listed step by step and told in the visitor's language

  Scenario: The timeline comes in its set order, one sentence per step
    When I GET "/api/v1/projects/petitlang-fyi/journal?lang=en"
    Then the response status is 200
    And the JSON at "$[*].id" lists "choosing-the-architecture, new-look-the-same-day, explorable-diagram, backend-online, status-light-that-lied"
    And the JSON at "$[4].date" is "2026-12-13"
    And the JSON at "$[4].kind" is "problem"
    And the JSON at "$[4].title" is "The status light was lying"

  Scenario: One step tells the whole story
    When I GET "/api/v1/projects/gogodgo/journal/on-device-distance?lang=en"
    Then the response status is 200
    And the JSON at "$.date" is "2026-12"
    And the JSON at "$.lesson" is "When a model is off, check the data before changing the model."
    And the JSON at "$.highlight.before.text" is "20%"
    And the JSON at "$.highlight.after.amount" is "9.5"
    And the JSON at "$.links" has 0 items

  Scenario: What is not known is null
    When I GET "/api/v1/projects/gogodgo/journal/shenzhen-suppliers?lang=en"
    Then the response status is 200
    And the JSON at "$.reasoning" is null
    And the JSON at "$.highlight" is null

  Scenario: Without a language the journal is in French
    When I GET "/api/v1/projects/petitlang-fyi/journal/status-light-that-lied"
    Then the JSON at "$.title" is "Le voyant d'état mentait"

  Scenario: A project without a journal has an empty one
    When I GET "/api/v1/projects/campusmart/journal?lang=en"
    Then the response status is 200
    And the JSON at "$" has 0 items

  Scenario Outline: What is not there is a clean 404
    When I GET "<path>"
    Then the response is a problem with status 404 and title "Not Found"

    Examples:
      | path                                                          |
      | /api/v1/projects/nope/journal?lang=en                         |
      | /api/v1/projects/nope/journal/backend-online?lang=en          |
      | /api/v1/projects/petitlang-fyi/journal/nope?lang=en           |
      | /api/v1/projects/gogodgo/journal/backend-online?lang=en       |

  Scenario: An unknown language is refused clearly
    When I GET "/api/v1/projects/petitlang-fyi/journal?lang=de"
    Then the response is a problem with status 400 and title "Bad Request"
