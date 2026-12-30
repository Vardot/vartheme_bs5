/**
 * Hero Slider enhancements (Canvas/SDC-safe)
 *
 * Fixes / features:
 * - Ensure only one .carousel-item is active per carousel.
 * - Build indicators dynamically (Canvas slot content prevents counting in Twig).
 * - Track active slide layout (overlay/start/end/none) on the carousel element.
 *   This enables CSS to reposition nav on responsive for per-slide overrides.
 * - Stop the movement once a visitor picks a slide.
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

  function syncIndicators(carouselEl, indicatorsEl) {
    if (!indicatorsEl) return;
    const dots = qsa(indicatorsEl, '[data-bs-slide-to]');
    if (!dots.length) return;

    const activeIndex = getActiveIndex(carouselEl);
    for (let i = 0; i < dots.length; i++) {
      dots[i].classList.toggle('active', i === activeIndex);
      dots[i].classList.toggle('opacity-50', i !== activeIndex);
    }
    indicatorsEl.setAttribute(
      'aria-label',
      Drupal.t('Slide @number of @total', {
        '@number': activeIndex + 1,
        '@total': dots.length,
      }),
    );
  }

  // The dots show the position, the arrows are the controls. A click on a dot
  // works as well, by the data attributes of Bootstrap.
  function buildIndicators(carouselEl, indicatorsEl) {
    if (!indicatorsEl) return;
    const items = qsa(carouselEl, '.carousel-item');
    if (!items.length) return;

    const id = carouselEl.getAttribute('id');
    if (!id) return;

    // Clear existing (defensive against re-renders).
    indicatorsEl.innerHTML = '';
    indicatorsEl.setAttribute('role', 'img');

    for (let i = 0; i < items.length; i++) {
      const dot = document.createElement('span');
      dot.className = 'm-0';
      dot.setAttribute('data-bs-target', `#${id}`);
      dot.setAttribute('data-bs-slide-to', String(i));
      indicatorsEl.appendChild(dot);
    }
    syncIndicators(carouselEl, indicatorsEl);
  }

  // The slides move by themselves on desktops only. No button is needed to stop
  // them (WCAG 2.2.2): the movement ends when a visitor picks a slide, and waits
  // while the keyboard is inside.
  function initAutoplay(carouselEl) {
    if (!window.Carousel || !carouselEl.hasAttribute('data-bs-ride')) return;
    const instance = window.Carousel.getOrCreateInstance(carouselEl);
    const cycle = instance.cycle.bind(instance);
    const lg = window
      .getComputedStyle(document.documentElement)
      .getPropertyValue('--bs-breakpoint-lg');
    const desktop = window.matchMedia(`(min-width: ${lg})`);
    let stopped = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let waits = false;

    // Bootstrap starts again by itself: after a click, after a swipe, and when
    // the pointer leaves.
    instance.cycle = () => {
      if (desktop.matches && !stopped && !waits) cycle();
    };

    function update() {
      instance.pause();
      instance.cycle();
    }

    carouselEl.addEventListener('click', (event) => {
      if (!event.target.closest('[data-bs-slide], [data-bs-slide-to]')) return;
      stopped = true;
      update();
    });

    carouselEl.addEventListener('focusin', (event) => {
      waits = event.target.matches(':focus-visible');
      if (waits) update();
    });
    carouselEl.addEventListener('focusout', (event) => {
      if (!waits || carouselEl.contains(event.relatedTarget)) return;
      waits = false;
      update();
    });

    desktop.addEventListener('change', update);
    update();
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

    initAutoplay(carouselEl);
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
