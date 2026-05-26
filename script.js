// ============ State ============
let lang = localStorage.getItem('dailizza_lang') || 'kz';
let theme = localStorage.getItem('dailizza_theme') || 'light';
let cart = JSON.parse(localStorage.getItem('dailizza_cart') || '[]'); // [{id, qty}]

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

// ============ i18n ============
function t(key) {
  return (I18N[lang] && I18N[lang][key]) || key;
}
function applyI18n() {
  document.documentElement.lang = lang === 'kz' ? 'kk' : 'ru';
  $$('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (I18N[lang][key]) el.textContent = I18N[lang][key];
  });
  $$('[data-i18n-addr]').forEach(el => {
    el.textContent = CONTACT.address[lang];
  });
  // Active language button
  $$('#langSwitch button').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
}
function setLang(l) {
  lang = l;
  localStorage.setItem('dailizza_lang', l);
  applyI18n();
  renderMenu();
  renderReviews();
  renderFooterMenu();
  renderCart();
}

// ============ Theme ============
function applyTheme() {
  document.documentElement.setAttribute('data-theme', theme);
  $('#themeToggle').textContent = theme === 'dark' ? '☀️' : '🌙';
}
function toggleTheme() {
  theme = theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('dailizza_theme', theme);
  applyTheme();
}

// ============ Menu render ============
function renderMenuTabs() {
  const tabs = $('#menuTabs');
  tabs.innerHTML = MENU.map((cat, i) =>
    `<button data-cat="${cat.id}"${i === 0 ? ' class="active"' : ''}>
       <span>${cat.icon}</span><span>${cat.name[lang]}</span>
     </button>`
  ).join('');
  tabs.addEventListener('click', e => {
    const btn = e.target.closest('button[data-cat]');
    if (!btn) return;
    const id = btn.dataset.cat;
    document.getElementById('cat-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function renderMenu() {
  renderMenuTabs();
  const wrap = $('#menuContainer');
  wrap.innerHTML = MENU.map(cat => `
    <div class="menu-category" id="cat-${cat.id}">
      <h3><span class="cat-icon">${cat.icon}</span>${cat.name[lang]}</h3>
      <div class="menu-grid">
        ${cat.items.map(item => renderCard(item)).join('')}
      </div>
    </div>
  `).join('');
  bindAddButtons();
  updateAddedStates();
}

function renderCard(item) {
  const badge = item.hit
    ? `<span class="badge">🔥 ${t('hit')}</span>`
    : item.new
    ? `<span class="badge new">✨ ${t('new')}</span>`
    : '';
  return `
    <article class="menu-card" data-id="${item.id}">
      <div class="menu-card-img">
        ${badge}
        <img src="images/${item.img}" alt="${item.name[lang]}" loading="lazy" />
      </div>
      <div class="menu-card-body">
        <h4>${item.name[lang]}</h4>
        <p class="menu-card-desc">${item.desc[lang]}</p>
        <div class="menu-card-foot">
          <div class="menu-card-price">${formatPrice(item.price)} <small>₸</small></div>
          <button class="add-btn" data-add="${item.id}">
            <span>+</span> <span data-add-label>${t('add_to_cart')}</span>
          </button>
        </div>
      </div>
    </article>
  `;
}

function formatPrice(n) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function bindAddButtons() {
  $$('[data-add]').forEach(btn => {
    btn.addEventListener('click', () => addToCart(btn.dataset.add));
  });
}

function updateAddedStates() {
  $$('[data-add]').forEach(btn => {
    const id = btn.dataset.add;
    const inCart = cart.find(c => c.id === id);
    btn.classList.toggle('added', !!inCart);
    const label = btn.querySelector('[data-add-label]');
    if (label) label.textContent = inCart ? t('in_cart') : t('add_to_cart');
  });
}

// ============ Cart ============
function getItemById(id) {
  for (const cat of MENU) {
    const found = cat.items.find(i => i.id === id);
    if (found) return found;
  }
  return null;
}

function saveCart() {
  localStorage.setItem('dailizza_cart', JSON.stringify(cart));
  renderCart();
  updateAddedStates();
}

function addToCart(id) {
  const existing = cart.find(c => c.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ id, qty: 1 });
  saveCart();
  const item = getItemById(id);
  if (item) showToast(`✓ ${item.name[lang]}`);
}

function changeQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
  saveCart();
}

function clearCart() {
  cart = [];
  saveCart();
}

function cartTotal() {
  return cart.reduce((sum, c) => {
    const item = getItemById(c.id);
    return sum + (item ? item.price * c.qty : 0);
  }, 0);
}

function renderCart() {
  const itemsBox = $('#cartItems');
  const footer = $('#cartFooter');
  const count = cart.reduce((s, c) => s + c.qty, 0);

  // Count badges
  $$('.cart-count').forEach(el => {
    el.textContent = count;
    el.classList.toggle('hidden', count === 0);
  });

  if (cart.length === 0) {
    itemsBox.innerHTML = `<div class="cart-empty">${t('cart_empty')}</div>`;
    footer.style.display = 'none';
    return;
  }

  itemsBox.innerHTML = cart.map(c => {
    const item = getItemById(c.id);
    if (!item) return '';
    return `
      <div class="cart-item">
        <img class="cart-item-img" src="images/${item.img}" alt="" />
        <div class="cart-item-info">
          <span class="cart-item-name">${item.name[lang]}</span>
          <span class="cart-item-price">${formatPrice(item.price)} ₸ × ${c.qty} = <strong>${formatPrice(item.price * c.qty)} ₸</strong></span>
        </div>
        <div class="cart-qty">
          <button data-qty="-" data-id="${c.id}">−</button>
          <span>${c.qty}</span>
          <button data-qty="+" data-id="${c.id}">+</button>
        </div>
      </div>
    `;
  }).join('');

  $('#cartTotal').textContent = formatPrice(cartTotal()) + ' ₸';
  footer.style.display = 'block';

  $$('[data-qty]', itemsBox).forEach(btn => {
    btn.addEventListener('click', () => {
      changeQty(btn.dataset.id, btn.dataset.qty === '+' ? 1 : -1);
    });
  });
}

let savedScrollY = 0;
function openCart() {
  savedScrollY = window.scrollY;
  $('#cartDrawer').classList.add('open');
  $('#cartBackdrop').classList.add('open');
  // iOS-safe body scroll lock
  document.body.style.position = 'fixed';
  document.body.style.top = `-${savedScrollY}px`;
  document.body.style.left = '0';
  document.body.style.right = '0';
  document.body.style.width = '100%';
}
function closeCart() {
  $('#cartDrawer').classList.remove('open');
  $('#cartBackdrop').classList.remove('open');
  document.body.style.position = '';
  document.body.style.top = '';
  document.body.style.left = '';
  document.body.style.right = '';
  document.body.style.width = '';
  window.scrollTo(0, savedScrollY);
}

function sendCartToWhatsapp() {
  if (cart.length === 0) return;
  let msg = t('wa_greeting') + '\n\n';
  cart.forEach((c, idx) => {
    const item = getItemById(c.id);
    if (!item) return;
    msg += `${idx + 1}. ${item.name[lang]} — ${c.qty} × ${formatPrice(item.price)}₸ = ${formatPrice(item.price * c.qty)}₸\n`;
  });
  msg += `\n💰 ${t('wa_total')}: ${formatPrice(cartTotal())} ₸`;
  const url = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
}

// ============ Reviews ============
function renderReviews() {
  const box = $('#reviewsContainer');
  box.innerHTML = REVIEWS.map(r => `
    <div class="review-card">
      <div class="review-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
      <p class="review-text">"${r.text[lang]}"</p>
      <div class="review-name">${r.name}</div>
      <div class="review-meta">Instagram · @dailizza.24.7</div>
    </div>
  `).join('');
}

// ============ Instagram grid (static, from images) ============
function renderInstaGrid() {
  const tiles = ['burger-beef.png', 'doner.png', 'pizza.png', 'hotdog.png', 'chicken.png', 'twister.png', 'combo-family.png', 'fries.png'];
  $('#instaGrid').innerHTML = tiles.map(src => `
    <a class="insta-tile" href="https://www.instagram.com/dailizza.24.7" target="_blank" rel="noopener">
      <img src="images/${src}" alt="" loading="lazy" />
    </a>
  `).join('');
}

// ============ Footer menu ============
function renderFooterMenu() {
  $('#footerMenu').innerHTML = MENU.map(cat =>
    `<li><a href="#cat-${cat.id}">${cat.icon} ${cat.name[lang]}</a></li>`
  ).join('');
}

// ============ Toast ============
let toastTimer;
function showToast(text) {
  const t = $('#toast');
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}

// ============ Reveal on scroll ============
function setupReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => io.observe(el));
}

// ============ Hero parallax ============
function setupParallax() {
  const visual = $('.hero-visual');
  if (!visual || window.matchMedia('(max-width: 720px)').matches) return;
  visual.addEventListener('mousemove', e => {
    const rect = visual.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    $$('.float-img', visual).forEach((el, i) => {
      const depth = (i + 1) * 12;
      el.style.transform = `translate(${x * depth}px, ${y * depth}px) rotate(${(i - 1) * 4}deg)`;
    });
  });
  visual.addEventListener('mouseleave', () => {
    $$('.float-img', visual).forEach(el => { el.style.transform = ''; });
  });
}

// ============ Active tab on scroll ============
function setupActiveTab() {
  const tabs = $$('#menuTabs button');
  if (!tabs.length) return;
  const tabsEl = document.getElementById('menuTabs');
  const sections = MENU.map(c => document.getElementById('cat-' + c.id)).filter(Boolean);
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const id = e.target.id.replace('cat-', '');
        tabs.forEach(b => b.classList.toggle('active', b.dataset.cat === id));
        const active = tabs.find(b => b.dataset.cat === id);
        if (active && tabsEl) {
          // Scroll only the tabs container — avoids iOS page-jump caused by scrollIntoView
          const target = active.offsetLeft - tabsEl.clientWidth / 2 + active.offsetWidth / 2;
          tabsEl.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
        }
      }
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  sections.forEach(s => io.observe(s));
}

// ============ Init ============
function init() {
  applyTheme();
  applyI18n();
  renderMenu();
  renderReviews();
  renderInstaGrid();
  renderFooterMenu();
  renderCart();
  setupReveal();
  setupParallax();
  setupActiveTab();

  // Language switch
  $('#langSwitch').addEventListener('click', e => {
    const btn = e.target.closest('button[data-lang]');
    if (btn) setLang(btn.dataset.lang);
  });
  // Theme
  $('#themeToggle').addEventListener('click', toggleTheme);
  // Cart
  $('#cartBtn').addEventListener('click', openCart);
  $('#mobCartBtn').addEventListener('click', openCart);
  $('#cartClose').addEventListener('click', closeCart);
  $('#cartBackdrop').addEventListener('click', closeCart);
  $('#cartClear').addEventListener('click', () => {
    if (confirm(lang === 'kz' ? 'Корзинаны тазалау?' : 'Очистить корзину?')) clearCart();
  });
  $('#cartSend').addEventListener('click', sendCartToWhatsapp);
  // ESC closes cart
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCart(); });
}

document.addEventListener('DOMContentLoaded', init);
