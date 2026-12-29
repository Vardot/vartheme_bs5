[![Varbase](https://raw.githubusercontent.com/Vardot/varbase/11.0.x/images/varbase-logo.png)](https://www.drupal.org/project/varbase)

# Vartheme BS5
[![pipeline status](https://git.drupalcode.org/project/vartheme_bs5/badges/5.1.x/pipeline.svg)](https://git.drupalcode.org/project/vartheme_bs5/-/pipelines)
[![Vartheme BS5](https://img.shields.io/badge/Vartheme%20BS5-5.0.0-0d6efc?labelColor=001d38&style=flat-square)](https://git.drupalcode.org/project/vartheme_bs5/-/pipelines?ref=5.0.0)
[![Automated Functional Testing](https://git.drupalcode.org/project/varbase_project/badges/11.0.x/pipeline.svg)](https://git.drupalcode.org/project/varbase_project/-/pipelines)

A Starterkit theme for Varbase websites.

**The 5.1.x line is for Drupal 12 only.** A Drupal 11 site moves to the `5.0.x` line
(Drupal `^11.4 || ^12`) first, updates core to Drupal 12, then moves to `5.1.x`.

A new generation of theming based on **Bootstrap 5**, **Single Directory Components (SDC)** with **Drupal**, and **UI Patterns** `~2.0`.


# Installation
Require the theme in a Drupal
```
composer require 'drupal/vartheme_bs5:5.1.x-dev'
```

## Content Security Policy
The footer Copy link runs through htmx `hx-on`, which uses eval. A site that enables a strict
Content Security Policy needs `'unsafe-eval'` in `script-src` for it to work.

## Email logo
`logo-email.png` is `logo.svg` as a 150×30 PNG, for HTML emails. Many email clients (Gmail,
Outlook) do not show SVG images, so a PNG is needed there. It keeps the site logo's displayed size
because the email template sets no width on the logo. Varbase Starter points the Easy Email Theme
logo at it.

## Right-to-left languages
Pages follow the direction of their language. Add a language such as Arabic at
Configuration > Regional and language > Languages, and its pages are drawn from right to left:
layout, spacing, arrows, sliders and tabs, with an Arabic font. There is nothing to switch on in
the theme. Place the core "Language switcher" block to let visitors change the language.

In custom SCSS write left and right as usual. The build turns them into the start and end of the
text, and mirrors what is left. Put `/* rtl:ignore */` before a declaration that must not turn.

## Compile custom styling
Uses [Webpack](https://webpack.js.org) to compile and
bundle SASS and JS.

#### Step 1

Make sure you have Node and npm installed.
You can read a guide on how to install node here:
https://docs.npmjs.com/getting-started/installing-node

If you prefer to use [Yarn](https://yarnpkg.com) instead of npm, install Yarn by
following the guide [here](https://yarnpkg.com/getting-started/install).

#### Step 2

Go to the root of the theme and run the following commands: `yarn install`.

#### Step 3
Initialize the theme with latest Bootstrap 5 version

```
yarn theme:init
```

#### Step 4

Run the following command to compile Sass

```
yarn theme:build
```

Run the following to build components for custom components
```
yarn components:build
```
