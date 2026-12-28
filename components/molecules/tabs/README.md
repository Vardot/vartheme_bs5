# Tabs

Shows one pane of content at a time, with Bootstrap tabs or pills. The names are [Tab Items](../tab-item/README.md), the content sits in [Tab Panes](../tab-pane/README.md).

## Bootstrap reference

> [Bootstrap 5.3 Navs and tabs](https://getbootstrap.com/docs/5.3/components/navs-tabs/)

## What it does

- pairs the first Tab Item with the first Tab Pane, the second with the second, and so on, with no ids to type
- opens the Tab Item marked as active, or else the first one
- switches with a click, the arrow keys, Home and End, also in right-to-left text
- shows every pane in the Drupal Canvas editor and without JavaScript
- works as a row of plain links when it has no Tab Panes

## Files

- `tabs.component.yml`: component schema, props and slots
- `tabs.twig`: component template
- `tabs.js`: pairs the items with the panes and starts Bootstrap's Tab
- `tabs.scss` / `tabs.css`: component styles
- `README.md`: usage notes and examples
- `tabs.mdx`: Storybook docs page
- `tabs.stories.json`: Storybook story configuration
- `tabs.stories.twig`: Storybook story templates

## Props overview

- `shape`: `tabs` or `pills`; defaults to `tabs`
- `active_bg`: fill of the open tab: `default`, `primary`, `secondary`, `tertiary`, `accent`, `success`, `danger`, `warning`, `info`, `light`, `dark`, `black` or `white`; defaults to `default`
- `border_color`: line under the tabs and frame of the open tab: `default` or `border-` with one of the colors above; defaults to `default`. Pills have no line.

## Slots

- `items`: one Tab Item for each tab
- `panes`: one Tab Pane for each Tab Item, in the same order

## Available attributes

- `attributes`: attributes for the wrapper
- `nav_attributes`: attributes for the list of tabs
- `content_attributes`: attributes for the wrapper of the panes

## Example

```twig
{% embed 'vartheme_bs5:tabs' with { shape: 'pills' } only %}
  {% block items %}
    {{ include('vartheme_bs5:tab-item', { title: 'Opening hours' }, with_context: false) }}
    {{ include('vartheme_bs5:tab-item', { title: 'Getting here' }, with_context: false) }}
  {% endblock %}
  {% block panes %}
    {% embed 'vartheme_bs5:tab-pane' only %}
      {% block content %}<p>Monday to Friday, 9:00 to 20:00.</p>{% endblock %}
    {% endembed %}
    {% embed 'vartheme_bs5:tab-pane' only %}
      {% block content %}<p>Trams 2 and 5 stop at Library Square.</p>{% endblock %}
    {% endembed %}
  {% endblock %}
{% endembed %}
```

A template can also pass the tabs as a list:

```twig
{{ include('vartheme_bs5:tabs', {
  items: [
    { title: 'Opening hours', body: { '#markup': '<p>Monday to Friday, 9:00 to 20:00.</p>' }, is_active: true },
    { title: 'Getting here', body: { '#markup': '<p>Trams 2 and 5 stop at Library Square.</p>' } }
  ]
}, with_context: false) }}
```

## Notes

- A Tab Item without a Tab Pane is grayed out. A Tab Pane without a Tab Item is always shown.
- The text of the open tab turns black or white, whichever is readable on its fill. The other names follow the background they sit on.
- The `light`, `tertiary` and `white` fills only stand out on a colored background.
- `tabs.js` sets the ids when the page loads. Do not link to them. Only a list can bring its own ids: `id` for the tab, `target` for its pane, `tabs_id` for the row of tabs.
