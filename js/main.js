(() => {
  'use strict';
  const burger = document.querySelector('.burger');
  const drawer = document.getElementById('drawer');
  const chat = document.getElementById('chat');

  if (burger && drawer) {
    const setOpen = open => {
      drawer.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    };
    burger.addEventListener('click', () => setOpen(!drawer.classList.contains('open')));
    drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) setOpen(false);
    });
  }

  if (chat) {
    chat.addEventListener('click', () => {
      open('https://www.facebook.com/p/Pizza-Hub-Boroko-61595371568100/', '_blank', 'noopener');
    });
  }
})();
