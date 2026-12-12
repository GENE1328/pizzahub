/* Builds the TV menu boards in the shop interior from assets/js/menu-data.js */
(() => {
  const data = window.PIZZAHUB_MENU;
  const rows = document.querySelectorAll('[data-tv-row]');
  if (!data || !Array.isArray(data.categories) || !rows.length) return;

  const PAGE_SIZE = 5;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seconds = Math.max(3, Number(data.pageSeconds) || 7);
  const timers = [];

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  const heroFor = (category, items) => {
    const withImage = items.find((item) => item && item.image);
    return (withImage && withImage.image) || category.image || '';
  };

  const buildPage = (category, items, isFirst) => {
    const page = el('div', 'tv-page');
    if (!isFirst) page.setAttribute('aria-hidden', 'true');

    const hero = el('div', 'tv-hero');
    const src = heroFor(category, items);
    if (src) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.decoding = 'async';
      img.loading = 'lazy';
      hero.appendChild(img);
    }
    if (category.tag) hero.appendChild(el('span', 'tv-tag', category.tag));
    page.appendChild(hero);

    if (!items.length) {
      const empty = el('div', 'tv-empty');
      empty.appendChild(el('strong', '', 'Menu coming soon'));
      empty.appendChild(el('span', '', 'Ask at the counter for today’s options.'));
      page.appendChild(empty);
      return page;
    }

    const list = el('ul', 'tv-list');
    items.forEach((item) => {
      if (!item || !item.name) return;
      const li = el('li', 'tv-item');
      const name = el('span', 'tv-name', item.name);
      if (item.note) name.appendChild(el('small', '', item.note));
      li.appendChild(name);
      if (item.price) {
        li.appendChild(el('span', 'tv-dots'));
        li.appendChild(el('span', 'tv-price', item.price));
      }
      list.appendChild(li);
    });
    page.appendChild(list);
    return page;
  };

  const buildTV = (category) => {
    const items = Array.isArray(category.items) ? category.items.filter((i) => i && i.name) : [];
    const chunks = [];
    for (let i = 0; i < items.length; i += PAGE_SIZE) chunks.push(items.slice(i, i + PAGE_SIZE));
    if (!chunks.length) chunks.push([]);

    const tv = el('article', 'tv');
    tv.setAttribute('aria-label', category.title + ' menu board');
    tv.dataset.category = category.id || '';

    const bezel = el('div', 'tv-bezel');
    const screen = el('div', 'tv-screen');

    const head = el('header', 'tv-head');
    head.appendChild(el('span', 'tv-logo', 'P'));
    head.appendChild(el('h3', '', category.title));
    screen.appendChild(head);

    const pages = el('div', 'tv-pages');
    const pageEls = chunks.map((chunk, index) => buildPage(category, chunk, index === 0));
    pageEls.forEach((page, index) => { if (index === 0) page.classList.add('is-on'); pages.appendChild(page); });
    screen.appendChild(pages);

    const foot = el('footer', 'tv-foot');
    foot.appendChild(el('span', 'tv-open', 'Open 24 hours'));
    const dots = el('div', 'tv-pager');
    const dotEls = [];
    let current = 0;
    const show = (next) => {
      current = (next + pageEls.length) % pageEls.length;
      pageEls.forEach((page, i) => {
        page.classList.toggle('is-on', i === current);
        page.setAttribute('aria-hidden', String(i !== current));
      });
      dotEls.forEach((dot, i) => dot.setAttribute('aria-current', String(i === current)));
    };
    if (pageEls.length > 1) {
      pageEls.forEach((_, i) => {
        const dot = el('button', 'tv-dot');
        dot.type = 'button';
        dot.setAttribute('aria-label', category.title + ', page ' + (i + 1));
        dot.setAttribute('aria-current', String(i === 0));
        dot.addEventListener('click', () => show(i));
        dotEls.push(dot);
        dots.appendChild(dot);
      });
      foot.appendChild(dots);
      if (!reduce) timers.push(() => show(current + 1));
    }
    screen.appendChild(foot);

    bezel.appendChild(screen);
    tv.appendChild(bezel);
    return tv;
  };

  rows.forEach((row) => {
    row.textContent = '';
    data.categories.forEach((category) => {
      if (category && category.title) row.appendChild(buildTV(category));
    });
  });

  if (timers.length) {
    let id = null;
    const start = () => { if (id === null) id = setInterval(() => timers.forEach((tick) => tick()), seconds * 1000); };
    const stop = () => { clearInterval(id); id = null; };
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    start();
  }
})();
