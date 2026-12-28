'use strict';

// The pages of the tags are in no menu, and only a tag with many items has the
// short pager. The number of that tag depends on the content of the site.

const assert = require('assert');
const { When } = require('@cucumber/cucumber');

/**
 * Open the tag pages one by one, and stay on the first one with a pager.
 *
 * Example #1: When I open the first tag page with a pager
 */
When(/^(?:I |we )*open the first tag page with a pager$/, { timeout: 180000 }, async function () {
  const base = this.launchUrl.replace(/\/$/, '');
  for (let id = 1; id <= 200; id += 1) {
    const address = `${base}/taxonomy/term/${id}`;
    const response = await this.page.goto(address, { waitUntil: 'load' });
    if (response.status() === 404) break;
    assert.strictEqual(response.status(), 200, `${address} answers ${response.status()}.`);
    if (await this.page.locator('.pagination a[rel="next"]').count()) return;
  }
  assert.fail('No tag page has a pager.');
});
