/**
 * @file
 * Keeps "Reset" disabled while no filter is chosen.
 */

((Drupal, once) => {
  Drupal.behaviors.varthemeBs5FilterReset = {
    attach(context) {
      once(
        'filter-reset',
        '.views-exposed-form [name="reset"]',
        context,
      ).forEach((reset) => {
        const { form } = reset;
        const update = () => {
          reset.disabled = !Array.from(
            form.querySelectorAll('select, input[type="text"]'),
          ).some(({ value }) => value && value !== 'All');
        };
        form.addEventListener('input', update);
        // The browser fills the fields again on the way back to the page.
        window.addEventListener('pageshow', update);
        update();
      });
    },
  };
})(Drupal, once);
