(() => {
  document.documentElement.classList.replace('no-js', 'js');
  const body = document.body;
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.site-nav');

  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
      body.classList.toggle('menu-open', open);
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        body.classList.remove('menu-open');
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        body.classList.remove('menu-open');
        navToggle.focus();
      }
    });
  }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const journeyEl = document.querySelector('.journey');
  const parallaxItems = [...document.querySelectorAll('[data-parallax]')];
  const visibleParallax = new Set();
  let lastY = window.scrollY;
  let ticking = false;

  // Page transition: red wipe on internal navigation
  const wipe = document.createElement('div');
  wipe.className = 'page-wipe';
  wipe.setAttribute('aria-hidden', 'true');
  wipe.textContent = 'PIZZA HUB';
  body.appendChild(wipe);
  window.addEventListener('pageshow', (e) => { if (e.persisted) wipe.classList.remove('on'); });
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || reduce) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/^https?:|^file:/.test(url.protocol)) return;
    if (url.pathname === location.pathname && (url.hash || url.search === location.search)) return;
    e.preventDefault();
    wipe.classList.add('on');
    setTimeout(() => { location.href = a.href; }, 460);
  });

  // Scroll-driven UI: header state, parallax, back-to-top
  const backTop = document.querySelector('.back-top');
  const updateScroll = () => {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight;
    if (header) {
      header.classList.toggle('is-scrolled', y > 30);
      const inJourney = journeyEl && journeyEl.getBoundingClientRect().bottom > vh * 0.5;
      if (!body.classList.contains('menu-open')) {
        if (y > lastY + 6 && y > 520 && !inJourney) { header.classList.add('is-hidden'); root.classList.add('header-hidden'); }
        else if (y < lastY - 6 || y <= 520 || inJourney) { header.classList.remove('is-hidden'); root.classList.remove('header-hidden'); }
      }
    }
    lastY = y;
    if (backTop) backTop.classList.toggle('visible', y > 640);
    if (!reduce) {
      visibleParallax.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        const speed = parseFloat(el.dataset.parallax) || 0.07;
        const max = r.height * 0.065;
        const shift = Math.max(-max, Math.min(max, (r.top + r.height / 2 - vh / 2) * -speed));
        el.style.setProperty('--py', shift.toFixed(1) + 'px');
      });
    }
  };
  const requestScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(updateScroll); } };
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);
  if ('IntersectionObserver' in window && parallaxItems.length && !reduce) {
    const pio = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? visibleParallax.add(en.target) : visibleParallax.delete(en.target)));
      requestScroll();
    }, { rootMargin: '120px 0px' });
    parallaxItems.forEach((el) => pio.observe(el));
  }
  updateScroll();

  const heroVisual = document.querySelector('[data-hero-visual]');
  const heroPizza = document.querySelector('[data-hero-pizza]');
  const reducedMotion = reduce;
  if (heroVisual && heroPizza && !reducedMotion) {
    heroVisual.addEventListener('pointermove', (event) => {
      const rect = heroVisual.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      heroPizza.style.setProperty('--tilt-y', `${(x * 8).toFixed(2)}deg`);
      heroPizza.style.setProperty('--tilt-x', `${(-y * 6).toFixed(2)}deg`);
    }, { passive: true });
    heroVisual.addEventListener('pointerleave', () => {
      heroPizza.style.setProperty('--tilt-y', '0deg');
      heroPizza.style.setProperty('--tilt-x', '0deg');
    }, { passive: true });
    window.addEventListener('scroll', () => {
      const shift = Math.min(window.scrollY * 0.035, 18);
      heroVisual.style.setProperty('--scroll-shift', `${shift}px`);
    }, { passive: true });
  }


  // Cinematic scroll journey: exterior photo -> door -> interior
  const journey = document.querySelector('.journey');
  const stage = document.querySelector('[data-journey]');
  if (journey && stage) {
    if (reducedMotion) {
      journey.classList.add('j-static');
      const room = stage.querySelector('.j-interior');
      if (room) {
        const section = document.createElement('section');
        section.className = 'counter-room';
        section.setAttribute('aria-label', 'Inside Pizza Hub: the counter and menu boards');
        section.appendChild(room);
        journey.after(section);
      }
    } else {
      const cam = stage.querySelector('[data-j-cam]');
      const door = stage.querySelector('[data-j-door]');
      const bloom = stage.querySelector('[data-j-bloom]');
      const intro = stage.querySelector('[data-j-intro]');
      const caption = stage.querySelector('[data-j-caption]');
      const caption2 = stage.querySelector('[data-j-caption2]');
      const shade = stage.querySelector('.j-shade');
      const interior = stage.querySelector('.j-interior');
      const scene = stage.querySelector('[data-j-scene]');
      let sceneH = 0;
      const clamp = (v) => Math.min(1, Math.max(0, v));
      const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      let vw = 0, vh = 0, W = 0, H = 0, left = 0, top = 0, dx = 0, dy = 0, ticking = false;
      const layout = () => {
        vw = stage.clientWidth; vh = stage.clientHeight;
        W = Math.max(vw, vh * 4 / 3); H = W * 0.75;
        const fx = W > vw * 1.2 ? 0.12 : 0.5;
        left = -(W - vw) * fx; top = -(H - vh) * 0.65;
        cam.style.width = W + 'px'; cam.style.height = H + 'px';
        cam.style.left = left + 'px'; cam.style.top = top + 'px';
        dx = W * 0.203; dy = H * 0.69;
        cam.style.transformOrigin = dx + 'px ' + dy + 'px';
        sceneH = scene.offsetHeight;
      };
      const frame = () => {
        ticking = false;
        const rect = journey.getBoundingClientRect();
        const p = clamp(-rect.top / Math.max(1, rect.height - vh));
        const e = ease(clamp(p / 0.58));
        const s = 1 + 2.6 * e;
        const tx = (vw / 2 - (left + dx)) * e;
        const ty = (vh * 0.52 - (top + dy)) * e;
        cam.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) scale(' + s.toFixed(3) + ')';
        cam.style.opacity = (1 - clamp((p - 0.52) / 0.14)).toFixed(3);
        door.style.opacity = clamp((p - 0.28) / 0.22).toFixed(3);
        bloom.style.opacity = (clamp(1 - Math.abs(p - 0.56) / 0.12) * 0.9).toFixed(3);
        // Inside: fade in at the counter, settle, then tilt up to the TV boards
        const ip = clamp((p - 0.5) / 0.16);
        interior.style.opacity = clamp((p - 0.5) / 0.12).toFixed(3);
        interior.style.transform = 'scale(' + (1.1 - 0.1 * ease(ip)).toFixed(3) + ')';
        const tilt = ease(clamp((p - 0.68) / 0.22));
        scene.style.transform = 'translate3d(0,' + (-(sceneH - vh) * (1 - tilt)).toFixed(1) + 'px,0)';
        shade.style.opacity = (1 - clamp((p - 0.5) / 0.12)).toFixed(3);
        stage.classList.toggle('is-inside', p > 0.88);
        const io = 1 - clamp(p / 0.12);
        intro.style.opacity = io.toFixed(3);
        intro.style.transform = 'translate3d(0,' + ((1 - io) * -24).toFixed(1) + 'px,0)';
        intro.style.visibility = io < 0.02 ? 'hidden' : 'visible';
        const c1 = Math.min(clamp((p - 0.6) / 0.07), 1 - clamp((p - 0.72) / 0.07));
        caption.style.opacity = c1.toFixed(3);
        caption.style.transform = 'translate3d(0,' + ((1 - c1) * -20).toFixed(1) + 'px,0)';
        caption.style.visibility = c1 < 0.02 ? 'hidden' : 'visible';
        const c2 = clamp((p - 0.88) / 0.07);
        caption2.style.opacity = c2.toFixed(3);
        caption2.style.transform = 'translate3d(0,' + ((1 - c2) * 24).toFixed(1) + 'px,0)';
        caption2.style.visibility = c2 < 0.02 ? 'hidden' : 'visible';
      };
      const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
      layout(); frame();
      window.addEventListener('load', () => { layout(); request(); });
      window.addEventListener('scroll', request, { passive: true });
      window.addEventListener('resize', () => { layout(); request(); });
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  const revealItems = document.querySelectorAll('.reveal, .stagger, .img-reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          instance.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px' });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  const filterButtons = document.querySelectorAll('.filter-btn');
  const menuCards = document.querySelectorAll('.menu-card');
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const category = button.dataset.category;
      filterButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      menuCards.forEach((card) => {
        const show = category === 'all' || card.dataset.category === category;
        card.classList.toggle('is-hidden', !show);
        card.classList.remove('pop');
        if (show) { void card.offsetWidth; card.classList.add('pop'); }
      });
    });
  });

  if (backTop) backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
})();
