# Bootstrap Icon

A lightweight Bootstrap icon component that renders icons with Bootstrap Icons classes.

## Bootstrap reference

> [Bootstrap 5.3 — Bootstrap Icons](https://icons.getbootstrap.com/)

## Features

- Uses Bootstrap Icons classes such as `bi bi-arrow-right`
- Icon size input uses rem values
- Color uses Bootstrap utility class values directly
- Hidden from assistive technology (`aria-hidden="true"`): give an icon-only button or link its own label
- Clean Twig structure with logic prepared above the markup

## Available props

### Core
- `icon`: Bootstrap icon name
- `icon_size`: Bootstrap font size class, `fs-1` to `fs-6`; defaults to `fs-4`

### Style
- `color`: Bootstrap text utility class value
  - `text-body`
  - `text-primary`
  - `text-secondary`
  - `text-success`
  - `text-danger`
  - `text-warning`
  - `text-info`
  - `text-light`
  - `text-dark`
  - `text-muted`
  - `text-white`
  - `text-body-secondary`
  - `text-body-tertiary`
  - `text-primary-emphasis`
  - `text-secondary-emphasis`
  - `text-success-emphasis`
  - `text-danger-emphasis`
  - `text-warning-emphasis`
  - `text-info-emphasis`

## Example

```twig
{{ include('vartheme_bs5:bootstrap-icon', {
  icon: 'arrow-right',
  icon_size: 'fs-2',
  color: 'text-primary'
}, with_context: false) }}
```


## Icon size options

- Extra small → `fs-6`
- Small → `fs-5`
- Medium → `fs-4`
- Large → `fs-3`
- Extra large → `fs-2`
- Huge → `fs-1`
