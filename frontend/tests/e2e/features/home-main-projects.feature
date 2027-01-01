Feature: The home page leads with the three main projects
  As a recruiter who opens the site for a minute
  I want to land on what Mouzheng built, after a very short introduction
  So that I read about the projects that matter without looking for them

  # Asked on 2027-01-01: "move the three most important projects forward, shorten
  # the introduction, put the visual focus on these three projects".

  Scenario Outline: A laptop's first screen introduces all three projects
    Given my screen is 1366 by 650 pixels
    When I open "<path>"
    Then without scrolling I can read the name, the logo and the summary of these projects:
      | project   |
      | <first>   |
      | <second>  |
      | <third>   |

    Examples:
      | path | first                                    | second                                  | third                        |
      | /fr/ | GOGODGO · médaille connectée pour chiens | AgendaX · planning pour la restauration | petitlang.fyi · ce site      |
      | /en/ | GOGODGO · smart tag for dogs             | AgendaX · restaurant scheduling         | petitlang.fyi · this website |
      | /zh/ | GOGODGO · 智能狗牌                       | AgendaX · 餐饮排班                      | petitlang.fyi · 本网站       |

  Scenario Outline: A phone reaches the three projects within two screens
    Given my screen is 390 by 844 pixels
    When I open "<path>"
    Then without scrolling I can read the name, the logo and the summary of these projects:
      | project |
      | <first> |
    And the main projects end within 2 screens

    Examples:
      | path | first                                    |
      | /fr/ | GOGODGO · médaille connectée pour chiens |
      | /en/ | GOGODGO · smart tag for dogs             |
      | /zh/ | GOGODGO · 智能狗牌                       |

  Scenario: The main projects come before everything else
    When I open "/en/"
    Then the home page's sections come in this order:
      | section           |
      | Featured projects |
      | Experience        |
      | Running right now |
      | Education         |
      | Skills            |

  Scenario: The short introduction still says what a recruiter needs to know
    Given my screen is 1366 by 650 pixels
    When I open "/fr/"
    Then without scrolling I can read the headline, the internship wanted and the "Écrire un e-mail" and "Voir le CV" links

  Scenario: The languages spoken moved next to the education
    When I open "/en/"
    Then the "Education" section lists these languages:
      | language | level         |
      | Chinese  | Native        |
      | French   | DELF B2       |
      | English  | TOEIC 890/990 |
