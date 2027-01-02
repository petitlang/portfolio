@profile
Feature: The profile is served in the visitor's language

  Scenario Outline: The headline follows the requested language
    When I GET "/api/v1/profile?lang=<lang>"
    Then the response status is 200
    And the JSON at "$.profile.fullName" is "Mouzheng LI"
    And the JSON at "$.profile.headline" is "<headline>"

    Examples:
      | lang | headline                                                      |
      | fr   | Élève-ingénieur ISEP · Agents IA, full-stack & produit IA     |
      | en   | ISEP engineering student · AI agents, full-stack & AI product |
      | zh   | ISEP 工程师在读 · AI Agent、全栈与 AI 产品                     |

  Scenario: Without a language the profile is in French
    When I GET "/api/v1/profile"
    Then the JSON at "$.profile.location" is "Vanves (Île-de-France)"
    And the JSON at "$.profile.email" is "mouzhengli2002@gmail.com"

  Scenario: Experiences come newest first, skills in their set order
    When I GET "/api/v1/profile?lang=en"
    Then the JSON at "$.experiences[*].id" lists "agendax, gogodgo, chengdu-a2, chengdu-i2"
    And the JSON at "$.education[0].id" is "isep"
    And the JSON at "$.skills[0].name" is "Embedded"
    And the JSON at "$.profile.photo" is null

  Scenario Outline: At GOGODGO Mouzheng is a co-founder in charge of the hardware
    When I GET "/api/v1/profile?lang=<lang>"
    Then the JSON at "$.experiences[1].role" is "<role>"
    When I GET "/api/v1/projects/gogodgo?lang=<lang>"
    Then the JSON at "$.role" is "<in detail>"

    Examples:
      | lang | role | in detail |
      | fr   | Cofondateur, responsable hardware | Cofondateur, responsable hardware : carte, firmware, IA embarquée, outils de production et liaison avec le logiciel. |
      | en   | Co-founder and hardware lead | Co-founder and hardware lead: board, firmware, edge AI, production tooling and the interface with the software. |
      | zh   | 联合创始人，负责硬件 | 联合创始人，负责硬件：电路板、固件、端侧 AI、产线工具，以及和软件对接的部分。 |

  Scenario Outline: An unsupported language is refused clearly
    When I GET "/api/v1/profile?lang=<lang>"
    Then the response is a problem with status 400 and title "Bad Request"
    And the JSON at "$.detail" is "lang must be one of fr, en, zh"

    Examples:
      | lang |
      | de   |
      | FR   |
