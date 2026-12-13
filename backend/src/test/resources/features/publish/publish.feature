@publish @mutates
Feature: Rapid saves trigger a single site rebuild
  Every save announces a content change; the static site is rebuilt once the
  admin has stopped saving for a minute, or after five minutes of saves.

  Background:
    Given I am signed in as the admin
    And everything saved earlier has been published

  Scenario: Three saves in a row rebuild the site once
    When I save the profile 3 times, 10 seconds apart
    And the clock moves on 61 seconds
    And the publisher checks for due rebuilds
    Then 1 site rebuild has been requested

  Scenario: Saves still coming in wait for a quiet minute
    When I save the profile 2 times, 10 seconds apart
    And the clock moves on 30 seconds
    And the publisher checks for due rebuilds
    Then 0 site rebuilds have been requested

  Scenario: Without saves nothing is rebuilt
    When the clock moves on 600 seconds
    And the publisher checks for due rebuilds
    Then 0 site rebuilds have been requested
