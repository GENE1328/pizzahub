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

  // Search: usable menu lookup without a framework or external service
  var searchIcon = document.querySelector('.search');
  var searchPanel = document.createElement('div');
  searchPanel.id = 'search-panel';
  searchPanel.setAttribute('role', 'dialog');
  searchPanel.setAttribute('aria-label', 'Search Pizza Hub');
  searchPanel.innerHTML = '<input type="search" aria-label="Search menu" placeholder="Search Pizza Hub"><div id="search-results"></div>';
  document.body.appendChild(searchPanel);
  var searchInput = searchPanel.querySelector('input');
  var searchResults = document.getElementById('search-results');
  var searchItems = [];
  document.querySelectorAll('.info h2, .info h3, .info p, .tag').forEach(function (el) {
    var text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (text) searchItems.push({ text: text, href: location.pathname.split('/').pop() || 'index.html' });
  });
  ['Handmade pizza','Classic flavours','Signature flavours','Salami','Crispy fried chicken','Pasta','Steak','Fries','Snacks','Milk tea','Cold beverages','Margherita','BBQ Chicken','Pepperoni','Hawaiian','Meat Lovers','Veggie'].forEach(function (text) {
    searchItems.push({ text: text, href: text.indexOf('pizza') >= 0 || ['Margherita','BBQ Chicken','Pepperoni','Hawaiian','Meat Lovers','Veggie','Classic flavours','Signature flavours','Salami'].indexOf(text) >= 0 ? 'menu.html' : 'meals.html' });
  });
  function renderSearch() {
    var q = searchInput.value.toLowerCase().trim();
    var matches = searchItems.filter(function (item) { return !q || item.text.toLowerCase().indexOf(q) >= 0; }).filter(function (item, i, arr) {
      return arr.findIndex(function (other) { return other.text === item.text; }) === i;
    }).slice(0, 8);
    searchResults.innerHTML = matches.map(function (item) { return '<a href="' + item.href + '">' + item.text + '</a>'; }).join('');
  }
  function setSearch(open) {
    searchPanel.classList.toggle('open', open);
    if (open) { renderSearch(); setTimeout(function () { searchInput.focus(); }, 30); }
  }
  if (searchIcon) {
    searchIcon.setAttribute('role', 'button');
    searchIcon.setAttribute('tabindex', '0');
    searchIcon.setAttribute('aria-label', 'Search menu');
    searchIcon.style.cursor = 'pointer';
    searchIcon.addEventListener('click', function () { setSearch(!searchPanel.classList.contains('open')); });
    searchIcon.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') setSearch(true); });
  }
  searchInput.addEventListener('input', renderSearch);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setSearch(false); });

  // Lightweight basket for existing menu categories; prices are confirmed with the restaurant.
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem('pizzaHubCart') || '[]'); } catch (e) { cart = []; }
  var cartBtn = document.createElement('button');
  cartBtn.id = 'cartBtn';
  cartBtn.type = 'button';
  cartBtn.setAttribute('aria-label', 'Open order basket');
  cartBtn.textContent = 'BASKET';
  cartBtn.innerHTML = 'ORDER <span id="cartCount">0</span>';
  document.body.appendChild(cartBtn);
  var drawer = document.createElement('aside');
  drawer.id = 'cart-drawer';
  drawer.setAttribute('aria-label', 'Order basket');
  drawer.innerHTML = '<button class="cart-close" type="button" aria-label="Close order basket">×</button><h2>Your basket</h2><div class="cart-list"></div><p class="cart-note">Prices and availability are confirmed by Pizza Hub. Please allow at least 15 minutes for pizza preparation.</p><button class="cart-send" type="button" disabled>REQUEST ORDER ON FACEBOOK</button>';
  document.body.appendChild(drawer);
  var cartList = drawer.querySelector('.cart-list');
  var cartSend = drawer.querySelector('.cart-send');
  var cartCount = document.getElementById('cartCount');
  function saveCart() { localStorage.setItem('pizzaHubCart', JSON.stringify(cart)); renderCart(); }
  function renderCart() {
    cartCount.textContent = String(cart.length);
    cartSend.disabled = cart.length === 0;
    if (!cart.length) { cartList.innerHTML = '<p class="cart-empty">Add an existing Pizza Hub item to prepare an order request.</p>'; return; }
    cartList.innerHTML = cart.map(function (name, i) { return '<div class="cart-row"><span>' + name + '</span><span>×1</span><button class="cart-remove" type="button" data-index="' + i + '" aria-label="Remove ' + name + '">REMOVE</button></div>'; }).join('');
  }
  function addCart(name) {
    cart.push(name);
    saveCart();
    drawer.classList.add('open');
  }
  document.querySelectorAll('.info article').forEach(function (article) {
    var heading = article.querySelector('h3');
    if (!heading) return;
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'cart-add';
    button.textContent = 'ADD TO ORDER';
    button.addEventListener('click', function () { addCart(heading.textContent.trim()); });
    article.appendChild(button);
  });
  cartBtn.addEventListener('click', function () { drawer.classList.toggle('open'); });
  drawer.querySelector('.cart-close').addEventListener('click', function () { drawer.classList.remove('open'); });
  cartList.addEventListener('click', function (e) {
    var button = e.target.closest('.cart-remove');
    if (!button) return;
    cart.splice(Number(button.dataset.index), 1);
    saveCart();
  });
  cartSend.addEventListener('click', function () {
    var message = 'Hello Pizza Hub! I would like to order: ' + cart.join(', ') + '. Please confirm price and availability.';
    if (navigator.clipboard) navigator.clipboard.writeText(message).catch(function () {});
    open('https://www.facebook.com/p/Pizza-Hub-Boroko-61595371568100/?paipv=0&sk=photos', '_blank', 'noopener');
  });
  renderCart();
})();
