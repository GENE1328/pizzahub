/* nav, mobile menu, chat button (all pages) */
(function () {
  var story = document.getElementById('story');
  var nav = document.getElementById('nav');
  // inner pages: same unit scale as the home page so the nav looks identical
  if (!story) {
    var setU = function () {
      var u = innerWidth <= 820 ? 1 : Math.min(innerWidth / 1440, innerHeight / 810);
      document.documentElement.style.setProperty('--u', u + 'px');
    };
    setU(); addEventListener('resize', setU);
  } else {
    addEventListener('scroll', function () {
      nav.classList.toggle('solid', story.getBoundingClientRect().bottom < 80);
    }, { passive: true });
  }
  // inner pages: gentle reveal on scroll (IntersectionObserver, transform + opacity only)
  if (!story && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in'); io.unobserve(e.target);
        setTimeout(function () { e.target.style.transitionDelay = ''; }, 900);
      });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.info .eb, .info h2, .info article, .info .note, .info .cta, .shop .frame').forEach(function (el, i) {
      el.classList.add('rv'); el.style.transitionDelay = ((i % 4) * 70) + 'ms'; io.observe(el);
    });
  }
  var burger = document.querySelector('.burger'), panel = document.getElementById('mnav');
  function setMenu(open) {
    panel.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (story) nav.classList.toggle('solid', open || story.getBoundingClientRect().bottom < 80);
  }
  burger.addEventListener('click', function () { setMenu(panel.hidden); });
  panel.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  addEventListener('resize', function () { if (innerWidth > 820) setMenu(false); });
  document.getElementById('chat').addEventListener('click', function () {
    open('https://www.facebook.com/p/Pizza-Hub-Boroko-61595371568100/', '_blank', 'noopener');
  });
})();
