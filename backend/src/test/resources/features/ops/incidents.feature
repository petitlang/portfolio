@ops @mutates
Feature: Outages are recorded as incidents

  Scenario: Three failed checks open an incident, recovery closes it
    Given "agendax" answers "fail timeout" on its next 3 checks
    When the monitor runs 3 rounds
    Then the status of "agendax" is "down"
    And "agendax" has an open incident caused by "3 failed checks: timeout"
    Given "agendax" answers "ok 100ms" on its next 3 checks
    When the monitor runs 3 rounds
    Then the status of "agendax" is "up"
    And the last incident of "agendax" has ended
