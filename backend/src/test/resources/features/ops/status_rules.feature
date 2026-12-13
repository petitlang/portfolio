@ops
Feature: The status light of each service follows clear rules
  Probes are listed newest first. A service is up after 3 good, fast checks,
  down after 3 failed checks in a row or when its container has stopped, and
  degraded when it is slow, unstable or its machine is under strain.

  Scenario Outline: <case>
    Given a node that is <deployment>
    And its last probes were "<probes>"
    And its container is "<container>"
    And the host is at <temp> °C
    When its status is worked out
    Then its status is "<status>"

    Examples:
      | case                                       | deployment          | probes                                                | container   | temp | status       |
      | three fast checks                          | deployed and probed | ok 120ms, ok 90ms, ok 80ms                            | none        | 40   | up           |
      | the latest check was slow                  | deployed and probed | ok 1600ms, ok 90ms, ok 80ms                           | none        | 40   | degraded     |
      | three failed checks in a row               | deployed and probed | fail timeout, fail timeout, fail connection refused   | none        | 40   | down         |
      | the latest check failed after good ones    | deployed and probed | fail timeout, ok 90ms, ok 80ms                        | none        | 40   | degraded     |
      | only two checks so far                     | deployed and probed | ok 90ms, ok 80ms                                      | none        | 40   | unknown      |
      | a running container that is not probed     | deployed, unprobed  |                                                       | running     | 40   | up           |
      | a stopped container despite good checks    | deployed and probed | ok 120ms, ok 90ms, ok 80ms                            | stopped     | 40   | down         |
      | a container burning CPU                    | deployed and probed | ok 120ms, ok 90ms, ok 80ms                            | cpu hot     | 40   | degraded     |
      | a container short of memory                | deployed and probed | ok 120ms, ok 90ms, ok 80ms                            | memory high | 40   | degraded     |
      | a host above 80 °C                         | deployed, unprobed  |                                                       | running     | 81   | degraded     |
      | a host at exactly 80 °C                    | deployed, unprobed  |                                                       | running     | 80   | up           |
      | metrics unavailable, checks fine           | deployed and probed | ok 120ms, ok 90ms, ok 80ms                            | unavailable | 40   | up           |
      | a service not deployed yet                 | not deployed        |                                                       | none        | 40   | not-deployed |
      | nothing to watch                           | deployed, unprobed  |                                                       | none        | 40   | unknown      |
