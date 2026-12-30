/**
 * @file
 * Shows the result of a sent form: the first error, or the confirmation.
 *
 * It gets the focus and stands in the middle of the window, after a new page and
 * after an AJAX answer.
 */

((Drupal, once) => {
  let groups = 0;

  // The field of an error message, or the first one of a group of fields.
  const getField = (message) =>
    Array.from(
      message.parentElement.querySelectorAll('input, select, textarea'),
    ).find((field) => !field.disabled && field.getClientRects().length);

  // A group of fields, such as a date with its time, can have one message for all.
  // Each wrong field names it, so a screen reader reads it.
  const nameMessage = (message) => {
    if (!message.id) {
      groups += 1;
      message.id = `form-error-${groups}`;
    }
    if (document.querySelector(`[aria-describedby~="${message.id}"]`)) {
      return;
    }
    message.parentElement
      .querySelectorAll('[aria-invalid="true"]')
      .forEach((field) => {
        const names = field.getAttribute('aria-describedby');
        field.setAttribute(
          'aria-describedby',
          names ? `${names} ${message.id}` : message.id,
        );
      });
  };

  // Opens the section, the accordion or the tab that hides a result.
  const reveal = (result) => {
    let opened = false;
    for (let box = result.parentElement; box; box = box.parentElement) {
      if (box.matches('details')) {
        box.open = true;
      } else if (
        box.matches('.collapse:not(.show), .tab-pane:not(.active)') &&
        !box.getClientRects().length
      ) {
        document.querySelector(`[data-bs-target="#${box.id}"]`)?.click();
        opened = true;
      }
    }
    return opened;
  };

  Drupal.behaviors.varthemeBs5FormResult = {
    attach(context) {
      // An error that no field shows is a message: below the header of the page, or
      // at the start of an AJAX form.
      const message =
        context === document
          ? '[data-drupal-messages] .alert-danger'
          : '.webform-ajax-form-wrapper [data-drupal-messages] .alert';
      const results = once(
        'form-result',
        `${message}:not(.webform-message *), form .invalid-feedback, .webform-confirmation`,
        context,
      );
      if (!results.length) {
        return;
      }
      const [result] = results;
      results
        .filter((item) => item.matches('.invalid-feedback'))
        .forEach(nameMessage);

      const show = () => {
        const field = result.matches('.invalid-feedback') && getField(result);
        if (!field) {
          result.tabIndex = -1;
        }
        (field || result).focus({ preventScroll: true });
        (field || result).scrollIntoView({ block: 'center' });
      };

      // Webform first scrolls to the start of an AJAX form and focuses it.
      setTimeout(() => {
        if (window.jQuery) {
          window.jQuery('html, body, .ui-dialog-content').stop(true);
        }
        // An accordion or a tab takes up to 0.35 seconds to open.
        setTimeout(show, results.map(reveal).includes(true) ? 400 : 0);
      });
    },
  };
})(Drupal, once);
