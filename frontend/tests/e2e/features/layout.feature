Feature: Pages fit a phone screen
  As a recruiter reading on a phone
  I want pages to fit the screen width
  So that I never have to scroll sideways

  Scenario Outline: No sideways scrolling on a 375 px wide phone
    Given my screen is 375 by 812 pixels
    When I open "<path>"
    Then the page does not scroll sideways

    Examples:
      | path                  |
      | /fr/                  |
      | /en/                  |
      | /zh/                  |
      | /fr/projects/        |
      | /fr/projects/agendax/ |
      | /zh/projects/agendax/ |
      | /fr/projects/gogodgo/ |
      | /en/ops/              |
      | /zh/cv/               |
