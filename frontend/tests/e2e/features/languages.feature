Feature: The site speaks French, English and Chinese
  As a recruiter arriving from a CV or LinkedIn
  I want to read the site in my language
  So that I can learn about Mouzheng without translating

  Scenario Outline: The home page opens in each language
    When I open "/<locale>/"
    Then the page language is "<lang>"
    And the main heading is "Mouzheng LI"

    Examples:
      | locale | lang    |
      | fr     | fr      |
      | en     | en      |
      | zh     | zh-Hans |

  Scenario: The bare domain leads to the French home page
    When I open "/"
    Then I end up on "/fr/"

  Scenario: A language address typed without its last slash still works
    When I open "/en"
    Then I end up on "/en/"

  Scenario: Switching language keeps the visitor on the same page
    Given I open "/fr/"
    When I switch the language to "English"
    Then I end up on "/en/"
    And the page language is "en"

  Scenario: Search engines see every language version of a page
    When I open "/en/"
    Then the page declares these language versions:
      | hreflang  | href                      |
      | fr        | https://petitlang.fyi/fr/ |
      | en        | https://petitlang.fyi/en/ |
      | zh        | https://petitlang.fyi/zh/ |
      | x-default | https://petitlang.fyi/fr/ |
