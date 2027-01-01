Feature: A project page shows what the application looks like
  As a recruiter
  I want to see the screens before I read on
  So that I understand in seconds what was built

  Scenario Outline: AgendaX's page shows its four screens before the story
    When I open "<path>"
    Then the "<title>" section comes right before "<next>"
    And the "<title>" section shows 4 screenshots

    Examples:
      | path                  | title            | next      |
      | /fr/projects/agendax/ | Captures d'écran | Mon rôle  |
      | /en/projects/agendax/ | Screenshots      | My role   |
      | /zh/projects/agendax/ | 截图             | 我的角色  |

  Scenario: Each screenshot says which screen it shows
    When I open "/fr/projects/agendax/"
    Then the "Captures d'écran" section shows, in order:
      | screen                                        | image                                     |
      | Génération du planning de la semaine          | /projects/agendax/planning-generer.webp   |
      | Planning brouillon avec les places manquantes | /projects/agendax/planning-brouillon.webp |
      | Services d'un salarié                         | /projects/agendax/mes-services.webp       |
      | Rapport d'heures du mois                      | /projects/agendax/rapport-heures.webp     |

  Scenario: A screenshot opens full size
    Given I open "/en/projects/agendax/"
    When I click the screenshot "Monthly hours report"
    Then "/projects/agendax/rapport-heures.webp" opens on its own, 780 pixels wide

  Scenario: The page does not jump while the screenshots load
    When I open "/en/projects/agendax/"
    Then every screenshot loads late and has its place kept at 780 by 1688

  Scenario: The four screens fit side by side on a computer
    Given my screen is 1366 by 768 pixels
    When I open "/fr/projects/agendax/"
    Then the 4 screenshots sit in one row, inside the screen

  Scenario: The last screen can be reached on a phone
    Given my screen is 375 by 812 pixels
    When I open "/fr/projects/agendax/"
    And I scroll to the screenshot "Rapport d'heures du mois"
    Then the page does not scroll sideways

  Scenario: A project without screenshots shows nothing in their place
    When I open "/en/projects/campusmart/"
    Then the page has no "Screenshots" section
