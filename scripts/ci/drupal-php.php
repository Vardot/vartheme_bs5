<?php

/**
 * @file
 * Runs PHP code against a bootstrapped Drupal site, for CI without Drush.
 *
 * Usage: php scripts/ci/drupal-php.php <web-root> '<php code>'
 */

declare(strict_types=1);

use Drupal\Core\DrupalKernel;
use Symfony\Component\HttpFoundation\Request;

[, $root, $code] = $_SERVER['argv'] + [NULL, NULL, NULL];
if (!$root || $code === NULL || !is_file($root . '/autoload.php')) {
  fwrite(STDERR, "Usage: php drupal-php.php <web-root> '<php code>'\n");
  exit(2);
}

$root = realpath($root);
chdir($root);
$autoloader = require $root . '/autoload.php';
$request = Request::create('/', 'GET', [], [], [], [
  'SCRIPT_NAME' => '/index.php',
  'SCRIPT_FILENAME' => $root . '/index.php',
]);
$kernel = DrupalKernel::createFromRequest($request, $autoloader, 'prod');
$kernel->boot();
$kernel->preHandle($request);
\Drupal::requestStack()->push($request);

// phpcs:ignore Drupal.Functions.DiscouragedFunctions.Discouraged
eval($code);
