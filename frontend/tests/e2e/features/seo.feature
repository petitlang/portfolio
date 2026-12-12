Feature: Search engines and link previews understand the site
  As Mouzheng
  I want search engines to index every page and shared links to show a preview
  So that recruiters find the site and recognise it when it is shared

  Scenario: The sitemap lists every page in every language
    When I download "/sitemap.xml"
    Then the server answers 200
    And the file mentions "<loc>https://petitlang.fyi/zh/projects/gogodgo/</loc>"
    And the file mentions "hreflang=\"x-default\""

  Scenario: Robots may crawl everything and know where the sitemap is
    When I download "/robots.txt"
    Then the server answers 200
    And the file mentions "Sitemap: https://petitlang.fyi/sitemap.xml"

  Scenario Outline: Shared links show a title, a description and a picture
    When I open "<path>"
    Then the link preview is titled "<title>"
    And the link preview has a description
    And the link preview image is "https://petitlang.fyi/og.png"
    And the link preview address is "https://petitlang.fyi<path>"

    Examples:
      | path                  | title                                                                   |
      | /fr/                  | Mouzheng LI · Élève-ingénieur ISEP · Embarqué, IA embarquée & agents IA |
      | /en/projects/agendax/ | AgendaX · restaurant scheduling · Mouzheng LI                           |
      | /zh/ops/              | 运维面板 · Mouzheng LI                                                  |
