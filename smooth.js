(() => {
  if (window.ORBiSSmooth) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lenis = null;
  let tickerCallback = null;
  let anchorResolver = null;
  let updateBackToTop = null;

  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  function preventLenis(node) {
    return Boolean(
      node &&
      node.closest &&
      node.closest('dialog, textarea, select, [data-lenis-prevent]')
    );
  }

  function setupLenis() {
    if (reduced.matches || !window.Lenis || lenis) return;

    lenis = new window.Lenis({
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 1,
      overscroll: true,
      respectReducedMotion: true,
      prevent: preventLenis,
    });

    if (window.ScrollTrigger) {
      lenis.on('scroll', window.ScrollTrigger.update);
    }
    if (updateBackToTop) {
      lenis.on('scroll', updateBackToTop);
    }

    if (window.gsap) {
      tickerCallback = (time) => {
        if (lenis) lenis.raf(time * 1000);
      };
      window.gsap.ticker.add(tickerCallback);
      window.gsap.ticker.lagSmoothing(0);
    } else {
      let rafId = 0;
      const raf = (time) => {
        if (!lenis) return;
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
      tickerCallback = () => cancelAnimationFrame(rafId);
    }
  }

  function teardownLenis() {
    if (!lenis) return;
    if (window.gsap && tickerCallback) {
      window.gsap.ticker.remove(tickerCallback);
    } else if (tickerCallback) {
      tickerCallback();
    }
    tickerCallback = null;
    lenis.destroy();
    lenis = null;
  }

  function handleMotionChange() {
    if (reduced.matches) {
      teardownLenis();
    } else {
      setupLenis();
    }
    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }
    updateBackToTop?.();
  }

  setupLenis();
  reduced.addEventListener('change', handleMotionChange);

  function resolveNumericOffset(target) {
    if (typeof target === 'number') return target;
    if (target === 'top' || target === '#') return 0;
    if (target === 'bottom') {
      return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    }
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!(el instanceof Element)) return null;
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const rootStyle = getComputedStyle(document.documentElement);
    const marginTop = Number.parseFloat(style.scrollMarginTop) || 0;
    const paddingTop = Number.parseFloat(rootStyle.scrollPaddingTop) || 0;
    return Math.max(0, window.scrollY + rect.top - marginTop - paddingTop);
  }

  function scrollTo(target, options = {}) {
    const immediate = Boolean(options.immediate || reduced.matches);
    if (lenis && !reduced.matches) {
      lenis.scrollTo(target, { ...options, immediate });
      return;
    }
    const y = resolveNumericOffset(target);
    if (y !== null) {
      window.scrollTo({ top: y, behavior: immediate ? 'instant' : 'smooth' });
    }
  }

  function scrollToHash(hash, options = {}) {
    if (!hash) {
      scrollTo(0, options);
      return;
    }
    if (anchorResolver) {
      const custom = anchorResolver(hash);
      if (custom !== undefined && custom !== null) {
        scrollTo(custom, options);
        return;
      }
    }
    scrollTo(hash, options);
  }

  function focusAnchorTarget(hash) {
    if (!hash || hash === '#') return;
    const id = hash.startsWith('#') ? decodeURIComponent(hash.slice(1)) : '';
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    const hadTabindex = target.hasAttribute('tabindex');
    if (!hadTabindex) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    if (!hadTabindex) {
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
    }
  }

  const isHttp = location.protocol === 'http:' || location.protocol === 'https:';
  const normalizePath = (p) => p.replace(/\/index\.html$/, '/').replace(/\.html$/, '') || '/';
  const isHomepage = normalizePath(location.pathname) === '/';
  const initialHash = location.hash;

  if (isHttp && isHomepage && (location.pathname !== '/' || initialHash)) {
    history.replaceState({ orbisSection: initialHash || '#home' }, '', '/');
  }

  function bindAnchors({ resolveTarget } = {}) {
    anchorResolver = resolveTarget || null;

    const runOnLoad = (fn) => {
      if (document.readyState === 'complete') {
        requestAnimationFrame(fn);
      } else {
        window.addEventListener('load', () => requestAnimationFrame(fn), { once: true });
      }
    };

    if (isHomepage) {
      const navEntry = performance.getEntriesByType?.('navigation')?.[0];
      if (initialHash) {
        runOnLoad(() => {
          window.ORBiSSmooth?.resize();
          scrollToHash(initialHash);
        });
      } else if (navEntry?.type === 'back_forward' && history.state?.orbisSection) {
        const target = history.state.orbisSection;
        runOnLoad(() => {
          window.ORBiSSmooth?.resize();
          scrollToHash(target, { immediate: true });
        });
      }
    }

    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link || link.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      let url;
      try {
        url = new URL(link.href, location.href);
      } catch {
        return;
      }
      if (url.origin !== location.origin) return;
      if (normalizePath(url.pathname) !== normalizePath(location.pathname)) {
        return;
      }

      const targetSection = url.hash || (isHomepage ? '#home' : '');
      if (!targetSection) return;

      const id = decodeURIComponent(targetSection.slice(1));
      const target = document.getElementById(id);
      if (!target && targetSection !== '#home') return;

      e.preventDefault();
      const cleanUrl = isHomepage ? '/' : normalizePath(location.pathname);
      const currentSection = history.state?.orbisSection || '#home';
      if (isHttp && (currentSection !== targetSection || location.hash || location.pathname !== cleanUrl)) {
        history.pushState({ orbisSection: targetSection }, '', cleanUrl);
      }
      scrollToHash(targetSection);
      if (e.detail === 0) {
        focusAnchorTarget(targetSection);
      }
    });

    window.addEventListener('popstate', (e) => {
      const section = e.state?.orbisSection || location.hash || (isHomepage ? '#home' : '');
      if (isHttp && isHomepage && (location.hash || location.pathname !== '/')) {
        history.replaceState({ orbisSection: section }, '', '/');
      }
      if (section) scrollToHash(section);
    });

    window.addEventListener('hashchange', () => {
      const section = location.hash || (isHomepage ? '#home' : '');
      if (isHttp && isHomepage && location.hash) {
        history.replaceState({ orbisSection: section }, '', '/');
      }
      if (section) scrollToHash(section);
    });
  }

  function initBackToTop() {
    const button = document.querySelector('.back-to-top');
    if (!button) return;

    updateBackToTop = () => {
      const y = lenis ? lenis.animatedScroll : window.scrollY;
      const dialogOpen = Boolean(document.querySelector('dialog[open]'));
      const visible = y >= window.innerHeight * 0.8 && !dialogOpen;
      button.classList.toggle('is-visible', visible);
      button.inert = !visible;
    };

    if (lenis) {
      lenis.on('scroll', updateBackToTop);
    }

    button.addEventListener('click', () => {
      scrollTo(0);
    });

    window.addEventListener('scroll', updateBackToTop, { passive: true });
    window.addEventListener('resize', updateBackToTop, { passive: true });

    const dialog = document.querySelector('dialog');
    if (dialog) {
      new MutationObserver(updateBackToTop).observe(dialog, {
        attributes: true,
        attributeFilter: ['open'],
      });
    }

    updateBackToTop();
  }

  initBackToTop();

  window.ORBiSSmooth = {
    get lenis() {
      return lenis;
    },
    reduced,
    scrollTo,
    scrollToHash,
    bindAnchors,
    stop() {
      lenis?.stop();
    },
    start() {
      lenis?.start();
    },
    resize() {
      lenis?.resize();
      if (window.ScrollTrigger) {
        window.ScrollTrigger.refresh();
      }
    },
  };
})();
