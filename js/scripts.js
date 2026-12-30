/**
 * @file
 * Behaviors for the Vartheme BS5 theme.
 */

(function ($, Drupal, once) {
  Drupal.behaviors.varthemeBS5 = {
    attach() {
      // Vartheme JavaScript behaviors goes here.
    },
  };

  /**
   * Adds "(opens in a new tab)" to the name of a link, once.
   *
   * @param {HTMLAnchorElement} link
   *   The link.
   */
  function announceNewTab(link) {
    const notice = Drupal.t('(opens in a new tab)');
    const label = link.getAttribute('aria-label');

    // Skip a link that a component, an editor or a module announced already.
    const name = [
      label || link.textContent,
      ...Array.from(link.querySelectorAll('[aria-label]'), (part) =>
        part.getAttribute('aria-label'),
      ),
    ]
      .join(' ')
      .toLowerCase();
    const known = [notice, Drupal.t('new tab'), Drupal.t('new window')];
    if (known.some((words) => name.includes(words.toLowerCase()))) {
      return;
    }

    if (label) {
      link.setAttribute('aria-label', `${label} ${notice}`);
      return;
    }
    const hint = document.createElement('span');
    hint.className = 'visually-hidden';
    hint.dataset.newTabHint = '';
    hint.textContent = ` ${notice}`;
    link.appendChild(hint);
  }

  /**
   * Tells screen readers which links open in a new tab.
   *
   * Covers links no component renders: menus, rich text and blocks.
   */
  Drupal.behaviors.varthemeBS5NewTab = {
    attach(context) {
      // After all other behaviors, as a module may set the target.
      setTimeout(() => {
        once('vartheme-new-tab', 'a[href][target="_blank"]', context).forEach(
          announceNewTab,
        );
      });
    },
  };
})(window.jQuery, window.Drupal, window.once);
