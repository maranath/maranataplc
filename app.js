// EthioMarket App Logic

let cart = [];
let wishlist = new Set();
let currentPage = 'home-page';
let currentProducts = [];
let displayedCount = 12;
let activeTab = 'featured';
let activeCat = '';
let activeTag = '';
let priceMin = 0;
let priceMax = 20000;
let saleOnly = false;
let inStockOnly = false;
let sortMode = 'default';
let currentView = 'grid';
let slideIndex = 0;
let slideTimer;

// ── INIT ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderCatIcons();
  renderSidebarCats();
  renderHomeProducts('featured');
  initSlider();
  document.addEventListener('click', e => {
    if (!e.target.closest('.cat-mega-btn') && !e.target.closest('.mega-menu')) closeMega();
    if (!e.target.closest('.haction')) document.getElementById('accountDropdown').classList.remove('open');
  });
});

// ── PAGES ─────────────────────────────────────────────
function showPage(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active-page'));
  document.getElementById(pageId).classList.add('active-page');
  currentPage = pageId;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (pageId === 'cart-page') renderCartPage();
  if (pageId === 'wishlist-page') renderWishlistPage();
}

// ── SLIDER ────────────────────────────────────────────
function initSlider() {
  const slides = document.querySelectorAll('.hero-slide');
  const dotsEl = document.getElementById('sliderDots');
  slides.forEach((_, i) => {
    const d = document.createElement('button');
    d.className = 'dot' + (i === 0 ? ' active' : '');
    d.onclick = () => goSlide(i);
    dotsEl.appendChild(d);
  });
  autoSlide();
}
function autoSlide() {
  clearInterval(slideTimer);
  slideTimer = setInterval(() => changeSlide(1), 4500);
}
function changeSlide(dir) {
  const slides = document.querySelectorAll('.hero-slide');
  slides[slideIndex].classList.remove('active');
  slideIndex = (slideIndex + dir + slides.length) % slides.length;
  slides[slideIndex].classList.add('active');
  document.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === slideIndex));
  autoSlide();
}
function goSlide(i) {
  const slides = document.querySelectorAll('.hero-slide');
  slides[slideIndex].classList.remove('active');
  slideIndex = i;
  slides[slideIndex].classList.add('active');
  document.querySelectorAll('.dot').forEach((d, j) => d.classList.toggle('active', j === i));
  autoSlide();
}

// ── MEGA MENU ─────────────────────────────────────────
function toggleMega() { document.getElementById('megaMenu').classList.toggle('open'); }
function closeMega() { document.getElementById('megaMenu').classList.remove('open'); }

// ── ACCOUNT MENU ─────────────────────────────────────
function toggleAccountMenu() { document.getElementById('accountDropdown').classList.toggle('open'); }

// ── CATEGORY ICONS ────────────────────────────────────
function renderCatIcons() {
  const el = document.getElementById('catIconsRow');
  el.innerHTML = CATEGORIES.map(c => `
    <div class="cat-icon-item" onclick="filterCat('${c.name}')">
      <div class="cat-icon-circle">${c.icon}</div>
      <span>${c.name}</span>
      <small>${c.count} items</small>
    </div>`).join('');
}

function renderSidebarCats() {
  const el = document.getElementById('sidebarCats');
  const allCount = PRODUCTS.length;
  el.innerHTML = `<li class="${!activeCat ? 'active' : ''}" onclick="filterCat('')">All Products <span>${allCount}</span></li>` +
    CATEGORIES.map(c => `<li class="${activeCat === c.name ? 'active' : ''}" onclick="filterCat('${c.name}')">${c.icon} ${c.name} <span>${c.count}</span></li>`).join('');
}

// ── FILTERING ─────────────────────────────────────────
function filterCat(cat) {
  activeCat = cat;
  activeTag = '';
  activeTab = 'all';
  priceMin = 0; priceMax = 20000;
  saleOnly = false; inStockOnly = false;
  sortMode = 'default';
  loadShopPage();
}

function filterTag(tag) {
  activeTag = tag;
  activeCat = '';
  loadShopPage();
}

function loadShopPage() {
  const breadcrumb = activeCat || (activeTag === 'deal' ? 'Super Deals' : activeTag === 'trending' ? 'Trending' : activeTag === 'featured' ? 'Featured' : 'All Products');
  document.getElementById('shopBreadcrumb').textContent = breadcrumb;
  renderSidebarCats();
  applyFilters();
  showPage('shop-page');
}

function applyFilters() {
  let prods = [...PRODUCTS];
  if (activeCat) prods = prods.filter(p => p.cat === activeCat);
  if (activeTag && activeTag !== 'all') prods = prods.filter(p => p.tag === activeTag);
  if (saleOnly) prods = prods.filter(p => p.oldPrice);
  prods = prods.filter(p => p.price >= priceMin && p.price <= priceMax);
  if (sortMode === 'price-asc') prods.sort((a, b) => a.price - b.price);
  else if (sortMode === 'price-desc') prods.sort((a, b) => b.price - a.price);
  else if (sortMode === 'rating') prods.sort((a, b) => b.rating - a.rating);
  currentProducts = prods;
  document.getElementById('resultCount').textContent = `${prods.length} products found`;
  renderShopProducts(prods);
}

function applyPriceFilter() {
  priceMin = parseInt(document.getElementById('priceMin').value);
  priceMax = parseInt(document.getElementById('priceMax').value);
  document.getElementById('priceMinLabel').textContent = priceMin.toLocaleString();
  document.getElementById('priceMaxLabel').textContent = priceMax.toLocaleString();
  applyFilters();
}

function applySort(val) { sortMode = val; applyFilters(); }
function toggleSaleFilter(cb) { saleOnly = cb.checked; applyFilters(); }
function toggleInStockFilter(cb) { inStockOnly = cb.checked; applyFilters(); }

// ── SEARCH ────────────────────────────────────────────
function doSearch() {
  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  if (!q) return;
  activeCat = ''; activeTag = '';
  currentProducts = PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)
  );
  document.getElementById('shopBreadcrumb').textContent = `Search: "${q}"`;
  document.getElementById('resultCount').textContent = `${currentProducts.length} results`;
  renderShopProducts(currentProducts);
  showPage('shop-page');
}
document.addEventListener('keydown', e => { if (e.key === 'Enter' && document.activeElement.id === 'searchInput') doSearch(); });

// ── PRODUCT RENDERING ─────────────────────────────────
function productCard(p, compact = false) {
  const discPct = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : null;
  const isWished = wishlist.has(p.id);
  return `
    <div class="product-card ${compact ? 'compact' : ''}" data-id="${p.id}">
      <div class="product-img-wrap" onclick="openProduct(${p.id})">
        ${p.badge ? `<span class="prod-badge">${p.badge}</span>` : ''}
        ${discPct ? `<span class="prod-badge sale-badge">-${discPct}%</span>` : ''}
        <div class="product-emoji">${p.emoji}</div>
        <div class="product-actions">
          <button class="pa-btn ${isWished ? 'wished' : ''}" onclick="toggleWish(event,${p.id})" title="Wishlist">
            <i class="ti ti-heart${isWished ? '-filled' : ''}"></i>
          </button>
          <button class="pa-btn" onclick="openQuickView(event,${p.id})" title="Quick View">
            <i class="ti ti-eye"></i>
          </button>
        </div>
      </div>
      <div class="product-info">
        <div class="product-cat">${p.cat}</div>
        <h3 class="product-name" onclick="openProduct(${p.id})">${p.name}</h3>
        <div class="product-rating">
          <span class="stars">${renderStars(p.rating)}</span>
          <span class="rating-count">(${p.reviews})</span>
        </div>
        <div class="product-price-row">
          <span class="product-price">Br ${p.price.toLocaleString()}</span>
          ${p.oldPrice ? `<span class="product-old-price">Br ${p.oldPrice.toLocaleString()}</span>` : ''}
        </div>
        <button class="add-to-cart-btn" onclick="addToCart(${p.id})">
          <i class="ti ti-shopping-cart"></i> Add to Cart
        </button>
      </div>
    </div>`;
}

function productCardList(p) {
  const discPct = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : null;
  const isWished = wishlist.has(p.id);
  return `
    <div class="product-card list-card" data-id="${p.id}">
      <div class="product-img-wrap" onclick="openProduct(${p.id})" style="width:160px;flex-shrink:0">
        ${p.badge ? `<span class="prod-badge">${p.badge}</span>` : ''}
        ${discPct ? `<span class="prod-badge sale-badge">-${discPct}%</span>` : ''}
        <div class="product-emoji">${p.emoji}</div>
      </div>
      <div class="product-info" style="flex:1;padding:1rem">
        <div class="product-cat">${p.cat}</div>
        <h3 class="product-name" onclick="openProduct(${p.id})" style="font-size:1.1rem;margin-bottom:8px">${p.name}</h3>
        <p style="font-size:13px;color:#666;margin-bottom:10px;line-height:1.5">${p.desc}</p>
        <div class="product-rating">
          <span class="stars">${renderStars(p.rating)}</span>
          <span class="rating-count">(${p.reviews} reviews)</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:12px;flex-wrap:wrap;gap:8px">
          <div>
            <span class="product-price" style="font-size:1.3rem">Br ${p.price.toLocaleString()}</span>
            ${p.oldPrice ? `<span class="product-old-price">Br ${p.oldPrice.toLocaleString()}</span>` : ''}
          </div>
          <div style="display:flex;gap:8px">
            <button class="pa-btn ${isWished ? 'wished' : ''}" onclick="toggleWish(event,${p.id})"><i class="ti ti-heart${isWished ? '-filled' : ''}"></i></button>
            <button class="add-to-cart-btn" onclick="addToCart(${p.id})"><i class="ti ti-shopping-cart"></i> Add to Cart</button>
          </div>
        </div>
      </div>
    </div>`;
}

function renderStars(rating) {
  let s = '';
  for (let i = 1; i <= 5; i++) s += i <= Math.round(rating) ? '★' : '☆';
  return s;
}

function renderHomeProducts(tag) {
  activeTab = tag;
  let prods = tag === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.tag === tag);
  prods = prods.slice(0, 12);
  document.getElementById('homeProductGrid').innerHTML = prods.map(p => productCard(p)).join('');
}

function renderShopProducts(prods) {
  const el = document.getElementById('shopProductGrid');
  if (!prods.length) {
    el.innerHTML = `<div class="empty-state"><span style="font-size:64px">🔍</span><p>No products found</p><small>Try adjusting your filters or search term</small></div>`;
    return;
  }
  if (currentView === 'list') {
    el.className = 'product-grid list-view';
    el.innerHTML = prods.map(p => productCardList(p)).join('');
  } else {
    el.className = 'product-grid';
    el.innerHTML = prods.map(p => productCard(p)).join('');
  }
}

function switchTab(tab, btn) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderHomeProducts(tab);
}

function loadMore() {
  displayedCount += 8;
  const tab = activeTab;
  let prods = tab === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.tag === tab);
  prods = prods.slice(0, displayedCount);
  document.getElementById('homeProductGrid').innerHTML = prods.map(p => productCard(p)).join('');
}

function setView(view, btn) {
  currentView = view;
  document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderShopProducts(currentProducts);
}

// ── PRODUCT DETAIL ────────────────────────────────────
function openProduct(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  const discPct = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : null;
  const related = PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4);
  document.getElementById('productDetail').innerHTML = `
    <div class="product-detail-wrap">
      <div class="breadcrumb-bar">
        <a href="#" onclick="showPage('home-page')">Home</a> › 
        <a href="#" onclick="filterCat('${p.cat}')">${p.cat}</a> › 
        <span>${p.name}</span>
      </div>
      <div class="product-detail-main">
        <div class="product-detail-img">
          <div class="big-emoji">${p.emoji}</div>
          ${discPct ? `<div class="detail-badge">-${discPct}%</div>` : ''}
          ${p.badge ? `<div class="detail-badge" style="background:#2ecc71">${p.badge}</div>` : ''}
        </div>
        <div class="product-detail-info">
          <div class="product-cat" style="margin-bottom:8px">${p.cat}</div>
          <h1 class="detail-title">${p.name}</h1>
          <div class="product-rating" style="margin:12px 0">
            <span class="stars" style="font-size:18px">${renderStars(p.rating)}</span>
            <span style="color:#666;margin-left:8px">${p.rating} (${p.reviews} reviews)</span>
          </div>
          <div class="detail-price-row">
            <span class="detail-price">Br ${p.price.toLocaleString()}</span>
            ${p.oldPrice ? `<span class="detail-old-price">Br ${p.oldPrice.toLocaleString()}</span><span class="detail-discount">Save ${discPct}%</span>` : ''}
          </div>
          <p class="detail-desc">${p.desc}</p>
          <div class="detail-meta">
            <span><i class="ti ti-check-circle" style="color:#27ae60"></i> In Stock</span>
            <span><i class="ti ti-truck"></i> Delivery: 200 Br in Addis Ababa</span>
            <span><i class="ti ti-refresh"></i> 7-day return policy</span>
          </div>
          <div class="detail-qty-row">
            <label>Qty:</label>
            <div class="qty-controls">
              <button onclick="this.nextElementSibling.value=Math.max(1,+this.nextElementSibling.value-1)">−</button>
              <input type="number" value="1" min="1" id="detailQty" style="width:50px;text-align:center;border:1px solid #ddd;padding:6px;border-radius:6px"/>
              <button onclick="this.previousElementSibling.value=+this.previousElementSibling.value+1">+</button>
            </div>
          </div>
          <div class="detail-actions">
            <button class="add-to-cart-btn big-cart-btn" onclick="addToCart(${p.id})">
              <i class="ti ti-shopping-cart"></i> Add to Cart
            </button>
            <button class="wish-detail-btn ${wishlist.has(p.id) ? 'wished' : ''}" onclick="toggleWish(event,${p.id});this.classList.toggle('wished')">
              <i class="ti ti-heart"></i>
            </button>
          </div>
        </div>
      </div>
      ${related.length ? `
      <div class="related-products">
        <h3 class="section-title">Related <span>Products</span></h3>
        <div class="product-grid" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">
          ${related.map(r => productCard(r)).join('')}
        </div>
      </div>` : ''}
    </div>`;
  showPage('product-page');
}

// ── QUICK VIEW ────────────────────────────────────────
function openQuickView(e, id) {
  e.stopPropagation();
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  document.getElementById('quickViewModal').innerHTML = `
    <button class="modal-close" onclick="closeModal()"><i class="ti ti-x"></i></button>
    <div class="modal-body">
      <div class="modal-img"><div style="font-size:80px">${p.emoji}</div></div>
      <div class="modal-info">
        <div class="product-cat">${p.cat}</div>
        <h2 style="font-size:1.3rem;margin:8px 0">${p.name}</h2>
        <div class="product-rating">${renderStars(p.rating)} (${p.reviews})</div>
        <div class="detail-price-row" style="margin:12px 0">
          <span class="detail-price">Br ${p.price.toLocaleString()}</span>
          ${p.oldPrice ? `<span class="detail-old-price">Br ${p.oldPrice.toLocaleString()}</span>` : ''}
        </div>
        <p style="font-size:14px;color:#555;line-height:1.6;margin-bottom:16px">${p.desc}</p>
        <div style="display:flex;gap:10px">
          <button class="add-to-cart-btn" style="flex:1" onclick="addToCart(${p.id});closeModal()">
            <i class="ti ti-shopping-cart"></i> Add to Cart
          </button>
          <button class="add-to-cart-btn" style="background:#1a1a2e" onclick="openProduct(${p.id});closeModal()">
            View Details
          </button>
        </div>
      </div>
    </div>`;
  document.getElementById('modalOverlay').classList.add('open');
  document.getElementById('quickViewModal').classList.add('open');
}
function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.getElementById('quickViewModal').classList.remove('open');
}

// ── CART ──────────────────────────────────────────────
function addToCart(id) {
  const p = PRODUCTS.find(x => x.id === id);
  const ex = cart.find(x => x.id === id);
  if (ex) ex.qty++;
  else cart.push({ ...p, qty: 1 });
  updateCartBadge();
  showToast(`${p.name} added to cart!`, 'success');
  renderCartDrawer();
}

function updateCartBadge() {
  const total = cart.reduce((a, x) => a + x.qty, 0);
  document.getElementById('cartBadge').textContent = total;
  document.getElementById('cartDrawerCount').textContent = total ? `(${total})` : '';
}

function toggleCart() {
  document.getElementById('cartDrawer').classList.toggle('open');
  document.getElementById('cartOverlay').classList.toggle('open');
  renderCartDrawer();
}

function renderCartDrawer() {
  const el = document.getElementById('cartDrawerItems');
  const foot = document.getElementById('cartDrawerFoot');
  if (!cart.length) {
    el.innerHTML = `<div class="empty-cart-msg"><span style="font-size:48px">🛒</span><p>Your cart is empty</p></div>`;
    foot.innerHTML = '';
    return;
  }
  el.innerHTML = cart.map(item => `
    <div class="cart-drawer-item">
      <div class="cdi-img">${item.emoji}</div>
      <div class="cdi-info">
        <p class="cdi-name">${item.name}</p>
        <p class="cdi-price">Br ${(item.price * item.qty).toLocaleString()}</p>
        <div class="cdi-qty">
          <button onclick="changeCartQty(${item.id},-1)">−</button>
          <span>${item.qty}</span>
          <button onclick="changeCartQty(${item.id},1)">+</button>
          <button class="cdi-remove" onclick="removeFromCart(${item.id})"><i class="ti ti-trash"></i></button>
        </div>
      </div>
    </div>`).join('');
  const subtotal = cart.reduce((a, x) => a + x.price * x.qty, 0);
  const delivery = 200;
  foot.innerHTML = `
    <div class="cart-totals">
      <div class="ct-row"><span>Subtotal</span><span>Br ${subtotal.toLocaleString()}</span></div>
      <div class="ct-row"><span>Delivery (Addis)</span><span>Br ${delivery}</span></div>
      <div class="ct-row total"><span>Total</span><span>Br ${(subtotal + delivery).toLocaleString()}</span></div>
    </div>
    <button class="checkout-btn" onclick="showPage('cart-page');toggleCart()">View Cart & Checkout <i class="ti ti-arrow-right"></i></button>`;
}

function changeCartQty(id, delta) {
  const item = cart.find(x => x.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(x => x.id !== id);
  updateCartBadge();
  renderCartDrawer();
  if (currentPage === 'cart-page') renderCartPage();
}

function removeFromCart(id) {
  cart = cart.filter(x => x.id !== id);
  updateCartBadge();
  renderCartDrawer();
  if (currentPage === 'cart-page') renderCartPage();
}

function renderCartPage() {
  const el = document.getElementById('cartItemsPage');
  const summaryEl = document.getElementById('cartSummary');
  if (!cart.length) {
    el.innerHTML = `<div class="empty-state"><span style="font-size:64px">🛒</span><p>Your cart is empty</p><button class="add-to-cart-btn" onclick="showPage('home-page')">Continue Shopping</button></div>`;
    summaryEl.innerHTML = '';
    return;
  }
  el.innerHTML = `
    <table class="cart-table">
      <thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Total</th><th></th></tr></thead>
      <tbody>${cart.map(item => `
        <tr>
          <td><div style="display:flex;align-items:center;gap:12px"><span style="font-size:32px">${item.emoji}</span><div><div style="font-weight:600">${item.name}</div><div style="font-size:12px;color:#888">${item.cat}</div></div></div></td>
          <td>Br ${item.price.toLocaleString()}</td>
          <td>
            <div class="cdi-qty">
              <button onclick="changeCartQty(${item.id},-1)">−</button>
              <span>${item.qty}</span>
              <button onclick="changeCartQty(${item.id},1)">+</button>
            </div>
          </td>
          <td style="font-weight:700">Br ${(item.price * item.qty).toLocaleString()}</td>
          <td><button onclick="removeFromCart(${item.id})" style="background:none;border:none;cursor:pointer;color:#e74c3c;font-size:18px"><i class="ti ti-trash"></i></button></td>
        </tr>`).join('')}
      </tbody>
    </table>`;
  const subtotal = cart.reduce((a, x) => a + x.price * x.qty, 0);
  summaryEl.innerHTML = `
    <div class="ct-row"><span>Subtotal</span><span>Br ${subtotal.toLocaleString()}</span></div>
    <div class="ct-row"><span>Delivery (Addis Ababa)</span><span>Br 200</span></div>
    <div class="ct-row" style="font-size:14px;color:#888"><span>Payment</span><span>Telebirr / CBE Birr / COD</span></div>
    <div class="ct-row total"><span>Total</span><span>Br ${(subtotal + 200).toLocaleString()}</span></div>`;
}

// ── WISHLIST ──────────────────────────────────────────
function toggleWish(e, id) {
  e.stopPropagation();
  wishlist.has(id) ? wishlist.delete(id) : wishlist.add(id);
  document.getElementById('wishBadge').textContent = wishlist.size;
  showToast(wishlist.has(id) ? 'Added to wishlist!' : 'Removed from wishlist', wishlist.has(id) ? 'success' : 'info');
  // re-render current grid
  const grid = document.querySelector('.product-grid');
  if (grid) {
    const cards = grid.querySelectorAll('[data-id]');
    cards.forEach(card => {
      const cid = parseInt(card.dataset.id);
      const btn = card.querySelector('.pa-btn');
      if (btn && card.querySelector('.ti-heart, .ti-heart-filled')) {
        const icon = btn.querySelector('i');
        if (icon) {
          icon.className = wishlist.has(cid) ? 'ti ti-heart-filled' : 'ti ti-heart';
          btn.classList.toggle('wished', wishlist.has(cid));
        }
      }
    });
  }
}

function renderWishlistPage() {
  const el = document.getElementById('wishlistGrid');
  const items = PRODUCTS.filter(p => wishlist.has(p.id));
  if (!items.length) {
    el.innerHTML = `<div class="empty-state"><span style="font-size:64px">❤️</span><p>Your wishlist is empty</p><button class="add-to-cart-btn" onclick="showPage('home-page')">Browse Products</button></div>`;
    return;
  }
  el.innerHTML = items.map(p => productCard(p)).join('');
}

// ── TOAST ─────────────────────────────────────────────
let toastTimer;
function showToast(msg, type = 'info') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}
