Feature: Pages fit a phone screen
  As a recruiter reading on a phone
  I want pages to fit the screen width
  So that I never have to scroll sideways

  Scenario Outline: No sideways scrolling on a 375 px wide phone
    Given my screen is 375 by 812 pixels
    When I open "<path>"
    Then the page does not scroll sideways

    Examples:
      | path                                                      |
      | /fr/                                                      |
      | /en/                                                      |
      | /zh/                                                      |
      | /fr/projects/                                             |
      | /fr/projects/agendax/                                     |
      | /zh/projects/agendax/                                     |
      | /fr/projects/gogodgo/                                     |
      | /fr/projects/petitlang-fyi/                               |
      | /fr/projects/agendax/                                     |
      | /fr/projects/agendax/journal/fair-hours/                  |
      | /fr/projects/agendax/journal/kitchen-needs-counted-twice/ |
      | /en/projects/agendax/journal/fair-hours/                  |
      | /fr/projects/gogodgo/journal/first-field-recordings/      |
      | /fr/projects/gogodgo/journal/move-to-nrf54l15/            |
      | /fr/projects/gogodgo/journal/shenzhen-suppliers/          |
      | /fr/projects/gogodgo/journal/battery-life-conditions/     |
      | /fr/projects/petitlang-fyi/journal/explorable-diagram/    |
      | /zh/projects/petitlang-fyi/journal/new-look-the-same-day/ |
      | /fr/projects/gogodgo/journal/on-device-distance/          |
      | /en/ops/                                                  |
      | /zh/cv/                                                   |
