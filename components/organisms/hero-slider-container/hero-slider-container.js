/**
 * Hero Slider enhancements (Canvas/SDC-safe)
 *
 * Fixes / features:
 * - Ensure only one .carousel-item is active per carousel.
 * - Build indicators dynamically (Canvas slot content prevents counting in Twig).
 * - Track active slide layout (overlay/start/end/none) on the carousel element.
 *   This enables CSS to reposition nav on responsive for per-slide overrides.
 * - Optional play/pause toggle support.
 * - Show every slide in the Drupal Canvas editor, where nothing moves.
 */
(function (Drupal, once) {
  function trim(str) {
    return String(str || '').trim();
  }

  function qsa(root, sel) {
    return Array.prototype.slice.call(root.querySelectorAll(sel));
  }

  // Canvas can wrap nested components with extra DOM elements.
  // Bootstrap Carousel expects `.carousel-item` to be DIRECT children of `.carousel-inner`.
  // If wrapped, the slider can fail to initialize properly.
  function flattenCarouselItems(carouselEl) {
    const inner = carouselEl.querySelector('.carousel-inner');
    if (!inner) return;

    const nestedItems = qsa(inner, '.carousel-item');
    for (let i = 0; i < nestedItems.length; i++) {
      if (nestedItems[i].parentElement !== inner) {
        inner.appendChild(nestedItems[i]);
      }
    }
  }

  function ensureSingleActive(carouselEl) {
    const items = qsa(carouselEl, '.carousel-item');
    if (!items.length) return;

    const active = qsa(carouselEl, '.carousel-item.active');
    if (active.length === 0) {
      items[0].classList.add('active');
      return;
    }
    for (let i = 1; i < active.length; i++) {
      active[i].classList.remove('active');
    }
  }

  function getActiveIndex(carouselEl) {
    const items = qsa(carouselEl, '.carousel-item');
    for (let i = 0; i < items.length; i++) {
      if (items[i].classList.contains('active')) return i;
    }
    return 0;
  }

  function setActiveLayout(carouselEl) {
    const active = carouselEl.querySelector('.carousel-item.active');
    let layout =
      (active && active.getAttribute('data-hero-layout')) ||
      carouselEl.getAttribute('data-hero-media-position') ||
      'overlay';
    // Normalize common aliases.
    layout = trim(layout).toLowerCase();
    if (layout === 'no_media' || layout === 'no-media' || layout === 'nomedia')
      layout = 'none';
    if (!layout) layout = 'overlay';
    carouselEl.setAttribute('data-hero-active-layout', layout);

    // Overlay: controls/indicators should be white by default.
    // Preserve whatever the theme set as the "default" controller color for non-overlay slides.
    try {
      if (!carouselEl.__heroDefaultControllerColor) {
        const computed = window
          .getComputedStyle(carouselEl)
          .getPropertyValue('--hero-controller-color');
        carouselEl.__heroDefaultControllerColor = trim(computed);
      }
      if (layout === 'overlay') {
        carouselEl.style.setProperty('--hero-controller-color', '#fff');
      } else if (carouselEl.__heroDefaultControllerColor) {
        carouselEl.style.setProperty(
          '--hero-controller-color',
          carouselEl.__heroDefaultControllerColor,
        );
      }
    } catch (e) {
      // ignore
    }

    // Position nav under the correct content column based on the ACTIVE slide layout.
    const navCol = carouselEl.querySelector('[data-hero-nav-col]');
    if (navCol) {
      if (layout === 'start') {
        navCol.className =
          'col-12 col-lg-6 offset-lg-6 hero-slider__nav-col--offset';
      } else {
        navCol.className = 'col-12 col-lg-6';
      }
    }
  }

  function buildIndicators(carouselEl, indicatorsEl) {
    if (!indicatorsEl) return;
    const items = qsa(carouselEl, '.carousel-item');
    if (!items.length) return;

    const id = carouselEl.getAttribute('id');
    if (!id) return;

    // Clear existing (defensive against re-renders).
    indicatorsEl.innerHTML = '';

    const activeIndex = getActiveIndex(carouselEl);
    for (let i = 0; i < items.length; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-bs-target', `#${id}`);
      btn.setAttribute('data-bs-slide-to', String(i));
      btn.setAttribute(
        'aria-label',
        Drupal.t('Slide @number', { '@number': i + 1 }),
      );
      if (i === activeIndex) {
        btn.classList.add('active');
        btn.setAttribute('aria-current', 'true');
      }
      indicatorsEl.appendChild(btn);
    }
  }

  function syncIndicators(carouselEl, indicatorsEl) {
    if (!indicatorsEl) return;
    const buttons = qsa(indicatorsEl, 'button[data-bs-slide-to]');
    if (!buttons.length) return;

    const activeIndex = getActiveIndex(carouselEl);
    for (let i = 0; i < buttons.length; i++) {
      if (i === activeIndex) {
        buttons[i].classList.add('active');
        buttons[i].setAttribute('aria-current', 'true');
      } else {
        buttons[i].classList.remove('active');
        buttons[i].removeAttribute('aria-current');
      }
    }
  }

  function initPauseToggle(carouselEl) {
    const toggle = carouselEl.querySelector('[data-hero-toggle="pause"]');
    if (!toggle) return;

    let paused = toggle.getAttribute('data-paused') === 'true';

    // With `ride`, Bootstrap starts again by itself: when the pointer leaves,
    // after a swipe and after a click on an arrow.
    function run(on) {
      if (!window.Carousel) return;
      const instance = window.Carousel.getOrCreateInstance(carouselEl);
      instance._config.ride = on ? 'carousel' : false;
      if (on) instance.cycle();
      else instance.pause();
    }

    function setPaused(value) {
      paused = value;
      toggle.setAttribute('data-paused', paused ? 'true' : 'false');
      toggle.setAttribute(
        'aria-label',
        paused ? Drupal.t('Play') : Drupal.t('Pause'),
      );
      run(!paused);
    }

    toggle.addEventListener('click', () => setPaused(!paused));

    // The slides wait while somebody uses them with the keyboard.
    carouselEl.addEventListener('focusin', (event) => {
      if (event.target.matches(':focus-visible')) run(false);
    });
    carouselEl.addEventListener('focusout', (event) => {
      if (!paused && !carouselEl.contains(event.relatedTarget)) run(true);
    });

    // Nothing moves by itself for people who asked their system for that.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPaused(true);
    }
  }

  // The preview iframe's host element carries `data-canvas-preview`.
  function inCanvasEditor() {
    try {
      return Boolean(
        window.frameElement && 'canvasPreview' in window.frameElement.dataset,
      );
    } catch (e) {
      return false;
    }
  }

  // In the editor nothing moves, and every slide shows, so all of them can be
  // selected and edited.
  function initEditor(carouselEl) {
    carouselEl.classList.add('hero-slider--all-slides');
    carouselEl.removeAttribute('data-bs-ride');
    ensureSingleActive(carouselEl);
    setActiveLayout(carouselEl);
    buildIndicators(
      carouselEl,
      carouselEl.querySelector('[data-hero-indicators]'),
    );
  }

  function initCarousel(carouselEl) {
    if (inCanvasEditor()) {
      initEditor(carouselEl);
      return;
    }

    flattenCarouselItems(carouselEl);
    ensureSingleActive(carouselEl);
    setActiveLayout(carouselEl);

    const indicatorsEl = carouselEl.querySelector('[data-hero-indicators]');
    buildIndicators(carouselEl, indicatorsEl);

    // Update indicators + layout on slide.
    carouselEl.addEventListener('slid.bs.carousel', function () {
      setActiveLayout(carouselEl);
      syncIndicators(carouselEl, indicatorsEl);
    });

    // Bootstrap only starts the sliders it finds when the page loads.
    if (window.Carousel) window.Carousel.getOrCreateInstance(carouselEl);

    initPauseToggle(carouselEl);
  }

  const SLIDERS = '.hero-slider .carousel, .carousel.hero-slider';

  Drupal.behaviors.varthemeBs5HeroSlider = {
    attach(context) {
      once('vartheme-bs5-hero-slider', SLIDERS, context).forEach(initCarousel);

      // The editor renders a changed slide alone, inside its slider.
      if (inCanvasEditor() && context.closest) {
        const slider = context.closest(SLIDERS);
        if (slider) initEditor(slider);
      }
    },
    detach(context, settings, trigger) {
      if (trigger !== 'unload') return;
      once
        .remove('vartheme-bs5-hero-slider', SLIDERS, context)
        .forEach((carouselEl) => {
          const instance = window.Carousel?.getInstance(carouselEl);
          if (instance) instance.dispose();
        });
    },
  };
})(Drupal, once);
