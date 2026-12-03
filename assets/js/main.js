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

  const heroVisual = document.querySelector('[data-hero-visual]');
  const heroPizza = document.querySelector('[data-hero-pizza]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    } else {
      const cam = stage.querySelector('[data-j-cam]');
      const door = stage.querySelector('[data-j-door]');
      const bloom = stage.querySelector('[data-j-bloom]');
      const intro = stage.querySelector('[data-j-intro]');
      const caption = stage.querySelector('[data-j-caption]');
      const interior = stage.querySelector('.j-interior');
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
        const ip = clamp((p - 0.5) / 0.5);
        interior.style.opacity = clamp((p - 0.5) / 0.14).toFixed(3);
        interior.style.transform = 'scale(' + (1 + 0.07 * ease(ip)).toFixed(3) + ')';
        const io = 1 - clamp(p / 0.12);
        intro.style.opacity = io.toFixed(3);
        intro.style.transform = 'translate3d(0,' + ((1 - io) * -24).toFixed(1) + 'px,0)';
        intro.style.visibility = io < 0.02 ? 'hidden' : 'visible';
        const co = clamp((p - 0.74) / 0.14);
        caption.style.opacity = co.toFixed(3);
        caption.style.transform = 'translate3d(0,' + ((1 - co) * 24).toFixed(1) + 'px,0)';
        caption.style.visibility = co < 0.02 ? 'hidden' : 'visible';
      };
      const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
      layout(); frame();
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

  const revealItems = document.querySelectorAll('.reveal, .stagger');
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
      });
    });
  });

  const backTop = document.querySelector('.back-top');
  if (backTop) {
    const setBackTop = () => backTop.classList.toggle('visible', window.scrollY > 640);
    window.addEventListener('scroll', setBackTop, { passive: true });
    setBackTop();
    backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }
})();
