@a11y @local @development @staging @production
Feature: Vartheme BS5 - Accessibility - Rule regressions
  As a maintainer of the theme
  I want the accessibility rules the theme already satisfies pinned by name
  So that a rule that passes today cannot quietly start failing tomorrow

  Scenario Outline: Check the pinned accessibility rules on <path>
    Given I am an anonymous user
    When I go to "<path>"
    Then the page should pass the accessibility rules "heading-order, landmark-one-main, landmark-unique, region, label, link-name, button-name, image-alt, duplicate-id-aria, html-has-lang, document-title, meta-viewport, aria-valid-attr-value, aria-required-children, aria-required-parent, list, listitem"

    Examples:
      | path                                                     |
      | /                                                        |
      | /features                                                |
      | /about-varbase                                           |
      | /contact-us                                              |
      | /blog                                                    |
      | /blog/community-behind-varbase-support-and-collaboration |
      | /search                                                  |
      | /user/login                                              |
      | /vartheme-bs5-page-that-does-not-exist                   |

  Scenario Outline: Check the color contrast rule on <path>
    Given I am an anonymous user
    When I go to "<path>"
    Then the page should not violate the accessibility rule "color-contrast"

    Examples:
      | path                                                     |
      | /                                                        |
      | /blog/community-behind-varbase-support-and-collaboration |
      | /search                                                  |
      | /user/login                                              |

  Scenario Outline: Check the level one heading rule on <path>
    Given I am an anonymous user
    When I go to "<path>"
    Then the page should not violate the accessibility rule "page-has-heading-one"

    Examples:
      | path                                                     |
      | /                                                        |
      | /features                                                |
      | /about-varbase                                           |
      | /contact-us                                              |
      | /blog                                                    |
      | /blog/community-behind-varbase-support-and-collaboration |
      | /search                                                  |
      | /user/login                                              |
      | /vartheme-bs5-page-that-does-not-exist                   |

  # A name such as "Won&#039;t" is read out code by code.
  Scenario Outline: Check that no name holds character codes on <path>
    Given I am an anonymous user
    When I go to "<path>"
    Then "[aria-label]" should be attached
     And "[aria-label*='&amp;'], [aria-label*='&#']" should have a count of 0

    Examples:
      | path    |
      | /       |
      | /blog   |
      | /search |

  # An icon font glyph is a character: a screen reader reads it out unless the
  # icon is hidden from it.
  Scenario Outline: Check that every icon is hidden from screen readers on <path>
    Given I am an anonymous user
    When I go to "<path>"
    Then "i.bi" should be attached
    And "i.bi:not([aria-hidden='true'], [aria-hidden='true'] *)" should have a count of 0
    And "a.bi" should be attached
    And "a.bi:not([aria-label])" should have a count of 0

    Examples:
      | path        |
      | /           |
      | /features   |
      | /contact-us |
      | /blog       |
      | /search     |
