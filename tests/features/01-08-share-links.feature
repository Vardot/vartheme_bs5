@a11y @local @development @staging @production
Feature: Vartheme BS5 - Share links
  As a visitor who reads a blog post
  I want the share links to stay beside the text
  So that they never cover what comes below it

  Scenario: Check that the share links go along with the text and stop where it ends
    Given I am an anonymous user
      And I set the viewport size to 1440x900
     When I am on "/blog/community-behind-varbase-support-and-collaboration"
      And I scroll to the element ".webshare + section"
     Then the element ".webshare__list" should be displayed within a viewport
     When I scroll to the element ".view-display-id-related"
     Then the element ".webshare__list" should not be displayed within a viewport

  Scenario: Check that the share link for X carries the title of the page
    Given I am an anonymous user
     When I am on "/blog/community-behind-varbase-support-and-collaboration"
     Then the element ".webshare__item--x a" with the attribute "href" and the value containing "The%20Community%20Behind%20Varbase" should exist
