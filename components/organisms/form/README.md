# Form

Form component for vartheme_bs5.

## After sending

The library `vartheme_bs5/form-result` stands on every form of the theme. The first wrong
field, or the confirmation of a webform, gets the focus and stands in the middle of
the window, after a new page and after an AJAX answer. The errors stand at their
fields only: the theme sets `#disable_inline_form_errors_summary` for its forms,
and Varbase Components then leaves out the message that lists all of them.

Drupal checks a form, not the browser, so every wrong field shows its message at
once. `$settings['enable_html5_validation'] = TRUE;` in `settings.php` brings the
check of the browser back.

## Bootstrap reference

> [Bootstrap 5.3 — Forms overview](https://getbootstrap.com/docs/5.3/forms/overview/)

