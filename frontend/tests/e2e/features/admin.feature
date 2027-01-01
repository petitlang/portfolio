Feature: The owner edits the site from a private admin page
  As the owner of the site
  I want to change content without touching code
  So that the public pages stay up to date

  Scenario: The admin page is kept out of search engines
    When I open "/admin/"
    Then the page asks search engines not to index it
    And there is a "Sign in with a passkey" button

  Scenario: robots.txt keeps crawlers out of the admin page
    When I download "/robots.txt"
    Then the file says "Disallow: /admin/"

  Scenario: Saving the profile sends the change with its CSRF token
    Given the admin API answers as signed in
    When I open "/admin/"
    And I change the "Headline (en)" field to "Full-stack engineer in training"
    And I save
    Then the admin API received a profile whose "headline.en" is "Full-stack engineer in training"
    And that request carried the CSRF token

  Scenario: Saving a project keeps its demo on request
    Given the admin API answers as signed in
    And it says the demo of "agendax" is on request
    When I open "/admin/"
    And I edit the project "AgendaX · restaurant scheduling"
    Then the "Demo access" field reads "on-request"
    When I save
    Then the admin API received a project whose "demoAccess" is "on-request"

  Scenario: A refused save shows the reason next to the field
    Given the admin API answers as signed in
    And the admin API refuses profile saves because "headline.zh" "must not be blank"
    When I open "/admin/"
    And I save
    Then the "Headline (zh)" field shows "must not be blank"

  Scenario: A draft of the journal is published from the editor
    Given the admin API answers as signed in
    When I open "/admin/"
    And I edit the journal entry "Draft: A client wrote back" of "petitlang-fyi"
    Then the "Status" field reads "draft"
    When I choose "published" as "Status"
    And I save
    Then the admin API received the journal entry "client-feedback" of "petitlang-fyi" as "published"
    And the admin page says "Saved. The site rebuilds after a quiet minute."

  Scenario: Saving a draft says that visitors do not see it
    Given the admin API answers as signed in
    When I open "/admin/"
    And I edit the journal entry "Draft: A client wrote back" of "petitlang-fyi"
    And I change the "Gist (en)" field to "The export was missing a column"
    And I save
    Then the admin API received the journal entry "client-feedback" of "petitlang-fyi" as "draft"
    And the admin page says "Saved as a draft. Visitors do not see it."

  Scenario: A new journal entry starts as an empty draft
    Given the admin API answers as signed in
    When I open "/admin/"
    And I start a new journal entry of "petitlang-fyi"
    Then the "Status" field reads "draft"
    And the "Links" field reads "[]"

  Scenario: A refused link shows its reason under the links
    Given the admin API answers as signed in
    And the admin API refuses journal saves because "links[0].url" "must match https://"
    When I open "/admin/"
    And I edit the journal entry "The back end goes live" of "petitlang-fyi"
    And I save
    Then the "Links" field shows "links[0].url: must match https://"
