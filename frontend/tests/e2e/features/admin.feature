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
