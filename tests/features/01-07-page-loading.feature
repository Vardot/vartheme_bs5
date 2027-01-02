@a11y @local @development @staging @production
Feature: Vartheme BS5 - Page loading
  As a visitor with a slow connection
  I want a page to load only the files it needs
  So that I can read it soon

  Scenario: Check that the icon font loads only once
    Given I am an anonymous user
      And I start recording network requests
     When I am on the homepage
     Then a request to "bootstrap-icons.woff2" should have been made
      And no request to "bootstrap-icons.woff2?$" should have been made
