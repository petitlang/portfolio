Feature: Each project tells its story along a timeline
  As a recruiter
  I want to follow a project step by step and open the steps that interest me
  So that I see how Mouzheng works, not only what came out of it

  Scenario Outline: A project card announces its journal in every language
    When I open "<path>"
    Then the card "<project>" announces "<journal>" and "<latest>"

    Examples:
      | path          | project                      | journal                    | latest                                     |
      | /fr/projects/ | petitlang.fyi · ce site      | Journal de bord · 5 étapes | Dernière étape : Le voyant d'état mentait  |
      | /en/projects/ | petitlang.fyi · this website | Build journal · 5 entries  | Latest: The status light was lying         |
      | /zh/projects/ | petitlang.fyi · 本网站       | 开发日记 · 5 个节点        | 最近：状态灯说谎                           |

  Scenario: A card names the latest entry of its journal
    When I open "/en/projects/"
    Then the card "GOGODGO · smart tag for dogs" announces "Build journal · 7 entries" and "Latest: Distance error cut from 20% to 9.5%"

  Scenario: A card with a journal is still one single link
    When I open "/en/"
    Then the card "petitlang.fyi · this website" announces "Build journal · 5 entries" and "Latest: The status light was lying"
    And the card "petitlang.fyi · this website" has one link, to "/en/projects/petitlang-fyi/"

  Scenario: A project without a journal looks as it did before
    When I open "/en/projects/"
    Then the card "CampusMart · vulnerable shop (CTF)" announces no journal
    When I open "/en/projects/campusmart/"
    Then the page shows no timeline

  Scenario: The project page tells every step in one sentence
    When I open "/en/projects/petitlang-fyi/"
    Then the timeline "Build journal" shows these entries:
      | date        | kind               | title                                      | gist                                                                                                           |
      | 12 Dec 2026 | Technical decision | Choosing the architecture                  | Pages on Cloudflare, the API and the database on a mini PC at home, joined by a tunnel.                        |
      | 12 Dec 2026 | Technical decision | Throwing away the first look               | The first version looked like a sheet of paper; the same day it became a black and cyan circuit board.         |
      | 12 Dec 2026 | Milestone          | The architecture diagram becomes clickable | The service diagram could only be looked at; now you can click, drag and filter it.                            |
      | 13 Dec 2026 | Milestone          | The back end goes live                     | The API, the monitoring and the admin page are in place, after a review that found 10 serious problems.        |
      | 13 Dec 2026 | Problem solved     | The status light was lying                 | CampusMart sat behind a sign-in page at the time, and the monitoring took that page for a service that was up. |
    And the timeline ends with "In progress"
    And the timeline comes after "Context" and before "Architecture"

  Scenario: Client feedback tells its story on a project with screenshots too
    When I open "/en/projects/agendax/"
    Then the timeline "Build journal" shows these entries:
      | date     | kind            | title                                  | gist                                                                      |
      | Nov 2026 | Client feedback | Seeing the schedule without the app    | Employees can check their week on the restaurant's punch clock.            |
      | Nov 2026 | Client feedback | Not short of staff, just counted twice | The kitchen's needs were counted twice, so the schedule showed a gap.     |
      | Nov 2026 | Client feedback | Same profile, but one always works more | I reproduced the problem and made the schedule share hours more evenly.  |
    And the timeline comes after "Context" and before "What it does"

  Scenario: Choosing a kind steps the other entries back without hiding them
    Given I open "/en/projects/petitlang-fyi/"
    When I show only "Milestone" in the timeline
    Then these entries stand out:
      | entry                                      |
      | The architecture diagram becomes clickable |
      | The back end goes live                     |
    And the signal has reached "The back end goes live"
    And the timeline still has 5 entries
    When I show only "All" in the timeline
    Then every entry stands out

  Scenario: The signal reaches the entries as the visitor scrolls
    Given I open "/en/projects/petitlang-fyi/"
    Then the signal has not reached "The status light was lying"
    When I scroll to the end of the timeline
    Then the signal has reached "The status light was lying"

  Scenario: A recruiter goes from the card to the details, then to the next step
    Given I open "/en/projects/"
    When I open the project "petitlang.fyi · this website"
    And I open the entry "The back end goes live"
    Then I end up on "/en/projects/petitlang-fyi/journal/backend-online/"
    And the main heading is "The back end goes live"
    And the entry tells:
      | section              |
      | What happened        |
      | How I saw it         |
      | What I did           |
      | Result               |
    And the "Pull request 3: the API and the monitoring" link points to "https://github.com/petitlang/portfolio/pull/3"
    When I go to the next entry
    Then the main heading is "The status light was lying"
    And the timeline beside the entry marks "The status light was lying"
    When I go back to the project
    Then I end up on "/en/projects/petitlang-fyi/"
    And the entry "The status light was lying" is on screen

  Scenario: The timeline beside the entry stays in place from one entry to the next
    Given I open "/fr/projects/petitlang-fyi/journal/choosing-the-architecture/"
    And I keep an eye on the timeline beside the entry
    When I go to the next entry
    Then the main heading is "Jeter la première apparence"
    And it is still the same timeline

  Scenario: What is not known is left out
    When I open "/en/projects/gogodgo/journal/shenzhen-suppliers/"
    Then the entry tells:
      | section       |
      | What happened |
      | What I did    |
      | Result        |

  Scenario Outline: A long figure is not cut in two on a phone
    Given my screen is 375 by 812 pixels
    When I open "<path>"
    Then both ends of the figure "<label>" stay on one line

    Examples:
      | path                                     | label                         |
      | /fr/projects/agendax/journal/fair-hours/ | Heures des deux employés      |
      | /en/projects/agendax/journal/fair-hours/ | Hours for the two employees   |
      | /zh/projects/agendax/journal/fair-hours/ | 两名员工的工时                |

  Scenario: A figure shows where it started and where it ended
    When I open "/fr/projects/gogodgo/journal/on-device-distance/"
    Then the figure "Erreur de distance" goes from "20 %" to "9,5 %"

  Scenario: Two pictures show the site before and after
    When I open "/en/projects/petitlang-fyi/journal/new-look-the-same-day/"
    Then these pictures load:
      | caption                              |
      | Before: light paper                  |
      | After: black and cyan circuit board  |

  Scenario Outline: Photos show where the work took place
    When I open "<path>"
    Then these pictures load:
      | caption  |
      | <first>  |
      | <second> |

    Examples:
      | path                                                 | first                                                                              | second                                                                                                                        |
      | /en/projects/gogodgo/journal/first-field-recordings/ | January 2026: an early recorder on the dog's back, with chalk marks on the ground. | Passing the mark labelled 44.                                                                                                 |
      | /en/projects/gogodgo/journal/shenzhen-suppliers/     | An LED workshop, seen during the visits.                                           | LED wire bonding, one step of LED packaging: the machine connects each LED chip to its lead frame with very fine metal wires. |

  Scenario: The keyboard is enough
    Given I open "/en/projects/petitlang-fyi/"
    When I press Enter on the entry "Throwing away the first look"
    Then the main heading is "Throwing away the first look"
    When I press "ArrowRight" twice
    Then I end up on "/en/projects/petitlang-fyi/journal/backend-online/"
    When I press "ArrowLeft" once
    Then I end up on "/en/projects/petitlang-fyi/journal/explorable-diagram/"

  Scenario: The arrows answer while an entry is still sliding in
    Given I open "/en/projects/petitlang-fyi/journal/backend-online/"
    And an entry takes a second and a half to slide in
    When I go back to the project
    And I press Enter on the entry "Throwing away the first look"
    Then the main heading is "Throwing away the first look"
    When I press "ArrowRight" twice
    Then I end up on "/en/projects/petitlang-fyi/journal/backend-online/"

  Scenario: The arrows stop at both ends
    Given I open "/en/projects/petitlang-fyi/journal/choosing-the-architecture/"
    Then there is no previous entry
    When I press "ArrowLeft" once
    Then I end up on "/en/projects/petitlang-fyi/journal/choosing-the-architecture/"
    When I open "/en/projects/petitlang-fyi/journal/status-light-that-lied/"
    Then there is no next entry

  Scenario: Switching language keeps the entry
    Given I open "/fr/projects/petitlang-fyi/journal/status-light-that-lied/"
    When I switch the language to "中文"
    Then I end up on "/zh/projects/petitlang-fyi/journal/status-light-that-lied/"
    And the main heading is "状态灯说谎"

  Scenario Outline: A confidential project's entries lead to no repository
    When I open "<path>"
    Then the main heading is "<title>"
    And the main content has no link to "github.com"

    Examples:
      | path                                                       | title                                        |
      | /en/projects/gogodgo/journal/esp32-s3-prototype/           | An ESP32-S3 prototype to validate the product |
      | /en/projects/gogodgo/journal/shenzhen-suppliers/           | Choosing a factory in Shenzhen               |
      | /en/projects/gogodgo/journal/first-field-recordings/       | When the dog runs, the sensor clips          |
      | /en/projects/gogodgo/journal/move-to-nrf54l15/             | Moving to the nRF54L15 to save power         |
      | /en/projects/gogodgo/journal/fifteen-volume-specification/ | Writing a 15-volume specification            |
      | /en/projects/gogodgo/journal/on-device-distance/           | Distance error cut from 20% to 9.5%          |
      | /en/projects/gogodgo/journal/battery-life-conditions/      | Battery life: state the conditions first     |

  Scenario: Everything can be read and followed before any script loads
    Given scripts do not load
    When I open "/en/projects/petitlang-fyi/"
    And I open the entry "The status light was lying"
    Then the main heading is "The status light was lying"
    And the page says "A redirect to the sign-in page now counts as a failure. The monitoring presented a service token to get past that page, and sent it only to the protected addresses."
    When I go to the previous entry
    Then the main heading is "The back end goes live"

  Scenario: Nothing moves for a visitor who asked for less motion
    Given I asked my system for less motion
    When I open "/en/projects/petitlang-fyi/"
    Then the signal has reached "The status light was lying"
    And nothing on the page is moving
    When I open the entry "The back end goes live"
    And I go to the next entry
    Then the main heading is "The status light was lying"
    And nothing on the page is moving

  Scenario: An address of an entry that does not exist shows the not-found page
    When I open "/fr/projects/petitlang-fyi/journal/does-not-exist/"
    Then the server answers 404
    And the main heading is "Page introuvable"
