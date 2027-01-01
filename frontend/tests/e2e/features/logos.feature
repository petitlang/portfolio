Feature: A project with a logo of its own shows it
  As a recruiter
  I want to see the logo of a product next to its name
  So that I tell real products apart at a glance and recognise them elsewhere

  # Asked on 2027-01-01: "the projects that have a logo, find it and use it everywhere".
  # A project without one shows nothing: no logo is made up for it.

  Scenario Outline: The logo is on the project's card and on its page
    When I open "/en/projects/"
    Then the card "<project>" shows the logo "<logo>"
    When I open "/en/projects/<slug>/"
    Then the project page shows the logo "<logo>"

    Examples:
      | slug          | project                        | logo                        |
      | gogodgo       | GOGODGO · smart tag for dogs   | /projects/gogodgo/logo.webp |
      | agendax       | AgendaX · restaurant scheduling | /projects/agendax/logo.webp |
      | petitlang-fyi | petitlang.fyi · this website   | /icon.svg                   |

  Scenario: The featured projects on the home page show their logos
    When I open "/fr/"
    Then the featured projects show these logos, in order:
      | logo                        |
      | /projects/gogodgo/logo.webp |
      | /projects/agendax/logo.webp |
      | /icon.svg                   |

  Scenario: A project without a logo shows nothing in its place
    When I open "/en/projects/"
    Then the card "pixAnime · LED animation editor" shows no logo
    When I open "/en/projects/pixanime/"
    Then the project page shows no logo

  Scenario: A long title still fits next to the logo on a phone
    Given my screen is 375 by 812 pixels
    When I open "/fr/projects/gogodgo/"
    Then the project page shows the logo "/projects/gogodgo/logo.webp"
    And the page does not scroll sideways
