# Tab Pane

The content of one tab. Place it in the `panes` slot of [Tabs](../tabs/README.md).

## Bootstrap reference

> [Bootstrap 5.3 Navs and tabs](https://getbootstrap.com/docs/5.3/components/navs-tabs/#javascript-behavior)

## What it does

- holds any components for the [Tab Item](../tab-item/README.md) at the same position
- stays visible in the Drupal Canvas editor, under the name of its tab

## Files

- `tab-pane.component.yml`: component schema and slot
- `tab-pane.twig`: component template
- `README.md`: usage notes and examples
- `tab-pane.mdx`: Storybook docs page
- `tab-pane.stories.json`: Storybook story configuration
- `tab-pane.stories.twig`: Storybook story templates

## Props overview

This component has no props.

## Slots

- `content`: text, images, buttons or any other component

## Available attributes

- `attributes`: attributes for the pane

## Example

```twig
{% embed 'vartheme_bs5:tab-pane' only %}
  {% block content %}
    <p>Monday to Friday, 9:00 to 20:00.</p>
  {% endblock %}
{% endembed %}
```

## Notes

- Which pane is open is set on the Tab Item, not here.
