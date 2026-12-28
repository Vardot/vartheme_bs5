# Tab Item

The name of one tab. Place it in the `items` slot of [Tabs](../tabs/README.md).

## Bootstrap reference

> [Bootstrap 5.3 Navs and tabs](https://getbootstrap.com/docs/5.3/components/navs-tabs/)

## What it does

- opens the [Tab Pane](../tab-pane/README.md) at the same position
- works as a plain link when it has a `url` and the Tabs have no Tab Panes

## Files

- `tab-item.component.yml`: component schema and props
- `tab-item.twig`: component template
- `README.md`: usage notes and examples
- `tab-item.mdx`: Storybook docs page
- `tab-item.stories.json`: Storybook story configuration
- `tab-item.stories.twig`: Storybook story templates

## Props overview

- `title`: name shown on the tab; required
- `url`: link of the tab, only for Tabs without Tab Panes
- `is_active`: open this tab first; defaults to `false`. When no tab is active, the first one is open.

## Available attributes

- `attributes`: attributes for the list item
- `link_attributes`: attributes for the button, or the link with a `url`

## Example

```twig
{{ include('vartheme_bs5:tab-item', {
  title: 'Opening hours',
  is_active: true,
}, with_context: false) }}
```

## Notes

- Its colors come from the Tabs around it.
