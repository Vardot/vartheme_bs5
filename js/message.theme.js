/**
 * @file
 * Gives a message that a script adds the look of the Alert component.
 */

((Drupal) => {
  const variants = { status: 'success', warning: 'warning', error: 'danger' };

  /**
   * Overrides the theme function of core for a message.
   *
   * @param {object} message
   *   The message object.
   * @param {string} message.text
   *   The message text.
   * @param {object} options
   *   The message context.
   * @param {string} options.type
   *   The message type.
   * @param {string} options.id
   *   ID of the message, for reference.
   *
   * @return {HTMLElement}
   *   A DOM Node.
   */
  Drupal.theme.message = ({ text }, { type, id }) => {
    const alert = document.createElement('div');
    alert.className = `alert alert-${variants[type] || 'info'} alert-dismissible my-3`;
    alert.setAttribute(
      'role',
      ['error', 'warning'].includes(type) ? 'alert' : 'status',
    );
    alert.setAttribute('aria-labelledby', `${id}-title`);
    alert.setAttribute('data-drupal-message-id', id);
    alert.setAttribute('data-drupal-message-type', type);
    alert.innerHTML = `
      <h2 id="${id}-title" class="visually-hidden">
        ${Drupal.Message.getMessageTypeLabels()[type]}
      </h2>
      ${text}`;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-close btn-sm';
    button.setAttribute('aria-label', Drupal.t('Close'));
    // The script that added the message can still remove it later.
    button.addEventListener('click', () => {
      alert.hidden = true;
    });
    alert.append(button);

    // The visitor can be far below the messages when a request fails.
    if (type === 'error') {
      setTimeout(() => alert.scrollIntoView({ block: 'center' }));
    }
    return alert;
  };
})(Drupal);
