@a11y @local @development @staging @production
Feature: Vartheme BS5 - Search page
  As a visitor who searches the site
  I want to see only the filters that have choices
  So that no heading stands above nothing

  Scenario: Check that a filter shows its heading only when it has choices
    Given I am an anonymous user
     When I am on "/search"
      And I wait for the text "Date Published" to appear
      And I wait for the text "Content Type" to disappear
     When I am on "/search?keywords=varbase"
      And I wait for the text "Content Type" to appear
