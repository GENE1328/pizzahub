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
