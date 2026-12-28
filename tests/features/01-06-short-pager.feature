@a11y @local @development @staging @production
Feature: Vartheme BS5 - Accessibility - Short pager
  As a visitor
  I want to page through a long listing
  So that I can reach every item of it

  # Issue #3490701. A tag with more than ten posts has the short pager, which
  # stopped the page with an error 500.
  Scenario: Check that a listing with the short pager opens and shows its page number
    Given I am an anonymous user
    When I open the first tag page with a pager
    Then I should see "Page 1"
    And the page should have no serious accessibility violations
    When I click on the link with the title "Go to next page"
    And I wait until the page is loaded
    Then I should see "Page 2"
