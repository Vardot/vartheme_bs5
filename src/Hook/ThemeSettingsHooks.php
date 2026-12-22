<?php

declare(strict_types=1);

namespace Drupal\vartheme_bs5\Hook;

use Drupal\Core\Extension\ThemeSettingsProvider;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\Hook\Attribute\Hook;
use Drupal\Core\Link;
use Drupal\Core\StringTranslation\StringTranslationTrait;
use Drupal\Core\Url;

/**
 * Adds the theme settings to the theme settings form.
 */
class ThemeSettingsHooks {

  use StringTranslationTrait;

  /**
   * Constructs a ThemeSettingsHooks object.
   */
  public function __construct(
    protected readonly ThemeSettingsProvider $themeSettings,
  ) {}

  /**
   * Implements hook_form_FORM_ID_alter().
   */
  #[Hook('form_system_theme_settings_alter')]
  public function formSystemThemeSettingsAlter(array &$form, FormStateInterface $form_state, $form_id = NULL): void {

    // General "alters" use a form id. Settings should not be set here. The only
    // thing useful about this is if you need to alter the form for the running
    // theme and *not* the theme setting.
    // @see http://drupal.org/node/943212
    if (isset($form_id)) {
      return;
    }

    // Bootstrap 5 Responsive containers options.
    $container_options = [
      '' => $this->t('- none -'),
      'no-container' => $this->t('No Container'),
      'container' => $this->t('Container'),
      'container-md' => $this->t('Container Medium'),
      'container-lg' => $this->t('Container Large'),
      'container-xl' => $this->t('Container Extra Large'),
      'container-xxl' => $this->t('Container Extra Extra Large'),
      'container-fluid' => $this->t('Container Fluid'),
    ];

    // Containers configurations.
    $form['containers'] = [
      '#type' => 'details',
      '#title' => $this->t('Containers'),
      '#collapsible' => TRUE,
      '#collapsed' => TRUE,
      '#description' => $this->t('Containers are a fundamental building block of Bootstrap that contain, pad, and align your content within a given device or viewport. Have a look at @containers_link.', [
        '@containers_link' => Link::fromTextAndUrl('Containers in the Bootstrap 5 documentation', Url::fromUri('https://getbootstrap.com/docs/5.3/layout/containers/#responsive-containers', ['absolute' => TRUE, 'fragment' => 'containers']))->toString(),
      ]),
    ];

    $vartheme_bs5_contained_regions = [
      'content' => $this->t('Content'),
      'header' => $this->t('Header'),
      'footer' => $this->t('Footer '),
    ];

    foreach ($vartheme_bs5_contained_regions as $contained_region_name => $contained_region_title) {
      $contained_region_container_setting_name = 'container_' . $contained_region_name;
      $contained_region_container_setting_title = $this->t('Container for') . ' ' . $contained_region_title . ' ' . $this->t('region');
      $form['containers'][$contained_region_container_setting_name] = [
        '#type' => 'select',
        '#title' => $contained_region_container_setting_title,
        '#default_value' => $this->themeSettings->getSetting($contained_region_container_setting_name) ?? 'container',
        '#options' => $container_options,
      ];
    }

    // Header configurations.
    $form['header'] = [
      '#type' => 'details',
      '#title' => $this->t('Header'),
      '#collapsible' => TRUE,
      '#collapsed' => TRUE,
    ];

    $form['header']['sticky_header'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('Sticky header'),
      '#description' => $this->t('Keep the header pinned to the top of the viewport as the page scrolls. When enabled, the header clears the Drupal admin toolbar and picks up a drop shadow once the page is scrolled.'),
      '#default_value' => $this->themeSettings->getSetting('sticky_header') ?? TRUE,
    ];

  }

}
