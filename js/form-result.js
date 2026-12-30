/**
 * @file
 * Shows the result of a sent form: the first error, or the confirmation.
 *
 * It gets the focus and stands in the middle of the window, after a new page and
 * after an AJAX answer.
 */

((Drupal, once) => {
  // The field of an error message, or the first one of a group of fields.
  const getField = (message) =>
    Array.from(
      message.parentElement.querySelectorAll('input, select, textarea'),
    ).find((field) => !field.disabled && field.getClientRects().length);

  Drupal.behaviors.varthemeBs5FormResult = {
    attach(context) {
      // An error that no field shows is a message: below the header of the page, or
      // at the start of an AJAX form.
      const message =
        context === document
          ? '[role="region"] > .alert-danger'
          : '.webform-ajax-form-wrapper [role="region"] > .alert';
      const result = once(
        'form-result',
        `${message}:not(.webform-message *), form .invalid-feedback, .webform-confirmation`,
        context,
      )[0];
      if (!result) {
        return;
      }

      // Webform first scrolls to the start of an AJAX form and focuses it.
      setTimeout(() => {
        if (window.jQuery) {
          window.jQuery('html, body').stop(true);
        }
        const field = result.matches('.invalid-feedback') && getField(result);
        if (!field) {
          result.tabIndex = -1;
        }
        (field || result).focus({ preventScroll: true });
        (field || result).scrollIntoView({ block: 'center' });
      });
    },
  };
})(Drupal, once);
