(function (Drupal, once) {
  /**
   * Ensure Bootstrap accordion/collapse works inside Drupal Canvas and SDC renders.
   * Some previews render markup after the Bootstrap Data API listeners are registered;
   * this behavior safely instantiates Collapse for each target without auto-toggling.
   */
  Drupal.behaviors.varthemeBs5Accordion = {
    attach(context) {
      // Collapse constructor is exposed globally by Bootstrap's collapse.js UMD build.
      const { Collapse } = window;
      if (typeof Collapse !== 'function') {
        return;
      }

      once('varthemeBs5Accordion', '.accordion', context).forEach(
        function (accordionEl) {
          accordionEl
            .querySelectorAll('[data-bs-toggle="collapse"]')
            .forEach(function (btn) {
              const targetSel =
                btn.getAttribute('data-bs-target') || btn.getAttribute('href');
              if (!targetSel) {
                return;
              }
              // data-bs-target is usually like "#collapse-123".
              const target =
                accordionEl.querySelector(targetSel) ||
                document.querySelector(targetSel);
              if (!target) {
                return;
              }
              // Items in the slot are rendered without their container. They
              // learn here that opening one closes the others.
              const container = target.closest('.accordion');
              if (
                container?.hasAttribute('data-accordion-single') &&
                target.matches(
                  '.accordion-item:not(.collapse) > .accordion-collapse:not([data-bs-parent])',
                )
              ) {
                target.setAttribute('data-bs-parent', `#${container.id}`);
              }
              try {
                // Create instance if not already present. Prevent auto-toggle on attach.
                Collapse.getOrCreateInstance(target, { toggle: false });
              } catch (e) {
                // No-op: avoid breaking page if Bootstrap internals change.
              }
            });
        },
      );
    },
  };
})(Drupal, once);
