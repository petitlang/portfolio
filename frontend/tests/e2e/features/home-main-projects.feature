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

  # Asked on 2027-01-02: "make Chinese, French and English small tags too, so that
  # people see them, without competing with the main projects below", then "remember
  # the scores, and clicking or pointing at a tag shows the details". The scores are
  # those of the certificates: DELF B2 of May 2022, TOEIC of 11 November 2026.
  Scenario Outline: The introduction shows the languages spoken as small tags
    Given my screen is <width> by <height> pixels
    When I open "<path>"
    Then without scrolling I can read these language tags in the introduction:
      | tag       |
      | <chinese> |
      | <french>  |
      | <english> |
    And the languages spoken are written only once

    Examples:
      | path | width | height | chinese                   | french           | english               |
      | /fr/ | 1366  | 650    | Chinois Langue maternelle | Français DELF B2 | Anglais TOEIC 890/990 |
      | /en/ | 1366  | 650    | Chinese Native            | French DELF B2   | English TOEIC 890/990 |
      | /zh/ | 1366  | 650    | 中文 母语                 | 法语 DELF B2     | 英语 TOEIC 890/990    |
      | /fr/ | 390   | 844    | Chinois Langue maternelle | Français DELF B2 | Anglais TOEIC 890/990 |
      | /zh/ | 390   | 844    | 中文 母语                 | 法语 DELF B2     | 英语 TOEIC 890/990    |

  Scenario: Pointing at a language shows its details, pointing away hides them
    When I open "/en/"
    And I point at the "English TOEIC 890/990" tag
    Then I can read these language details:
      | fact            | value        |
      | Total score     | 890/990      |
      | Listening       | 440/495      |
      | Reading         | 450/495      |
      | European level  | B2           |
      | Taken on        | 11 Nov 2026  |
      | Valid until     | Nov 2028     |
    When I point at the "French DELF B2" tag
    Then I can read these language details:
      | fact           | value           |
      | Total score    | 57/100          |
      | European level | B2              |
      | Awarded        | May 2022, Lyon  |
      | In France      | Studying since 2020 |
    When I point at the page's title
    Then no language details are shown

  Scenario Outline: On a phone, a tap opens the details and a second tap closes them
    Given my screen is 390 by 844 pixels
    When I open "/fr/"
    And I click the "<tag>" tag
    Then the details titled "<title>" fit on the screen
    When I click the "<tag>" tag
    Then no language details are shown

    Examples:
      | tag                       | title                       |
      | Chinois Langue maternelle | Chinois (mandarin)          |
      | Français DELF B2          | DELF B2                     |
      | Anglais TOEIC 890/990     | TOEIC Listening and Reading |

  Scenario: The details also open from the keyboard, and Escape closes them
    When I open "/zh/"
    And I press Enter on the "法语 DELF B2" tag
    Then the details titled "DELF B2" fit on the screen
    When I press "Escape" once
    Then no language details are shown

  Scenario: Clicking elsewhere closes the details
    When I open "/en/"
    And I click the "French DELF B2" tag
    And I point at the page's title
    Then the details titled "DELF B2" fit on the screen
    When I click the page's title
    Then no language details are shown

  # Asked on 2027-01-02: "leave the phone number and the email too, in plain text,
  # easy to copy".
  Scenario Outline: The introduction gives the email and the phone number in plain text
    Given my screen is <width> by <height> pixels
    When I open "<path>"
    Then without scrolling I can read "mouzheng.li@petitlang.fyi" and "+33 6 18 78 73 42" in the introduction

    Examples:
      | path | width | height |
      | /fr/ | 1366  | 650    |
      | /en/ | 1024  | 768    |
      | /zh/ | 390   | 844    |

  Scenario Outline: One click copies the email or the phone number
    Given the site may use the clipboard
    When I open "<path>"
    And I press the "<button>" copy button
    Then the clipboard holds "<value>"
    And the introduction says "<confirmation>"

    Examples:
      | path | button                  | value                     | confirmation |
      | /fr/ | Copier l'adresse e-mail | mouzheng.li@petitlang.fyi | Copié        |
      | /en/ | Copy the phone number   | +33 6 18 78 73 42         | Copied       |
      | /zh/ | 复制邮箱                | mouzheng.li@petitlang.fyi | 已复制       |

  Scenario: One click on the text selects all of it
    When I open "/en/"
    And I click the text "+33 6 18 78 73 42"
    Then the selected text is "+33 6 18 78 73 42"

  Scenario: Where the browser refuses the clipboard, the text is selected instead
    Given the browser refuses the clipboard
    When I open "/en/"
    And I press the "Copy the email address" copy button
    Then the selected text is "mouzheng.li@petitlang.fyi"
