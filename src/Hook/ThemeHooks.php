<?php

declare(strict_types=1);

namespace Drupal\vartheme_bs5\Hook;

use Drupal\Core\Config\ConfigFactoryInterface;
use Drupal\Core\Controller\TitleResolverInterface;
use Drupal\Core\Extension\ModuleHandlerInterface;
use Drupal\Core\Extension\ThemeExtensionList;
use Drupal\Core\Extension\ThemeSettingsProvider;
use Drupal\Core\Hook\Attribute\Hook;
use Drupal\Core\Language\LanguageInterface;
use Drupal\Core\Language\LanguageManagerInterface;
use Drupal\Core\Path\PathMatcherInterface;
use Drupal\Core\Render\Element;
use Drupal\Core\Routing\RouteMatchInterface;
use Drupal\Core\Session\AccountProxyInterface;
use Drupal\Core\StringTranslation\StringTranslationTrait;
use Drupal\Core\Url;
use Symfony\Component\HttpFoundation\RequestStack;

/**
 * Hook implementations for the theme.
 */
class ThemeHooks {

  use StringTranslationTrait;

  /**
   * Constructs a ThemeHooks object.
   */
  public function __construct(
    protected readonly ThemeExtensionList $themeList,
    protected readonly RequestStack $requestStack,
    protected readonly ConfigFactoryInterface $configFactory,
    protected readonly ThemeSettingsProvider $themeSettings,
    protected readonly PathMatcherInterface $pathMatcher,
    protected readonly AccountProxyInterface $currentUser,
    protected readonly ModuleHandlerInterface $moduleHandler,
    protected readonly LanguageManagerInterface $languageManager,
    protected readonly RouteMatchInterface $routeMatch,
    protected readonly TitleResolverInterface $titleResolver,
  ) {}

  /**
   * Implements hook_theme().
   */
  #[Hook('theme')]
  public function theme($existing, $type, $theme, $path): array {
    return [
      'media_oembed_iframe__remote_video__varbase_heroslider' => [
        'template' => 'media/media-oembed-iframe--remote-video--varbase-heroslider',
        'variables' => [
          'provider' => NULL,
          'media' => NULL,
          'base_path' => base_path(),
          'vartheme_bs5' => $this->themeList->getPath('vartheme_bs5'),
        ],
      ],
    ];
  }

  /**
   * Implements hook_preprocess_HOOK().
   */
  #[Hook('preprocess_media_oembed_iframe__remote_video__varbase_heroslider')]
  public function preprocessMediaOembedIframeRemoteVideoVarbaseHeroslider(array &$variables): void {
    // Send variables for the remote_video varbase heroslier oembed iframe.
    $query = $this->requestStack->getCurrentRequest()->query;
    $variables['type'] = $query->get('type');
    $variables['provider'] = $query->get('provider');
    $variables['view_mode'] = $query->get('view_mode');
    $variables['base_path'] = base_path();
    $variables['vartheme_bs5'] = $this->themeList->getPath('vartheme_bs5');
  }

  /**
   * Implements hook_library_info_alter().
   */
  #[Hook('library_info_alter')]
  public function libraryInfoAlter(array &$libraries, $module): void {
    if ($module === 'sitewide_alert' && isset($libraries['init'])) {
      // Add the dependency only if it's not already present.
      if (!in_array('core/components.vartheme_bs5--alert', $libraries['init']['dependencies'])) {
        $libraries['init']['dependencies'][] = 'core/components.vartheme_bs5--alert';
      }
      unset($libraries['init']['css']);
    }

    // Load components root and styles for CKEditor5 styles.
    if ($module === 'ckeditor5' && isset($libraries['internal.drupal.ckeditor5.stylesheets'])) {
      $libraries['internal.drupal.ckeditor5.stylesheets']['dependencies'][] = 'vartheme_bs5/ckeditor5-root';
      $libraries['internal.drupal.ckeditor5.stylesheets']['dependencies'][] = 'vartheme_bs5/ckeditor5-styles';
    }

    // Replace the Popper.js library file from the Responsive Theme preview module.
    // Vartheme BS5 need a different version which still
    // works for the Responsive Theme preview module.
    if ($module === 'responsive_preview'
      && isset($libraries['drupal.responsive-preview'])
      && isset($libraries['drupal.responsive-preview']['js'])
      && isset($libraries['drupal.responsive-preview']['js']['js/popperjs/popper.min.js'])) {

      unset($libraries['drupal.responsive-preview']['js']['js/popperjs/popper.min.js']);
      $libraries['drupal.responsive-preview']['dependencies'][] = 'vartheme_bs5/popper-script';
    }
  }

  /**
   * Implements hook_preprocess_HOOK().
   */
  #[Hook('preprocess_field')]
  public function preprocessField(array &$variables): void {
    $ckeditor5_fields = [
      'text_with_summary',
      'text_long',
    ];

    // Check if the field type is in the list of CKEditor5 fields.
    if (in_array($variables['field_type'], $ckeditor5_fields)) {
      // Attach the library to the field.
      $variables['#attached']['library'][] = 'vartheme_bs5/ckeditor5-styles';
    }
  }

  /**
   * Implements hook_preprocess().
   */
  #[Hook('preprocess_menu')]
  public function preprocessMenu(array &$variables, $hook, $info): void {
    // Checks the nested level of a menu.
    $this->processMenuLevel($variables['items']);
  }

  /**
   * Add menu_link_level to menus.
   */
  protected function processMenuLevel(&$menu_items, $menu_level = 1): void {
    foreach ($menu_items as &$menu_item) {
      // Set the menu level for the current item.
      $menu_item['menu_link_level'] = $menu_level;

      // If there are child items, process them recursively.
      if (!empty($menu_item['below'])) {
        $this->processMenuLevel($menu_item['below'], $menu_level + 1);
      }
    }
  }

  /**
   * Implements hook_preprocess_HOOK() for canvas_page_variant.
   */
  #[Hook('preprocess_canvas_page_variant')]
  public function preprocessCanvasPageVariant(array &$variables): void {
    // Drupal Canvas prints the messages above the page, before the header. They
    // go to the start of the content, where a page without Canvas has them.
    $messages = $variables['content']['messages'] ?? NULL;
    $tree = $variables['content']['content'] ?? NULL;
    if (!$messages || !is_array($tree)) {
      return;
    }
    foreach (Element::children($tree) as $root) {
      if ($this->addMessages($tree[$root], $messages)) {
        $variables['content']['content'] = $tree;
        unset($variables['content']['messages']);
        return;
      }
    }
  }

  /**
   * Adds the messages to the component that holds the content of the page.
   *
   * @return bool
   *   TRUE if one of the components, or one in their slots, holds the content.
   */
  protected function addMessages(array &$components, array $messages): bool {
    foreach (Element::children($components) as $uuid) {
      if (!is_array($components[$uuid]['#component'] ?? NULL)) {
        continue;
      }
      $component = &$components[$uuid]['#component'];
      if (($component['#theme'] ?? '') === 'page' && isset($component['content'])) {
        $component['content'] = ['messages' => $messages] + $component['content'];
        return TRUE;
      }
      // A page template made in Drupal Canvas can have the content without the
      // page template of the theme.
      if (isset($component['main_content'])) {
        $component['main_content'] = [
          'messages' => [
            '#type' => 'container',
            '#attributes' => ['class' => ['container']],
            'messages' => $messages,
          ],
          'content' => $component['main_content'],
        ];
        return TRUE;
      }
      foreach (array_keys($component['#slots'] ?? []) as $slot) {
        if (is_array($component['#slots'][$slot]) && $this->addMessages($component['#slots'][$slot], $messages)) {
          return TRUE;
        }
      }
    }
    return FALSE;
  }

  /**
   * Implements hook_preprocess_page().
   */
  #[Hook('preprocess_page')]
  public function preprocessPage(array &$variables): void {
    // Add the print logo.
    $variables['logo_print'] = $this->requestStack->getCurrentRequest()->getBaseUrl() . '/' . $this->themeList->getPath('vartheme_bs5') . '/logo-print.png';

    // Add the white logo.
    $variables['logo_white'] = $this->requestStack->getCurrentRequest()->getBaseUrl() . '/' . $this->themeList->getPath('vartheme_bs5') . '/logo-white.svg';

    // Add the site name and slogan.
    $variables['site_name'] = $this->configFactory->get('system.site')->get('name');
    $variables['site_slogan'] = $this->configFactory->get('system.site')->get('slogan');

    $vartheme_bs5_contained_regions = [
      'container_header',
      'container_content',
      'container_footer',
    ];

    foreach ($vartheme_bs5_contained_regions as $contained_region) {
      $theme_settings_for_contained_region = $this->themeSettings->getSetting($contained_region);
      if (isset($theme_settings_for_contained_region)
        && $theme_settings_for_contained_region !== '') {
        $variables[$contained_region] = $theme_settings_for_contained_region;
      }
    }

    // Messages are as wide as the content.
    $messages = $variables['page']['content']['messages'] ?? [];
    if (($messages['#type'] ?? '') === 'status_messages' && empty($variables['container_content'])) {
      $variables['page']['content']['messages'] = [
        '#type' => 'container',
        '#weight' => -1000,
        '#attributes' => ['class' => ['container']],
        'messages' => $messages,
      ];
    }

    // Pages that are not built in Drupal Canvas have no title of their own. The
    // page component prints this one when the content comes without an h1.
    $routes_without_title = [
      'entity.taxonomy_term.canonical',
      'entity.webform.canonical',
      'entity.webform.confirmation',
      'system.401',
      'system.403',
      'system.404',
    ];
    $route_name = (string) $this->routeMatch->getRouteName();
    if (in_array($route_name, $routes_without_title, TRUE) || str_starts_with($route_name, 'view.')) {
      $title = $this->titleResolver->getTitle($this->requestStack->getCurrentRequest(), $this->routeMatch->getRouteObject());
      if ($title) {
        $variables['page_title'] = [
          '#type' => 'page_title',
          '#title' => $title,
        ];
      }
    }

  }

  /**
   * Implements hook_preprocess_page_title().
   */
  #[Hook('preprocess_page_title')]
  public function preprocessPageTitle(array &$variables): void {

    // Hide page title for the front page and let screen readers only see it.
    if ($this->pathMatcher->isFrontPage()) {
      $variables['title_attributes']['class'][] = 'visually-hidden';
    }
  }

  /**
   * Implements hook_preprocess_html().
   */
  #[Hook('preprocess_html')]
  public function preprocessHtml(array &$variables): void {

    // The path for Vartheme BS5 theme in variables.
    $variables['vartheme_bs5_path'] = $this->requestStack->getCurrentRequest()->getSchemeAndHttpHost() . $this->requestStack->getCurrentRequest()->getBaseUrl() . '/' . $this->themeList->getPath('vartheme_bs5');

    // Sticky header toggle (theme setting, defaults to enabled). Attach the
    // sticky-header library (its own styles + behavior) only when enabled, so
    // nothing loads when the feature is off.
    if ($this->themeSettings->getSetting('sticky_header') ?? TRUE) {
      $variables['#attached']['library'][] = 'vartheme_bs5/sticky-header';
    }

  }

  /**
   * Implements hook_form_alter().
   */
  #[Hook('form_alter')]
  public function formAlter(array &$form, $form_state, $form_id): void {

    // The errors stand at their fields. Varbase Components leaves out the
    // message that lists all of them above the page.
    $form['#disable_inline_form_errors_summary'] = TRUE;
    $form['#attached']['library'][] = 'vartheme_bs5/form-result';

    // Have a default style for moderation entity form.
    if ($form_id == 'content_moderation_entity_moderation_form') {
      $form['#attributes']['class'][] = 'card card-body bg-light mb-3';
    }

    // Have a default style for the moderation status in the layout editing node pages.
    if ((preg_match('/^node_.*._layout_builder_form$/', $form_id)
      && isset($form['moderation_state']))) {
      $form['moderation_state']['#attributes']['class'][] = 'card card-body bg-light mb-3';
      $form['#attached']['library'][] = 'vartheme_bs5/content_moderation';
    }

    // A new keyword or another date on the search page keeps the ticked filters.
    // They stand in the "f" parameter of the address, which the forms leave out.
    if ($form_id === 'views_exposed_form'
      && in_array($form['#id'] ?? '', ['views-exposed-form-search-results-block', 'views-exposed-form-search-date-block'], TRUE)) {
      $form['#cache']['contexts'][] = 'url.query_args:f';
      $filters = $this->requestStack->getCurrentRequest()->query->all()['f'] ?? [];
      foreach (is_array($filters) ? array_filter($filters, 'is_string') : [] as $key => $filter) {
        $form["filter_$key"] = [
          '#type' => 'html_tag',
          '#tag' => 'input',
          '#attributes' => [
            'type' => 'hidden',
            'name' => "f[$key]",
            'value' => $filter,
          ],
        ];
      }
    }

    // Blog exposed filter row.
    // Search-by placeholder + label-hide are config-driven (BEF advanced settings
    // in views.view.blog). Only the select empty-option labels need a form alter,
    // since Views/BEF expose no config for the "- Any -" option text.
    if ($form_id === 'views_exposed_form' && ($form['#id'] ?? '') === 'views-exposed-form-blog-all') {
      if (isset($form['type']['#options']['All'])) {
        $form['type']['#options']['All'] = $this->t('Select type');
      }
      if (isset($form['industry']['#options']['All'])) {
        $form['industry']['#options']['All'] = $this->t('Select industry');
      }
      $form['#attached']['library'][] = 'vartheme_bs5/filter-reset';
    }
  }

  /**
   * Implements hook_preprocess_HOOK() for the fields of a form.
   *
   * Names the message of a wrong field, so a screen reader reads it.
   */
  #[Hook('preprocess_input')]
  #[Hook('preprocess_select')]
  #[Hook('preprocess_textarea')]
  public function preprocessFieldError(array &$variables): void {
    $element = $variables['element'];
    if (!empty($element['#errors']) && empty($element['#error_no_message']) && in_array('form_element', $element['#theme_wrappers'] ?? [], TRUE)
      && $this->moduleHandler->moduleExists('inline_form_errors')) {
      $variables['attributes']['aria-describedby'] = trim(($variables['attributes']['aria-describedby'] ?? '') . ' ' . $element['#id'] . '--error-message');
    }
  }

  /**
   * Implements hook_preprocess_user().
   */
  #[Hook('preprocess_user')]
  public function preprocessUser(array &$variables): void {
    $user = $variables['user'] ?? NULL;
    if (!$user || !$user->id()) {
      return;
    }
    if (!$user->access('update')) {
      return;
    }
    // On the owner's own profile, the Profile details card (the
    // varbase_user_profile_details ECA model) carries the picture, the member
    // for time and these actions, so do not print them twice. The card's field
    // varies by user, which keeps this cached per user.
    if (isset($variables['elements']['eca_render__varbase_user_profile_details']) && $user->id() == $this->currentUser->id()) {
      unset($variables['content']['user_picture'], $variables['content']['member_for']);
      return;
    }
    $variables['user_actions'] = [
      'edit' => [
        '#type' => 'link',
        '#title' => $this->t('Edit profile'),
        '#url' => Url::fromRoute('entity.user.edit_form', ['user' => $user->id()]),
        '#attributes' => ['class' => ['btn', 'btn-primary', 'user__action-edit']],
      ],
      'logout' => [
        '#type' => 'link',
        '#title' => $this->t('Log out'),
        '#url' => Url::fromRoute('user.logout'),
        '#attributes' => ['class' => ['btn', 'btn-secondary', 'user__action-logout', 'ms-2']],
      ],
    ];
  }

  /**
   * Implements hook_preprocess_login_with().
   */
  #[Hook('preprocess_login_with')]
  public function preprocessLoginWith(array &$variables): void {

    // Check if the Social Auth module exists and social networks are set.
    if (!$this->moduleHandler->moduleExists('social_auth') || empty($variables['networks'])) {
      return;
    }

    if (is_array($variables['networks']) && $variables['networks'] > 0) {
      foreach ($variables['networks'] as $id => $network) {
        $network_definition = $network->getPluginDefinition();
        if (isset($network_definition['img_path'])) {
          $theme_path = $this->themeList->getPath('vartheme_bs5');
          $network_img_path_in_vartheme = $theme_path . '/images/social_auth/' . $network_definition['provider'] . '/' . $network_definition['img_path'];

          if (file_exists(DRUPAL_ROOT . '/' . $network_img_path_in_vartheme)) {
            $variables['custom_networks'][$id] = [
              'img_path' => $network_img_path_in_vartheme,
            ];
          }
        }
      }
    }
  }

  /**
   * Implements hook_preprocess_region().
   */
  #[Hook('preprocess_region')]
  public function preprocessRegion(array &$variables): void {
    $isFront = $this->pathMatcher->isFrontPage();
    if ($isFront && $variables["region"] === "header") {
      $variables["is_front"] = $isFront;
    }
  }

  /**
   * Implements hook_preprocess().
   */
  #[Hook('preprocess')]
  public function preprocess(array &$variables, $hook, $info): void {
    $language = $this->languageManager->getCurrentLanguage(LanguageInterface::TYPE_CONTENT);
    $language_direction = $language->getDirection();
    $variables['lang_dir'] = $language_direction;
  }

  /**
   * Implements hook_preprocess_HOOK() for links__language_block.
   */
  #[Hook('preprocess_links__language_block')]
  public function preprocessLinksLanguageBlock(array &$variables): void {
    // Each link names its language in that language, so mark it (WCAG 3.1.2).
    foreach ($variables['links'] as $langcode => &$item) {
      if (isset($item['link']['#type'])) {
        $item['link']['#options']['attributes']['lang'] = $langcode;
        $item['link']['#options']['attributes']['class'][] = 'language-switcher__link';
      }
    }
  }

  /**
   * Implements hook_preprocess_HOOK() for facets_item_list.
   */
  #[Hook('preprocess_facets_item_list')]
  public function preprocessFacetsItemList(array &$variables): void {
    // Facet lists align with the heading above them.
    $variables['attributes']['class'][] = 'list-unstyled';
    $variables['attributes']['class'][] = 'ps-0';
  }

}
