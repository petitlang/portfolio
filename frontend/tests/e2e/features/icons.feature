Feature: The browser tab shows my own icon
  As Mouzheng
  I want tabs, bookmarks and phone home screens to show my own "p" icon
  So that the site is recognisable among other tabs, not the Next.js default

  Scenario Outline: Each home page declares the tab icon and the home-screen icon
    When I open "<path>"
    Then the tab icon is the SVG "/icon.svg"
    And the home-screen icon is a 180 by 180 PNG
    And every icon the page declares downloads as an image

    Examples:
      | path |
      | /fr/ |
      | /en/ |
      | /zh/ |
