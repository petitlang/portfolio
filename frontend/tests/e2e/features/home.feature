Feature: The home page presents Mouzheng like a professional profile
  As a recruiter
  I want the essentials and the live demos on one page
  So that I can decide quickly whether to get in touch

  # Asked on 2027-01-02: "I want to apply for AI agent, full-stack, and AI product
  # manager kinds of internships".
  Scenario Outline: The profile says which kinds of roles Mouzheng is looking for
    When I open "<path>"
    Then the headline reads "<headline>"
    And the internship wanted mentions "<agents>"
    And the internship wanted mentions "<full-stack>"
    And the internship wanted mentions "<product>"

    Examples:
      | path | headline | agents | full-stack | product |
      | /fr/ | Élève-ingénieur ISEP · Agents IA, full-stack & produit IA | agents IA | développement full-stack | product management IA |
      | /en/ | ISEP engineering student · AI agents, full-stack & AI product | AI agents | full-stack development | AI product management |
      | /zh/ | ISEP 工程师在读 · AI Agent、全栈与 AI 产品 | AI Agent | 全栈开发 | AI 产品经理 |

  Scenario Outline: The profile says when the internship starts and must end
    When I open "<path>"
    Then the internship wanted mentions "<start>"
    And the internship wanted mentions "<end>"

    Examples:
      | path | start                      | end                                   |
      | /fr/ | début en février 2027      | fin au plus tard fin août 2027        |
      | /en/ | starting in February 2027  | ending by the end of August 2027      |
      | /zh/ | 2027 年 2 月开始           | 最晚 2027 年 8 月底结束               |

  Scenario: The visitor can get in touch from the profile
    When I open "/en/"
    Then the "Email me" link points to "mailto:mouzhengli2002@gmail.com"
    And the "LinkedIn" link points to "https://www.linkedin.com/in/mouzheng-li"
    And the "GitHub" link points to "https://github.com/petitlang"
    And the "View CV" link points to "/en/cv/"

  # Chosen on 2027-01-02: "keep my gmail", the address the CV gives too.
  Scenario Outline: Every page gives the same email address
    When I open "<path>"
    Then every email link on the page writes to "mouzhengli2002@gmail.com"

    Examples:
      | path                  |
      | /fr/                  |
      | /en/cv/               |
      | /zh/projects/agendax/ |

  Scenario: The live demos board lists what runs on the home server
    When I open "/en/"
    Then the "Running right now" board shows 3 demos
    And these demos show:
      | demo                               | status         | open link                                         |
      | AgendaX · restaurant scheduling    | Status unknown | https://claude.ai/artifact/E7v6u2KJuvsVLVQbhp2g3k |
      | petitlang.fyi · this website       | Status unknown | /en/ops/                                          |
      | CampusMart · vulnerable shop (CTF) | Status unknown | https://ctf2.petitlang.fyi                        |

  Scenario Outline: The demos board says what runs at home and what a demo opens
    When I open "<path>"
    Then the page says "<text>"

    Examples:
      | path | text |
      | /fr/ | Ces services tournent sur mon serveur maison ; le voyant de chaque carte montre leur état en direct. Vous pouvez les essayer : pour AgendaX, le bouton ouvre un prototype cliquable avec des données fictives. |
      | /en/ | These services run on my home server, and the light on each card shows their live status. You can try them: for AgendaX, the button opens a clickable prototype with fictional data. |
      | /zh/ | 这些服务跑在我家里的服务器上，每张卡片上的指示灯显示实时状态。都可以直接试用，其中 AgendaX 的按钮打开的是可点击的原型，数据均为虚构。 |

  Scenario: The demos board shows each demo's live status
    Given the API reports these statuses:
      | node    | status |
      | agendax | up     |
    When I open "/en/"
    Then these demos show:
      | demo                            | status | open link                                         |
      | AgendaX · restaurant scheduling | Up     | https://claude.ai/artifact/E7v6u2KJuvsVLVQbhp2g3k |

  Scenario: Each live demo says at a glance what kind of project it is
    When I open "/en/"
    Then the live demos carry these categories:
      | demo                               | categories         |
      | AgendaX · restaurant scheduling    | Web, Java, AI      |
      | petitlang.fyi · this website       | Web, Java, DevOps  |
      | CampusMart · vulnerable shop (CTF) | Cybersecurity, Web |
