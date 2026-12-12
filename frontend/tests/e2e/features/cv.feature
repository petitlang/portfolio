Feature: The CV can be read and downloaded in French and English
  As a recruiter
  I want the CV as a PDF in the language I hire in
  So that I can forward it to the team

  Scenario Outline: Both CVs are offered on the CV page in every language
    When I open "/<locale>/cv/"
    Then the "<french>" link points to "/cv/CV_MouzhengLI_2027_FR.pdf"
    And the "<english>" link points to "/cv/CV_MouzhengLI_2027_EN.pdf"

    Examples:
      | locale | french                   | english                  |
      | fr     | CV en français (PDF)     | CV en anglais (PDF)      |
      | en     | CV in French (PDF)       | CV in English (PDF)      |
      | zh     | 法语简历（PDF）          | 英语简历（PDF）          |

  Scenario Outline: The CV files are served as PDF
    When I download "<file>"
    Then the server answers 200
    And the file is a PDF

    Examples:
      | file                           |
      | /cv/CV_MouzhengLI_2027_FR.pdf |
      | /cv/CV_MouzhengLI_2027_EN.pdf |
