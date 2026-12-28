/**
 * @file
 * Tabs behavior.
 *
 * Pairs each Tab Item with the Tab Pane at the same position. Bootstrap's Tab
 * does the rest: switching, roles, `aria-selected` and the arrow keys.
 */
((Drupal, once) => {
  let sets = 0;

  // The preview iframe's host element carries `data-canvas-preview`.
  const inCanvasEditor = () => {
    try {
      return Boolean(
        window.frameElement && 'canvasPreview' in window.frameElement.dataset,
      );
    } catch (e) {
      return false;
    }
  };

  // Bootstrap moves forward on ArrowRight, also where the next tab is on the
  // left. Swap the two keys in right-to-left text.
  const swapArrows = (event) => {
    const key = { ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft' }[event.key];
    if (
      key &&
      event.isTrusted &&
      window.getComputedStyle(event.currentTarget).direction === 'rtl'
    ) {
      event.preventDefault();
      event.stopPropagation();
      event.target.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
    }
  };

  Drupal.behaviors.varthemeBs5Tabs = {
    attach(context) {
      once('vartheme-bs5-tabs', '.tabs', context).forEach((root) => {
        const nav = root.querySelector(':scope > .nav');
        const links = [
          ...root.querySelectorAll(':scope > .nav > .nav-item > .nav-link'),
        ];
        const panes = [
          ...root.querySelectorAll(':scope > .tab-content > .tab-pane'),
        ];

        // Every pane stays open in the editor, so all content can be edited.
        root.classList.toggle('tabs--all-panes', inCanvasEditor());

        // A pane without a tab stays open, so its content is not lost.
        panes
          .slice(links.length)
          .forEach((pane) => pane.classList.add('active', 'show'));

        // Without panes the tabs are plain links.
        if (!links.length || !panes.length) {
          return;
        }

        sets += 1;
        const open = Math.max(
          0,
          links
            .slice(0, panes.length)
            .findIndex((link) => link.classList.contains('active')),
        );

        links.forEach((link, index) => {
          const pane = panes[index];
          link.classList.toggle('active', index === open);
          link.removeAttribute('aria-current');

          // A tab without a pane has nothing to open.
          if (!pane) {
            link.classList.add('disabled');
            link.setAttribute('aria-disabled', 'true');
            return;
          }

          pane.id = pane.id || `tabs-${sets}-pane-${index + 1}`;
          pane.tabIndex = 0;
          pane.dataset.tabName = link.textContent.trim();
          pane.classList.toggle('active', index === open);
          pane.classList.toggle('show', index === open);

          link.id = link.id || `${pane.id}-tab`;
          link.dataset.bsToggle = 'tab';
          link.dataset.bsTarget = `#${pane.id}`;
          link.setAttribute('aria-controls', pane.id);
        });

        nav.addEventListener('keydown', swapArrows, true);

        // Bootstrap only starts the tabs it finds when the page loads.
        const { Tab } = window;
        if (typeof Tab === 'function') {
          Tab.getOrCreateInstance(links[open]);
        }
      });
    },
  };
})(Drupal, once);
