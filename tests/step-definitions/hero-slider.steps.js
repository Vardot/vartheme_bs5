'use strict';

// Steps for the Hero Slider component.

const assert = require('assert');
const { Then } = require('@cucumber/cucumber');

/**
 * Assert the image of every slide fills the slide, and its button is inside it.
 *
 * Example #1: Then every slide should show its image and its button in full
 */
Then(/^every slide should show its image and its button in full$/, async function () {
  const slides = this.page.locator('.hero-slider [data-hero-layout="overlay"]');
  await slides.first().waitFor();
  const faults = await slides.evaluateAll((items) =>
    items.flatMap((item, index) => {
      // Only one slide is on display, so show each one while it is measured.
      item.style.display = 'block';
      const slide = item.querySelector('.hero-slider__item');
      const area = slide.getBoundingClientRect();
      const image = slide.querySelector('figure img').getBoundingClientRect();
      const button = [...slide.querySelectorAll('a')].pop().getBoundingClientRect();
      item.style.display = '';
      const found = [];
      if (Math.abs(image.height - area.height) > 1) {
        found.push(`slide ${index + 1}: the image is ${image.height}px high, the slide ${area.height}px`);
      }
      if (button.bottom > area.bottom) {
        found.push(`slide ${index + 1}: the button ends ${button.bottom - area.bottom}px below the slide`);
      }
      return found;
    }),
  );
  assert.deepStrictEqual(faults, [], faults.join('\n'));
});
