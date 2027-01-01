Feature: Projects show what Mouzheng built and how
  As a recruiter
  I want to browse the projects and open the ones that match the job
  So that I can judge real work rather than keywords

  Scenario: The project list shows every project
    When I open "/en/projects/"
    Then the main heading is "Projects"
    And I see 10 projects

  Scenario: Every project card says at a glance what kind of project it is
    When I open "/fr/projects/"
    Then these projects carry these categories:
      | project                                 | categories                |
      | GOGODGO · médaille connectée pour chiens | Embarqué, IA              |
      | Système distribué de type ZooKeeper     | Systèmes distribués, Java |
      | Journal d'audit par arbres de Merkle    | Cybersécurité, Java, Tests |
      | pixAnime · éditeur d'animations LED     | Embarqué, Python          |

  Scenario: Filtering by a technology keeps only the projects that use it
    Given I open "/en/projects/"
    When I filter the projects by "Docker"
    Then I see only these projects:
      | project                                |
      | AgendaX · restaurant scheduling        |
      | “Inclusive Mobility” big data pipeline |

  Scenario: Clearing the filter shows every project again
    Given I open "/en/projects/"
    And I filter the projects by "Docker"
    When I filter the projects by "All technologies"
    Then I see 10 projects

  Scenario: A project page tells the story and links to the live demo
    When I open "/en/projects/agendax/"
    Then the main heading is "AgendaX · restaurant scheduling"
    And the "Open the demo" link points to "https://claude.ai/artifact/E7v6u2KJuvsVLVQbhp2g3k"
    And the page has these sections:
      | section    |
      | My role    |
      | Context    |
      | Key figures |

  Scenario: A public project links to its source code
    When I open "/en/projects/zookeeper-lab/"
    Then the "Source code" link points to "https://github.com/petitlang/zooKeeperLab"

  Scenario: A confidential client project links to no repository
    When I open "/en/projects/gogodgo/"
    Then the main content has no link to "github.com"
    And the only GitHub links on the page are:
      | link                                   |
      | https://github.com/petitlang           |
      | https://github.com/petitlang/portfolio |
    And the page says "Client project: source code and hardware files are not public."

  Scenario: Switching language on a project page keeps the project
    Given I open "/fr/projects/gogodgo/"
    When I switch the language to "English"
    Then I end up on "/en/projects/gogodgo/"

  Scenario: An unknown project address shows the not-found page
    When I open "/fr/projects/does-not-exist/"
    Then the server answers 404
    And the main heading is "Page introuvable"
    And the "Retour à l'accueil" link points to "/fr/"
    When I switch the language to "English"
    Then I end up on "/en/"

  Scenario: A missing page in English answers in English, inside the site layout
    When I open "/en/projects/does-not-exist/"
    Then the server answers 404
    And the page language is "en"
    And the main heading is "Page not found"
    And the site navigation offers "Projects"
