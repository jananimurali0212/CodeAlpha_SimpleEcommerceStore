import {
  CATEGORIES,
  COUNTRIES,
  FREE_SHIPPING_THRESHOLD_USD,
  addToCart,
  convertUsdAmount,
  createOrder,
  formatCurrencyAmount,
  formatPrice,
  getActiveCountryConfig,
  getCart,
  getCurrentUser,
  getGuestCountry,
  getMyOrders,
  getProductById,
  getProducts,
  loginUser,
  logoutUser,
  registerUser,
  removeFromCart,
  resetCatalogStock,
  setGuestCountry,
  updateCartQuantity,
} from './api.js';

const HERO_IMAGE = '/src/assets/images/hero_kanso_studio_1797515599771.jpg';

const state = {
  category: 'All',
  search: '',
  sort: 'featured',
  products: [],
  cart: {
    items: [],
    subtotal: 0,
    shipping: 0,
    total: 0,
    subtotalInCurrency: 0,
    shippingInCurrency: 0,
    totalInCurrency: 0,
    currency: 'USD',
    country: 'US',
    exchangeRate: 1,
    itemCount: 0,
  },
  user: null,
  activeCountry: getActiveCountryConfig(null),
  orders: [],
  selectedProduct: null,
  pdpQty: 1,
  pdpError: '',
  cartOpen: false,
  cartError: '',
  shippingForm: {
    fullName: '',
    address: '',
    city: '',
    postalCode: '',
  },
  authOpen: false,
  authTab: 'login',
  authNotice: '',
  authError: '',
  pendingCheckout: false,
  ordersOpen: false,
  confirmedOrder: null,
  toastTimer: null,
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatOrderDate(iso) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function getSvgIllustration(svgType) {
  const stroke = '#292524';
  const muted = '#78716c';
  const accent = '#312e81';

  switch (svgType) {
    case 'charger':
      return `
        <svg viewBox="0 0 280 210" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M188 122 C222 122, 236 144, 258 144" stroke="${muted}" stroke-width="2.5" stroke-linecap="round"/>
          <rect x="64" y="52" width="152" height="114" rx="22" fill="#E0E0DA" stroke="${stroke}" stroke-width="2"/>
          <rect x="64" y="44" width="152" height="114" rx="22" fill="#F4F4F0" stroke="${stroke}" stroke-width="2"/>
          <circle cx="140" cy="101" r="34" stroke="${stroke}" stroke-width="1.75"/>
          <circle cx="140" cy="101" r="24" stroke="${accent}" stroke-width="1.75" stroke-dasharray="4 4"/>
          <line x1="140" y1="138" x2="140" y2="146" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="64" y1="180" x2="216" y2="180" stroke="${muted}" stroke-width="1" stroke-dasharray="3 3"/>
          <circle cx="64" cy="180" r="2" fill="${muted}"/>
          <circle cx="216" cy="180" r="2" fill="${muted}"/>
        </svg>`;
    case 'jacket':
      return `
        <svg viewBox="0 0 280 210" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M98 34 L118 28 Q140 40 162 28 L182 34 L224 64 L208 158 L184 154 L184 78 L184 176 L96 176 L96 78 L96 154 L72 158 L56 64 Z" fill="#E6E7E2" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M118 28 L140 52 L162 28" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
          <line x1="140" y1="52" x2="140" y2="176" stroke="${stroke}" stroke-width="1.75"/>
          <rect x="104" y="114" width="26" height="34" rx="2" fill="#F4F4F0" stroke="${stroke}" stroke-width="1.5"/>
          <rect x="150" y="114" width="26" height="34" rx="2" fill="#F4F4F0" stroke="${stroke}" stroke-width="1.5"/>
          <rect x="150" y="70" width="22" height="24" rx="2" fill="#F4F4F0" stroke="${stroke}" stroke-width="1.5"/>
          <circle cx="140" cy="68" r="2.5" fill="${accent}"/>
          <circle cx="140" cy="96" r="2.5" fill="${accent}"/>
          <circle cx="140" cy="124" r="2.5" fill="${accent}"/>
          <circle cx="140" cy="152" r="2.5" fill="${accent}"/>
        </svg>`;
    case 'crewneck':
      return `
        <svg viewBox="0 0 280 210" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M104 36 Q140 58 176 36 L222 64 L204 102 L182 88 L182 174 L98 174 L98 88 L76 102 L58 64 Z" fill="#DCDCD6" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M104 36 Q140 66 176 36" stroke="${stroke}" stroke-width="2" fill="none"/>
          <path d="M108 42 Q140 70 172 42" stroke="${muted}" stroke-width="1.5" fill="none"/>
          <line x1="98" y1="164" x2="182" y2="164" stroke="${muted}" stroke-width="1.5"/>
          <line x1="112" y1="112" x2="168" y2="112" stroke="${muted}" stroke-width="1" stroke-dasharray="3 3"/>
        </svg>`;
    case 'pourover':
      return `
        <svg viewBox="0 0 280 210" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M96 40 L184 40 L158 92 L122 92 Z" fill="#F4F4F0" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
          <line x1="114" y1="54" x2="128" y2="86" stroke="${muted}" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="140" y1="50" x2="140" y2="86" stroke="${muted}" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="166" y1="54" x2="152" y2="86" stroke="${muted}" stroke-width="1.5" stroke-linecap="round"/>
          <rect x="114" y="92" width="52" height="10" rx="2" fill="#D5C7B2" stroke="${stroke}" stroke-width="1.75"/>
          <path d="M120 102 L160 102 L176 168 Q178 178 166 178 L114 178 Q102 178 104 168 Z" fill="#E8E8E3" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M165 118 C188 118, 188 158, 173 158" stroke="${stroke}" stroke-width="2" fill="none"/>
          <path d="M108 150 Q140 156 172 150" stroke="${accent}" stroke-width="1.5" stroke-dasharray="3 3"/>
        </svg>`;
    case 'sneakers':
      return `
        <svg viewBox="0 0 280 210" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M52 140 L228 140 Q236 140 234 152 Q232 162 218 162 L56 162 Q46 162 46 150 Q46 140 52 140 Z" fill="#DFD5C5" stroke="${stroke}" stroke-width="2"/>
          <path d="M56 140 L62 84 Q76 98 96 92 L120 74 L178 112 Q212 118 228 140 Z" fill="#F4F4F0" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
          <line x1="128" y1="88" x2="140" y2="80" stroke="${accent}" stroke-width="2" stroke-linecap="round"/>
          <line x1="140" y1="96" x2="152" y2="88" stroke="${accent}" stroke-width="2" stroke-linecap="round"/>
          <line x1="152" y1="104" x2="164" y2="96" stroke="${accent}" stroke-width="2" stroke-linecap="round"/>
          <path d="M62 116 Q96 122 114 140" stroke="${muted}" stroke-width="1.5" stroke-dasharray="3 3"/>
        </svg>`;
    case 'bottle':
      return `
        <svg viewBox="0 0 280 210" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M126 30 Q140 20 154 30" stroke="${stroke}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <rect x="122" y="34" width="36" height="16" rx="3" fill="#2A2A27" stroke="${stroke}" stroke-width="1.75"/>
          <path d="M124 50 L156 50 L166 72 L166 172 Q166 180 156 180 L124 180 Q114 180 114 172 L114 72 Z" fill="#E3E6E2" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
          <line x1="114" y1="74" x2="166" y2="74" stroke="${muted}" stroke-width="1.5"/>
          <rect x="130" y="96" width="20" height="4" rx="2" fill="${accent}"/>
          <line x1="126" y1="86" x2="126" y2="164" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
        </svg>`;
    case 'headphones':
      return `
        <svg viewBox="0 0 280 210" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M84 112 C84 62, 196 62, 196 112" stroke="${stroke}" stroke-width="6" stroke-linecap="round"/>
          <rect x="68" y="106" width="28" height="54" rx="12" fill="#D8D8D2" stroke="${stroke}" stroke-width="2"/>
          <rect x="184" y="106" width="28" height="54" rx="12" fill="#D8D8D2" stroke="${stroke}" stroke-width="2"/>
        </svg>`;
    case 'keyboard':
      return `
        <svg viewBox="0 0 280 210" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="44" y="72" width="192" height="72" rx="8" fill="#E4E4DE" stroke="${stroke}" stroke-width="2"/>
          <rect x="56" y="84" width="168" height="48" rx="4" fill="#F6F6F2" stroke="${muted}" stroke-width="1.5"/>
          <rect x="98" y="114" width="84" height="10" rx="2" fill="#D5D5CE"/>
        </svg>`;
    case 'overshirt':
      return getSvgIllustration('jacket');
    case 'tote':
      return `
        <svg viewBox="0 0 280 210" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M108 74 C108 38, 172 38, 172 74" stroke="${stroke}" stroke-width="3" fill="none"/>
          <path d="M82 74 L198 74 L188 172 L92 172 Z" fill="#DFE2DC" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        </svg>`;
    case 'lamp':
      return `
        <svg viewBox="0 0 280 210" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M92 98 C92 54, 188 54, 188 98 Z" fill="#F8F5EB" stroke="${stroke}" stroke-width="2"/>
          <line x1="140" y1="98" x2="140" y2="156" stroke="${stroke}" stroke-width="3"/>
          <rect x="110" y="156" width="60" height="16" rx="4" fill="#D2D2CC" stroke="${stroke}" stroke-width="2"/>
        </svg>`;
    default:
      return `
        <svg viewBox="0 0 280 210" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="88" y="54" width="104" height="104" rx="12" fill="#E4E4DE" stroke="${stroke}" stroke-width="2"/>
        </svg>`;
  }
}

function renderProductMedia(product, isEager = false) {
  const fallback = `<div class="product-svg-stage" style="${product.image ? 'display:none;' : ''}">${getSvgIllustration(product.svgType)}</div>`;
  if (!product.image) {
    return fallback;
  }
  return `
    <img
      class="product-media-img"
      src="${escapeHtml(product.image)}"
      alt="${escapeHtml(product.title)}"
      referrerpolicy="no-referrer"
      loading="${isEager ? 'eager' : 'lazy'}"
      onerror="this.style.display='none'; if(this.nextElementSibling){this.nextElementSibling.style.display='flex';}"
    />
    ${fallback}
  `;
}

function getInCartQty(productId) {
  const found = state.cart.items.find((item) => item.productId === productId);
  return found ? found.quantity : 0;
}

function showToast(message) {
  const toastEl = document.getElementById('toast-banner');
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');
  if (state.toastTimer) {
    clearTimeout(state.toastTimer);
  }
  state.toastTimer = setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 2600);
}

function buildShell() {
  const root = document.getElementById('app');
  if (!root) return;

  root.innerHTML = `
    <header class="site-header">
      <div class="container header-inner">
        <a href="#top" class="brand-link" id="brand-home-btn" aria-label="Kova Home">
          <svg class="brand-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="4" />
            <path d="M9 7v10M15 7l-5 5 5 5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span>Kova</span>
        </a>

        <nav class="header-nav" aria-label="Product Categories">
          ${CATEGORIES.map(
            (cat) => `
              <button
                type="button"
                class="nav-filter-btn ${state.category === cat ? 'is-active' : ''}"
                data-category-select="${escapeHtml(cat)}"
              >
                ${escapeHtml(cat)}
              </button>
            `
          ).join('')}
        </nav>

        <div class="header-actions">
          <div class="header-search">
            <svg class="header-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="20" y1="20" x2="16.5" y2="16.5" />
            </svg>
            <label for="desktop-search" class="sr-only">Search products</label>
            <input
              id="desktop-search"
              class="search-input"
              type="search"
              placeholder="Search Kova..."
              autocomplete="off"
            />
            <button type="button" id="desktop-search-clear" class="search-clear-btn" aria-label="Clear search" hidden>
              &times;
            </button>
          </div>

          <div id="header-country-slot"></div>

          <button type="button" id="account-trigger-btn" class="icon-action-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" />
            </svg>
            <span id="account-btn-label">Sign In</span>
          </button>

          <button type="button" id="cart-trigger-btn" class="cart-trigger-btn" aria-label="Open shopping cart">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M6 7h12l1 13H5L6 7z" />
              <path d="M9 7V5a3 3 0 0 1 6 0v2" />
            </svg>
            <span>Cart</span>
            <span id="cart-count-badge" class="cart-count tabular-nums">0</span>
            <span id="cart-subtotal-preview" class="cart-subtotal-preview tabular-nums" hidden></span>
          </button>
        </div>
      </div>
    </header>

    <main id="top">
      <section class="hero-section">
        <div class="container hero-grid">
          <div class="hero-copy">
            <p class="hero-kicker">Kova &middot; Everyday goods, priced in your local currency</p>
            <h1 class="hero-title">Thoughtful everyday essentials, built to last.</h1>
            <p class="hero-description">
              Discover wireless audio, organic cotton apparel, stoneware kitchen tools, and durable daily carry with transparent local currency pricing across seven regions.
            </p>
            <div class="hero-cta-row">
              <a href="#catalog" class="btn-primary">Explore Kova</a>
              <button type="button" id="hero-orders-btn" class="btn-secondary">Order History</button>
            </div>
          </div>

          <div class="hero-media-frame">
            <img
              class="hero-media-img"
              src="${HERO_IMAGE}"
              alt="Kova studio desk lamp, wireless speaker, and ceramic vessel on natural stone console"
              referrerpolicy="no-referrer"
            />
          </div>
        </div>
      </section>

      <section id="catalog" class="catalog-section" aria-labelledby="catalog-heading">
        <div class="container">
          <div class="catalog-header">
            <div>
              <h2 id="catalog-heading" class="section-heading">Featured Collection</h2>
              <p id="catalog-meta" class="section-meta">Showing 9 objects</p>
            </div>

            <div class="catalog-controls">
              <div class="segmented-tabs" role="tablist" aria-label="Filter by category">
                ${CATEGORIES.map(
                  (cat) => `
                    <button
                      type="button"
                      role="tab"
                      aria-selected="${state.category === cat ? 'true' : 'false'}"
                      class="segmented-tab ${state.category === cat ? 'is-active' : ''}"
                      data-category-select="${escapeHtml(cat)}"
                    >
                      ${escapeHtml(cat)}
                    </button>
                  `
                ).join('')}
              </div>

              <label for="sort-select" class="sr-only">Sort products</label>
              <select id="sort-select" class="sort-select">
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div class="mobile-search-wrap">
            <div class="header-search" style="width: 100%;">
              <svg class="header-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <line x1="20" y1="20" x2="16.5" y2="16.5" />
              </svg>
              <label for="mobile-search" class="sr-only">Search products</label>
              <input
                id="mobile-search"
                class="search-input"
                type="search"
                placeholder="Search electronics, apparel, home..."
                autocomplete="off"
              />
            </div>
          </div>

          <div id="product-grid" class="product-grid" aria-live="polite"></div>
        </div>
      </section>

      <section class="standards-section" aria-label="Store Standards">
        <div class="container standards-grid">
          <div class="standard-item">
            <h3>Material Provenance</h3>
            <p>Every item is milled, woven, or fired in small audited runs using solid aluminum, extrafine merino, and natural stoneware.</p>
          </div>
          <div class="standard-item">
            <h3>Multi-Region Pricing</h3>
            <p>Browse and pay in your local currency with transparent checkout totals locked at purchase time across seven supported regions.</p>
          </div>
          <div class="standard-item">
            <h3>Two-Year Care &amp; Repair</h3>
            <p>Hardware and textile goods include full parts support and straightforward warranty coverage tracked under your account.</p>
          </div>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="container footer-inner">
        <span>Kova &copy; 2026 &middot; Everyday goods, priced in your local currency</span>
        <div class="footer-links">
          <button type="button" class="footer-link-btn" data-category-select="Audio & Tech">Audio &amp; Tech</button>
          <button type="button" class="footer-link-btn" data-category-select="Apparel">Apparel</button>
          <button type="button" class="footer-link-btn" data-category-select="Home & Kitchen">Home &amp; Kitchen</button>
          <button type="button" class="footer-link-btn" data-category-select="Everyday Carry">Everyday Carry</button>
          <button type="button" class="footer-link-btn" id="footer-orders-btn">Account &amp; Orders</button>
        </div>
      </div>
    </footer>

    <!-- Backdrop Scrim -->
    <div id="backdrop-scrim" class="backdrop-scrim" aria-hidden="true"></div>

    <!-- Slide-out Shopping Cart Drawer -->
    <aside id="cart-drawer" class="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title" aria-hidden="true">
      <div class="drawer-header">
        <h2 id="cart-drawer-title" class="drawer-title">Shopping Cart</h2>
        <button type="button" id="close-cart-btn" class="close-icon-btn" aria-label="Close shopping cart">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
      <div id="cart-drawer-body" class="drawer-body"></div>
      <div id="cart-drawer-footer" class="drawer-footer"></div>
    </aside>

    <!-- Product Details Modal -->
    <div id="pdp-modal-layer" class="modal-layer" role="dialog" aria-modal="true" aria-labelledby="pdp-modal-title" aria-hidden="true">
      <div class="modal-dialog modal-pdp">
        <div class="modal-header">
          <h2 id="pdp-modal-title" class="modal-title">Object Details</h2>
          <button type="button" id="close-pdp-btn" class="close-icon-btn" aria-label="Close product details">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div id="pdp-modal-content" class="modal-content"></div>
      </div>
    </div>

    <!-- Auth Modal -->
    <div id="auth-modal-layer" class="modal-layer" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title" aria-hidden="true">
      <div class="modal-dialog modal-auth">
        <div class="modal-header">
          <h2 id="auth-modal-title" class="modal-title">Account Access</h2>
          <button type="button" id="close-auth-btn" class="close-icon-btn" aria-label="Close account modal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div id="auth-modal-content" class="modal-content"></div>
      </div>
    </div>

    <!-- Orders & Confirmation Modal -->
    <div id="orders-modal-layer" class="modal-layer" role="dialog" aria-modal="true" aria-labelledby="orders-modal-title" aria-hidden="true">
      <div class="modal-dialog modal-orders">
        <div class="modal-header">
          <h2 id="orders-modal-title" class="modal-title">Account &amp; Orders</h2>
          <button type="button" id="close-orders-btn" class="close-icon-btn" aria-label="Close orders modal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div id="orders-modal-content" class="modal-content"></div>
      </div>
    </div>

    <!-- Live Toast Notification -->
    <div class="toast-region" aria-live="polite" aria-atomic="true">
      <div id="toast-banner" class="toast-banner"></div>
    </div>
  `;
}

function renderHeaderState() {
  state.activeCountry = getActiveCountryConfig(state.user);

  document.querySelectorAll('[data-category-select]').forEach((btn) => {
    const isMatch = btn.getAttribute('data-category-select') === state.category;
    if (btn.classList.contains('nav-filter-btn') || btn.classList.contains('segmented-tab')) {
      btn.classList.toggle('is-active', isMatch);
      if (btn.getAttribute('role') === 'tab') {
        btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      }
    }
  });

  const countrySlot = document.getElementById('header-country-slot');
  if (countrySlot) {
    if (state.user) {
      const cfg = state.activeCountry;
      countrySlot.innerHTML = `
        <span
          class="country-locked-tag"
          title="Active account region: ${escapeHtml(cfg.name)} (${escapeHtml(cfg.currency)})"
        >
          ${escapeHtml(cfg.code)} &middot; ${escapeHtml(cfg.currency)} ${escapeHtml(cfg.symbol)}
        </span>
      `;
    } else {
      const guestCode = getGuestCountry();
      countrySlot.innerHTML = `
        <label for="guest-country-select" class="sr-only">Country and currency</label>
        <select id="guest-country-select" class="country-select" aria-label="Select country and currency">
          ${COUNTRIES.map(
            (c) => `
              <option value="${escapeHtml(c.code)}" ${c.code === guestCode ? 'selected' : ''}>
                ${escapeHtml(c.code)} &middot; ${escapeHtml(c.currency)} ${escapeHtml(c.symbol)}
              </option>
            `
          ).join('')}
        </select>
      `;
    }
  }

  const badge = document.getElementById('cart-count-badge');
  if (badge) {
    badge.textContent = String(state.cart.itemCount);
  }

  const subtotalPreview = document.getElementById('cart-subtotal-preview');
  if (subtotalPreview) {
    if (state.cart.itemCount > 0) {
      const cfg = state.activeCountry;
      subtotalPreview.textContent = `· ${formatCurrencyAmount(
        state.cart.subtotalInCurrency,
        cfg.currency,
        cfg.locale,
        cfg.decimals
      )}`;
      subtotalPreview.hidden = false;
    } else {
      subtotalPreview.textContent = '';
      subtotalPreview.hidden = true;
    }
  }

  const accountLabel = document.getElementById('account-btn-label');
  if (accountLabel) {
    if (state.user) {
      const firstName = state.user.name.split(' ')[0];
      accountLabel.textContent = `${firstName} · Orders`;
    } else {
      accountLabel.textContent = 'Sign In';
    }
  }

  const clearBtn = document.getElementById('desktop-search-clear');
  if (clearBtn) {
    clearBtn.hidden = !state.search.trim();
  }
}

function renderCatalog() {
  const grid = document.getElementById('product-grid');
  const meta = document.getElementById('catalog-meta');
  if (!grid || !meta) return;

  const activeCfg = state.activeCountry;
  const count = state.products.length;
  const catLabel = state.category === 'All' ? 'all categories' : state.category;
  const searchSuffix = state.search.trim() ? ` matching "${state.search.trim()}"` : '';
  meta.textContent = `Showing ${count} object${count === 1 ? '' : 's'} in ${catLabel}${searchSuffix} · Prices in ${activeCfg.currency}`;

  if (count === 0) {
    grid.innerHTML = `
      <div class="empty-catalog" style="grid-column: 1 / -1;">
        <h3>No matching products found</h3>
        <p>Try clearing your search query or switching back to all categories.</p>
        <button type="button" id="reset-filters-btn" class="btn-secondary">Clear Filters</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = state.products
    .map((product) => {
      const inCart = getInCartQty(product.id);
      const remaining = Math.max(0, product.stock - inCart);

      let stockLabel = `${product.stock} in stock`;
      let stockClass = '';
      if (product.stock <= 0) {
        stockLabel = 'Out of stock';
        stockClass = 'stock-text-out';
      } else if (product.stock <= 3) {
        stockLabel = `Only ${product.stock} left`;
        stockClass = 'stock-text-low';
      }

      let btnLabel = 'Add to Cart';
      let disabled = false;
      if (product.stock <= 0) {
        btnLabel = 'Sold Out';
        disabled = true;
      } else if (remaining <= 0) {
        btnLabel = 'Max in Cart';
        disabled = true;
      }

      const displayPrice = formatPrice(product.price, activeCfg.code);

      return `
        <article class="product-card" data-product-id="${escapeHtml(product.id)}">
          <button type="button" class="product-media-btn" data-open-pdp="${escapeHtml(product.id)}" aria-label="View details for ${escapeHtml(product.title)}">
            ${renderProductMedia(product)}
          </button>
          <div class="product-body">
            <div class="product-meta-line">
              <span>${escapeHtml(product.category)}</span>
              <span aria-hidden="true">&middot;</span>
              <span class="${stockClass} tabular-nums">${escapeHtml(stockLabel)}</span>
            </div>
            <button type="button" class="product-title-btn" data-open-pdp="${escapeHtml(product.id)}">
              ${escapeHtml(product.title)}
            </button>
            <div class="product-footer">
              <span class="product-price tabular-nums">${escapeHtml(displayPrice)}</span>
              <button
                type="button"
                class="btn-add-card"
                data-add-cart="${escapeHtml(product.id)}"
                ${disabled ? 'disabled' : ''}
              >
                ${escapeHtml(btnLabel)}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderCartDrawer() {
  const body = document.getElementById('cart-drawer-body');
  const footer = document.getElementById('cart-drawer-footer');
  if (!body || !footer) return;

  const activeCfg = state.activeCountry;
  const { items, subtotalInCurrency, shippingInCurrency, totalInCurrency } = state.cart;

  if (items.length === 0) {
    body.innerHTML = `
      <div class="drawer-empty">
        <p>Your shopping cart is currently empty.</p>
        <button type="button" id="empty-browse-btn" class="btn-secondary">Explore Kova</button>
      </div>
    `;
    footer.innerHTML = `
      <div class="summary-rows">
        <div class="summary-row total-row">
          <span>Total (${escapeHtml(activeCfg.currency)})</span>
          <span class="tabular-nums">${escapeHtml(formatCurrencyAmount(0, activeCfg.currency, activeCfg.locale, activeCfg.decimals))}</span>
        </div>
      </div>
      <button type="button" class="btn-primary full-width" disabled>Place Order</button>
    `;
    return;
  }

  const errorBanner = state.cartError
    ? `<div class="inline-alert inline-alert-error" role="alert">${escapeHtml(state.cartError)}</div>`
    : '';

  body.innerHTML = `
    ${errorBanner}
    <div class="cart-item-list">
      ${items
        .map(({ product, quantity }) => {
          const unitInCurrency = convertUsdAmount(product.price, activeCfg.currency);
          const lineInCurrency = Number((unitInCurrency * quantity).toFixed(activeCfg.decimals));
          const formattedUnit = formatCurrencyAmount(unitInCurrency, activeCfg.currency, activeCfg.locale, activeCfg.decimals);
          const formattedLine = formatCurrencyAmount(lineInCurrency, activeCfg.currency, activeCfg.locale, activeCfg.decimals);

          return `
            <div class="cart-item">
              <div class="cart-thumb">
                ${
                  product.image
                    ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}" referrerpolicy="no-referrer" />`
                    : getSvgIllustration(product.svgType)
                }
              </div>
              <div>
                <div class="cart-item-top">
                  <h3 class="cart-item-title">${escapeHtml(product.title)}</h3>
                  <span class="cart-item-line-total tabular-nums">${escapeHtml(formattedLine)}</span>
                </div>
                <div class="cart-item-meta tabular-nums">
                  ${escapeHtml(formattedUnit)} each &middot; ${product.stock} available
                </div>
                <div class="cart-item-controls">
                  <div class="qty-stepper" role="group" aria-label="Quantity for ${escapeHtml(product.title)}">
                    <button type="button" class="qty-btn" data-cart-dec="${escapeHtml(product.id)}" aria-label="Decrease quantity">&minus;</button>
                    <span class="qty-value tabular-nums">${quantity}</span>
                    <button
                      type="button"
                      class="qty-btn"
                      data-cart-inc="${escapeHtml(product.id)}"
                      aria-label="Increase quantity"
                      ${quantity >= product.stock ? 'disabled' : ''}
                    >+</button>
                  </div>
                  <button type="button" class="remove-item-btn" data-cart-remove="${escapeHtml(product.id)}">Remove</button>
                </div>
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;

  const shippingDefaultName = state.shippingForm.fullName || (state.user ? state.user.name : '');
  const ctaText = state.user ? `Place Order (${activeCfg.currency})` : 'Sign In to Place Order';
  const freeThresholdLabel = formatPrice(FREE_SHIPPING_THRESHOLD_USD, activeCfg.code);
  const formattedSubtotal = formatCurrencyAmount(subtotalInCurrency, activeCfg.currency, activeCfg.locale, activeCfg.decimals);
  const formattedShipping =
    shippingInCurrency === 0
      ? 'Free'
      : formatCurrencyAmount(shippingInCurrency, activeCfg.currency, activeCfg.locale, activeCfg.decimals);
  const formattedTotal = formatCurrencyAmount(totalInCurrency, activeCfg.currency, activeCfg.locale, activeCfg.decimals);

  footer.innerHTML = `
    <div class="checkout-shipping-block">
      <p class="checkout-block-title">Delivery Details (${escapeHtml(activeCfg.name)})</p>
      <div class="shipping-grid">
        <div class="field-group full-span">
          <label for="ship-name" class="sr-only">Full Name</label>
          <input id="ship-name" class="text-input" type="text" placeholder="Recipient full name" value="${escapeHtml(shippingDefaultName)}" />
        </div>
        <div class="field-group full-span">
          <label for="ship-address" class="sr-only">Street Address</label>
          <input id="ship-address" class="text-input" type="text" placeholder="Street address" value="${escapeHtml(state.shippingForm.address)}" />
        </div>
        <div class="field-group">
          <label for="ship-city" class="sr-only">City</label>
          <input id="ship-city" class="text-input" type="text" placeholder="City" value="${escapeHtml(state.shippingForm.city)}" />
        </div>
        <div class="field-group">
          <label for="ship-postal" class="sr-only">Postal Code</label>
          <input id="ship-postal" class="text-input" type="text" placeholder="Postal code" value="${escapeHtml(state.shippingForm.postalCode)}" />
        </div>
      </div>
    </div>

    <div class="summary-rows">
      <div class="summary-row">
        <span>Subtotal</span>
        <span class="tabular-nums">${escapeHtml(formattedSubtotal)}</span>
      </div>
      <div class="summary-row">
        <span>Shipping ${shippingInCurrency === 0 ? `(Free over ${escapeHtml(freeThresholdLabel)})` : ''}</span>
        <span class="tabular-nums">${escapeHtml(formattedShipping)}</span>
      </div>
      <div class="summary-row total-row">
        <span>Total (${escapeHtml(activeCfg.currency)})</span>
        <span class="tabular-nums">${escapeHtml(formattedTotal)}</span>
      </div>
    </div>

    <button type="button" id="place-order-btn" class="btn-primary full-width">
      ${escapeHtml(ctaText)}
    </button>
  `;
}

function renderPdpModal() {
  const container = document.getElementById('pdp-modal-content');
  const product = state.selectedProduct;
  if (!container || !product) return;

  const activeCfg = state.activeCountry;
  const inCart = getInCartQty(product.id);
  const remaining = Math.max(0, product.stock - inCart);

  let availability = `${product.stock} in stock`;
  let availabilityClass = '';
  if (product.stock <= 0) {
    availability = 'Out of stock';
    availabilityClass = 'stock-text-out';
  } else if (remaining <= 0) {
    availability = `All ${product.stock} available units are in your cart`;
    availabilityClass = 'stock-text-low';
  } else if (product.stock <= 3) {
    availability = `Only ${product.stock} left in stock`;
    availabilityClass = 'stock-text-low';
  }

  const clampedQty = remaining > 0 ? Math.min(Math.max(1, state.pdpQty), remaining) : 1;
  state.pdpQty = clampedQty;

  const displayPrice = formatPrice(product.price, activeCfg.code);

  container.innerHTML = `
    <div class="pdp-grid">
      <div class="pdp-media">
        ${renderProductMedia(product, true)}
      </div>
      <div>
        <div class="pdp-kicker">${escapeHtml(product.category)} &middot; ${escapeHtml(product.sku)}</div>
        <h3 class="pdp-title">${escapeHtml(product.title)}</h3>
        <div class="pdp-price tabular-nums">${escapeHtml(displayPrice)}</div>
        <p class="pdp-description">${escapeHtml(product.description)}</p>

        <div class="pdp-specs">
          <div class="pdp-spec-row">
            <span class="pdp-spec-label">Material</span>
            <span class="pdp-spec-val">${escapeHtml(product.material)}</span>
          </div>
          <div class="pdp-spec-row">
            <span class="pdp-spec-label">Specifications</span>
            <span class="pdp-spec-val">${escapeHtml(product.dimensions)}</span>
          </div>
          <div class="pdp-spec-row">
            <span class="pdp-spec-label">Availability</span>
            <span class="pdp-spec-val ${availabilityClass} tabular-nums">${escapeHtml(availability)}</span>
          </div>
        </div>

        ${
          state.pdpError
            ? `<div class="inline-alert inline-alert-error" role="alert">${escapeHtml(state.pdpError)}</div>`
            : ''
        }

        <div class="pdp-purchase-row">
          <div class="qty-stepper" role="group" aria-label="Select quantity">
            <button type="button" id="pdp-qty-dec" class="qty-btn" ${remaining <= 0 || clampedQty <= 1 ? 'disabled' : ''} aria-label="Decrease quantity">&minus;</button>
            <span id="pdp-qty-val" class="qty-value tabular-nums">${remaining > 0 ? clampedQty : 0}</span>
            <button type="button" id="pdp-qty-inc" class="qty-btn" ${remaining <= 0 || clampedQty >= remaining ? 'disabled' : ''} aria-label="Increase quantity">+</button>
          </div>
          <button type="button" id="pdp-add-btn" class="btn-primary" style="flex:1;" ${remaining <= 0 ? 'disabled' : ''}>
            ${product.stock <= 0 ? 'Out of Stock' : remaining <= 0 ? 'Maximum in Cart' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderAuthModal() {
  const container = document.getElementById('auth-modal-content');
  if (!container) return;

  const isLogin = state.authTab === 'login';

  container.innerHTML = `
    <div class="auth-tabs" role="tablist">
      <button type="button" role="tab" aria-selected="${isLogin}" class="auth-tab ${isLogin ? 'is-active' : ''}" data-auth-tab="login">Sign In</button>
      <button type="button" role="tab" aria-selected="${!isLogin}" class="auth-tab ${!isLogin ? 'is-active' : ''}" data-auth-tab="register">Create Account</button>
    </div>

    ${
      state.authNotice
        ? `<div class="inline-alert inline-alert-info">${escapeHtml(state.authNotice)}</div>`
        : ''
    }
    ${
      state.authError
        ? `<div class="inline-alert inline-alert-error" role="alert">${escapeHtml(state.authError)}</div>`
        : ''
    }

    ${
      isLogin
        ? `
        <form id="login-form" class="form-stack" novalidate>
          <div class="field-group">
            <label for="login-email" class="field-label">Email Address</label>
            <input id="login-email" class="text-input" type="email" required placeholder="you@example.com" autocomplete="email" />
          </div>
          <div class="field-group">
            <label for="login-password" class="field-label">Password</label>
            <input id="login-password" class="text-input" type="password" required placeholder="Enter password" autocomplete="current-password" />
          </div>
          <button type="submit" class="btn-primary full-width">Sign In</button>
        </form>
        <div class="demo-hint">
          <span>Demo account: <code>demo@kova.store</code> (US &middot; USD)</span>
          <button type="button" id="fill-demo-btn" class="link-inline-btn">Fill Demo Credentials</button>
        </div>
      `
        : `
        <form id="register-form" class="form-stack" novalidate>
          <div class="field-group">
            <label for="reg-name" class="field-label">Full Name</label>
            <input id="reg-name" class="text-input" type="text" required placeholder="Aarav Mehta" autocomplete="name" />
          </div>
          <div class="field-group">
            <label for="reg-email" class="field-label">Email Address</label>
            <input id="reg-email" class="text-input" type="email" required placeholder="you@example.com" autocomplete="email" />
          </div>
          <div class="field-group">
            <label for="reg-country" class="field-label">Country &amp; Preferred Currency</label>
            <select id="reg-country" class="text-input" required>
              <option value="">Select your country...</option>
              ${COUNTRIES.map(
                (c) => `
                  <option value="${escapeHtml(c.code)}">
                    ${escapeHtml(c.name)} &mdash; ${escapeHtml(c.currency)} (${escapeHtml(c.symbol)})
                  </option>
                `
              ).join('')}
            </select>
          </div>
          <div class="field-group">
            <label for="reg-password" class="field-label">Password (min 6 characters)</label>
            <input id="reg-password" class="text-input" type="password" required placeholder="Create a password" autocomplete="new-password" />
          </div>
          <div class="field-group">
            <label for="reg-confirm-password" class="field-label">Confirm Password</label>
            <input id="reg-confirm-password" class="text-input" type="password" required placeholder="Re-enter password" autocomplete="new-password" />
          </div>
          <button type="submit" class="btn-primary full-width">Create Account</button>
        </form>
      `
    }
  `;
}

function renderOrdersModal() {
  const container = document.getElementById('orders-modal-content');
  if (!container || !state.user) return;

  const userCountry = state.activeCountry;

  const confirmationHtml = state.confirmedOrder
    ? (() => {
        const ord = state.confirmedOrder;
        const formattedConfirmedTotal = formatCurrencyAmount(
          ord.total_amount ?? ord.totalUsd ?? 0,
          ord.currency || 'USD',
          ord.locale || 'en-US',
          ord.decimals ?? 2
        );
        return `
          <div class="order-confirmation-box" role="status">
            <h3>Order #${escapeHtml(ord.id)} Confirmed &mdash; Preparing Shipment</h3>
            <p>
              Thank you, ${escapeHtml(ord.shippingAddress.fullName)}. A receipt for ${escapeHtml(formattedConfirmedTotal)} (${escapeHtml(ord.currency || 'USD')}) has been recorded under ${escapeHtml(state.user.email)}.
            </p>
          </div>
        `;
      })()
    : '';

  const ordersHtml =
    state.orders.length === 0
      ? `
      <div class="empty-catalog" style="padding: 40px 20px;">
        <h3>No orders placed yet</h3>
        <p>When you place an order, your receipt and locked currency summary will appear here.</p>
        <button type="button" id="orders-browse-btn" class="btn-secondary">Explore Kova</button>
      </div>
    `
      : `
      <div class="orders-list">
        ${state.orders
          .map((order) => {
            const ordCurrency = order.currency || 'USD';
            const ordLocale = order.locale || 'en-US';
            const ordDecimals = order.decimals ?? (ordCurrency === 'JPY' ? 0 : 2);
            const ordTotal = order.total_amount ?? order.total ?? order.totalUsd ?? 0;
            const rateUsed = order.exchange_rate_used ?? 1;
            const formattedOrderTotal = formatCurrencyAmount(ordTotal, ordCurrency, ordLocale, ordDecimals);

            return `
              <article class="order-card">
                <div class="order-card-head">
                  <div class="order-id-line">
                    <span class="order-id-code">#${escapeHtml(order.id)}</span>
                    <span aria-hidden="true">&middot;</span>
                    <span>${escapeHtml(formatOrderDate(order.createdAt))}</span>
                    <span aria-hidden="true">&middot;</span>
                    <span>${escapeHtml(ordCurrency)} (1 USD = ${Number(rateUsed).toFixed(2)} ${escapeHtml(ordCurrency)})</span>
                  </div>
                  <span class="order-status-text">${escapeHtml(order.status)}</span>
                </div>
                <div class="order-card-items">
                  ${order.items
                    .map((item) => {
                      const lineVal = item.line_total_in_currency ?? item.lineTotal ?? 0;
                      const formattedLine = formatCurrencyAmount(lineVal, ordCurrency, ordLocale, ordDecimals);
                      return `
                        <div class="order-line-item">
                          <span>${escapeHtml(item.title)} &times; <span class="tabular-nums">${item.quantity}</span></span>
                          <span class="tabular-nums">${escapeHtml(formattedLine)}</span>
                        </div>
                      `;
                    })
                    .join('')}
                </div>
                <div class="order-card-foot">
                  <span>Ship to: ${escapeHtml(order.shippingAddress.fullName)}, ${escapeHtml(order.shippingAddress.address)}, ${escapeHtml(order.shippingAddress.city)} ${escapeHtml(order.shippingAddress.postalCode)}</span>
                  <span class="order-total-val tabular-nums">Total: ${escapeHtml(formattedOrderTotal)}</span>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;

  container.innerHTML = `
    <div class="account-bar">
      <div class="account-identity">
        Signed in as <strong>${escapeHtml(state.user.name)}</strong> (${escapeHtml(state.user.email)}) &middot; ${escapeHtml(userCountry.name)} (${escapeHtml(userCountry.currency)})
      </div>
      <div class="account-bar-actions">
        <button type="button" id="reset-stock-btn" class="link-inline-btn">Restore Demo Stock</button>
        <button type="button" id="logout-btn" class="btn-secondary" style="min-height: 36px; padding: 6px 14px; font-size: 0.8125rem;">Sign Out</button>
      </div>
    </div>
    ${confirmationHtml}
    ${ordersHtml}
  `;
}

function syncOverlays() {
  const scrim = document.getElementById('backdrop-scrim');
  const cartDrawer = document.getElementById('cart-drawer');
  const pdpModal = document.getElementById('pdp-modal-layer');
  const authModal = document.getElementById('auth-modal-layer');
  const ordersModal = document.getElementById('orders-modal-layer');

  const anyOpen = state.cartOpen || Boolean(state.selectedProduct) || state.authOpen || state.ordersOpen;
  if (scrim) {
    scrim.classList.toggle('is-open', anyOpen);
    scrim.setAttribute('aria-hidden', anyOpen ? 'false' : 'true');
  }
  if (cartDrawer) {
    cartDrawer.classList.toggle('is-open', state.cartOpen);
    cartDrawer.setAttribute('aria-hidden', state.cartOpen ? 'false' : 'true');
  }
  if (pdpModal) {
    const open = Boolean(state.selectedProduct);
    pdpModal.classList.toggle('is-open', open);
    pdpModal.setAttribute('aria-hidden', open ? 'false' : 'true');
  }
  if (authModal) {
    authModal.classList.toggle('is-open', state.authOpen);
    authModal.setAttribute('aria-hidden', state.authOpen ? 'false' : 'true');
  }
  if (ordersModal) {
    ordersModal.classList.toggle('is-open', state.ordersOpen);
    ordersModal.setAttribute('aria-hidden', state.ordersOpen ? 'false' : 'true');
  }

  document.body.style.overflow = anyOpen ? 'hidden' : '';
}

function closeAllOverlays() {
  state.cartOpen = false;
  state.selectedProduct = null;
  state.authOpen = false;
  state.ordersOpen = false;
  state.pdpError = '';
  state.authError = '';
  state.cartError = '';
  syncOverlays();
}

async function refreshProducts() {
  const res = await getProducts({
    category: state.category,
    search: state.search,
    sort: state.sort,
  });
  if (res.ok) {
    state.products = res.data;
    renderHeaderState();
    renderCatalog();
  }
}

async function refreshCart() {
  const res = await getCart();
  if (res.ok) {
    state.cart = res.data;
    renderHeaderState();
    renderCartDrawer();
    renderCatalog();
    if (state.selectedProduct) {
      const latest = await getProductById(state.selectedProduct.id);
      if (latest.ok) {
        state.selectedProduct = latest.data;
        renderPdpModal();
      }
    }
  }
}

async function openOrdersView(confirmedOrder = null) {
  if (!state.user) {
    state.authNotice = 'Sign in or create an account to view your orders.';
    state.authError = '';
    state.authOpen = true;
    state.cartOpen = false;
    state.selectedProduct = null;
    state.ordersOpen = false;
    renderAuthModal();
    syncOverlays();
    return;
  }

  const res = await getMyOrders();
  state.orders = res.ok ? res.data : [];
  state.confirmedOrder = confirmedOrder;
  state.cartOpen = false;
  state.selectedProduct = null;
  state.authOpen = false;
  state.ordersOpen = true;
  renderOrdersModal();
  syncOverlays();
}

function openAuthModal(tab = 'login', notice = '') {
  state.authTab = tab;
  state.authNotice = notice;
  state.authError = '';
  state.cartOpen = false;
  state.selectedProduct = null;
  state.ordersOpen = false;
  state.authOpen = true;
  renderAuthModal();
  syncOverlays();
}

function bindEvents() {
  const desktopSearch = document.getElementById('desktop-search');
  const mobileSearch = document.getElementById('mobile-search');
  const desktopClear = document.getElementById('desktop-search-clear');
  const sortSelect = document.getElementById('sort-select');

  const handleSearchInput = (value, sourceId) => {
    state.search = value;
    if (sourceId !== 'desktop-search' && desktopSearch) desktopSearch.value = value;
    if (sourceId !== 'mobile-search' && mobileSearch) mobileSearch.value = value;
    refreshProducts();
  };

  desktopSearch?.addEventListener('input', (e) => handleSearchInput(e.target.value, 'desktop-search'));
  mobileSearch?.addEventListener('input', (e) => handleSearchInput(e.target.value, 'mobile-search'));

  desktopClear?.addEventListener('click', () => {
    handleSearchInput('', 'clear');
    desktopSearch?.focus();
  });

  sortSelect?.addEventListener('change', (e) => {
    state.sort = e.target.value;
    refreshProducts();
  });

  // Guest country/currency selector (delegated on header-country-slot since it re-renders on auth state changes)
  document.getElementById('header-country-slot')?.addEventListener('change', async (e) => {
    const target = e.target;
    if (target instanceof HTMLSelectElement && target.id === 'guest-country-select') {
      const chosen = setGuestCountry(target.value);
      renderHeaderState();
      await refreshCart();
      showToast(`Currency set to ${chosen.name} (${chosen.currency} ${chosen.symbol})`);
    }
  });

  document.getElementById('brand-home-btn')?.addEventListener('click', () => {
    state.category = 'All';
    state.search = '';
    if (desktopSearch) desktopSearch.value = '';
    if (mobileSearch) mobileSearch.value = '';
    refreshProducts();
  });

  document.getElementById('cart-trigger-btn')?.addEventListener('click', () => {
    state.cartError = '';
    state.selectedProduct = null;
    state.authOpen = false;
    state.ordersOpen = false;
    state.cartOpen = true;
    renderCartDrawer();
    syncOverlays();
  });

  document.getElementById('account-trigger-btn')?.addEventListener('click', () => {
    if (state.user) {
      openOrdersView(null);
    } else {
      openAuthModal('login', '');
    }
  });

  document.getElementById('hero-orders-btn')?.addEventListener('click', () => openOrdersView(null));
  document.getElementById('footer-orders-btn')?.addEventListener('click', () => openOrdersView(null));

  document.getElementById('close-cart-btn')?.addEventListener('click', closeAllOverlays);
  document.getElementById('close-pdp-btn')?.addEventListener('click', closeAllOverlays);
  document.getElementById('close-auth-btn')?.addEventListener('click', closeAllOverlays);
  document.getElementById('close-orders-btn')?.addEventListener('click', closeAllOverlays);
  document.getElementById('backdrop-scrim')?.addEventListener('click', closeAllOverlays);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllOverlays();
    }
  });

  // Persist shipping form inputs as user types
  document.getElementById('cart-drawer-footer')?.addEventListener('input', (e) => {
    const target = e.target;
    if (target.id === 'ship-name') state.shippingForm.fullName = target.value;
    if (target.id === 'ship-address') state.shippingForm.address = target.value;
    if (target.id === 'ship-city') state.shippingForm.city = target.value;
    if (target.id === 'ship-postal') state.shippingForm.postalCode = target.value;
  });

  // Global delegated click handler
  document.addEventListener('click', async (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;

    const catBtn = target.closest('[data-category-select]');
    if (catBtn) {
      state.category = catBtn.getAttribute('data-category-select') || 'All';
      await refreshProducts();
      if (catBtn.classList.contains('nav-filter-btn') || catBtn.classList.contains('footer-link-btn')) {
        document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    if (target.closest('#reset-filters-btn')) {
      state.category = 'All';
      state.search = '';
      if (desktopSearch) desktopSearch.value = '';
      if (mobileSearch) mobileSearch.value = '';
      await refreshProducts();
      return;
    }

    const pdpBtn = target.closest('[data-open-pdp]');
    if (pdpBtn) {
      const id = pdpBtn.getAttribute('data-open-pdp');
      const res = await getProductById(id);
      if (res.ok) {
        state.selectedProduct = res.data;
        state.pdpQty = 1;
        state.pdpError = '';
        state.cartOpen = false;
        state.authOpen = false;
        state.ordersOpen = false;
        renderPdpModal();
        syncOverlays();
      }
      return;
    }

    const addCartBtn = target.closest('[data-add-cart]');
    if (addCartBtn) {
      const id = addCartBtn.getAttribute('data-add-cart');
      const res = await addToCart(id, 1);
      if (!res.ok) {
        showToast(res.error);
        return;
      }
      await refreshCart();
      const added = res.data.items.find((i) => i.productId === id);
      showToast(`Added ${added ? added.product.title : 'item'} to cart`);
      return;
    }

    if (target.closest('#pdp-qty-dec')) {
      state.pdpQty = Math.max(1, state.pdpQty - 1);
      state.pdpError = '';
      renderPdpModal();
      return;
    }

    if (target.closest('#pdp-qty-inc') && state.selectedProduct) {
      const maxAvail = Math.max(1, state.selectedProduct.stock - getInCartQty(state.selectedProduct.id));
      state.pdpQty = Math.min(maxAvail, state.pdpQty + 1);
      state.pdpError = '';
      renderPdpModal();
      return;
    }

    if (target.closest('#pdp-add-btn') && state.selectedProduct) {
      const res = await addToCart(state.selectedProduct.id, state.pdpQty);
      if (!res.ok) {
        state.pdpError = res.error;
        renderPdpModal();
        return;
      }
      const addedTitle = state.selectedProduct.title;
      state.selectedProduct = null;
      await refreshCart();
      state.cartOpen = true;
      renderCartDrawer();
      syncOverlays();
      showToast(`Added ${addedTitle} to cart`);
      return;
    }

    if (target.closest('#empty-browse-btn')) {
      closeAllOverlays();
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    const decBtn = target.closest('[data-cart-dec]');
    if (decBtn) {
      const id = decBtn.getAttribute('data-cart-dec');
      const item = state.cart.items.find((i) => i.productId === id);
      if (item) {
        const res = await updateCartQuantity(id, item.quantity - 1);
        state.cartError = res.ok ? '' : res.error;
        await refreshCart();
      }
      return;
    }

    const incBtn = target.closest('[data-cart-inc]');
    if (incBtn) {
      const id = incBtn.getAttribute('data-cart-inc');
      const item = state.cart.items.find((i) => i.productId === id);
      if (item) {
        const res = await updateCartQuantity(id, item.quantity + 1);
        state.cartError = res.ok ? '' : res.error;
        await refreshCart();
      }
      return;
    }

    const remBtn = target.closest('[data-cart-remove]');
    if (remBtn) {
      const id = remBtn.getAttribute('data-cart-remove');
      await removeFromCart(id);
      state.cartError = '';
      await refreshCart();
      return;
    }

    if (target.closest('#place-order-btn')) {
      const nameEl = document.getElementById('ship-name');
      const addrEl = document.getElementById('ship-address');
      const cityEl = document.getElementById('ship-city');
      const postalEl = document.getElementById('ship-postal');

      state.shippingForm = {
        fullName: nameEl ? nameEl.value : state.shippingForm.fullName,
        address: addrEl ? addrEl.value : state.shippingForm.address,
        city: cityEl ? cityEl.value : state.shippingForm.city,
        postalCode: postalEl ? postalEl.value : state.shippingForm.postalCode,
      };

      if (!state.user) {
        state.pendingCheckout = true;
        openAuthModal('login', 'Sign in or create an account to complete your order.');
        return;
      }

      const res = await createOrder(state.shippingForm);
      if (!res.ok) {
        state.cartError = res.error;
        renderCartDrawer();
        return;
      }

      state.cartError = '';
      state.shippingForm = { fullName: state.user.name, address: '', city: '', postalCode: '' };
      await refreshCart();
      await refreshProducts();
      await openOrdersView(res.data);
      showToast(`Order #${res.data.id} confirmed in ${res.data.currency}`);
      return;
    }

    const authTabBtn = target.closest('[data-auth-tab]');
    if (authTabBtn) {
      state.authTab = authTabBtn.getAttribute('data-auth-tab') || 'login';
      state.authError = '';
      renderAuthModal();
      return;
    }

    if (target.closest('#fill-demo-btn')) {
      const emailInput = document.getElementById('login-email');
      const passInput = document.getElementById('login-password');
      if (emailInput) emailInput.value = 'demo@kova.store';
      if (passInput) passInput.value = 'kova123';
      return;
    }

    if (target.closest('#logout-btn')) {
      await logoutUser();
      state.user = null;
      state.orders = [];
      state.confirmedOrder = null;
      closeAllOverlays();
      await refreshCart();
      showToast('Signed out · Guest currency restored');
      return;
    }

    if (target.closest('#reset-stock-btn')) {
      await resetCatalogStock();
      await refreshProducts();
      await refreshCart();
      showToast('Catalog stock restored to initial inventory');
      return;
    }

    if (target.closest('#orders-browse-btn')) {
      closeAllOverlays();
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    }
  });

  // Delegated form submission for Login and Registration
  document.addEventListener('submit', async (e) => {
    const form = e.target;
    if (!(form instanceof HTMLFormElement)) return;

    if (form.id === 'login-form') {
      e.preventDefault();
      const email = document.getElementById('login-email')?.value || '';
      const password = document.getElementById('login-password')?.value || '';
      const res = await loginUser({ email, password });

      if (!res.ok) {
        state.authError = res.error;
        renderAuthModal();
        return;
      }

      state.user = res.data;
      state.authError = '';
      state.authNotice = '';
      if (!state.shippingForm.fullName) {
        state.shippingForm.fullName = state.user.name;
      }
      await refreshCart();

      if (state.pendingCheckout) {
        state.pendingCheckout = false;
        state.authOpen = false;
        state.cartOpen = true;
        renderCartDrawer();
        syncOverlays();
        showToast(`Welcome back to Kova · Currency set to ${state.activeCountry.currency}`);
      } else {
        await openOrdersView(null);
        showToast(`Welcome back to Kova, ${state.user.name} (${state.activeCountry.currency})`);
      }
      return;
    }

    if (form.id === 'register-form') {
      e.preventDefault();
      const name = document.getElementById('reg-name')?.value || '';
      const email = document.getElementById('reg-email')?.value || '';
      const country = document.getElementById('reg-country')?.value || '';
      const password = document.getElementById('reg-password')?.value || '';
      const confirmPassword = document.getElementById('reg-confirm-password')?.value || '';

      const res = await registerUser({ name, email, country, password, confirmPassword });

      if (!res.ok) {
        state.authError = res.error;
        renderAuthModal();
        return;
      }

      state.user = res.data;
      state.authError = '';
      state.authNotice = '';
      if (!state.shippingForm.fullName) {
        state.shippingForm.fullName = state.user.name;
      }
      await refreshCart();

      if (state.pendingCheckout) {
        state.pendingCheckout = false;
        state.authOpen = false;
        state.cartOpen = true;
        renderCartDrawer();
        syncOverlays();
        showToast(`Welcome to Kova · Pricing set to ${state.activeCountry.name} (${state.activeCountry.currency})`);
      } else {
        await openOrdersView(null);
        showToast(`Welcome to Kova, ${state.user.name} (${state.activeCountry.currency})`);
      }
    }
  });
}

export async function initStorefront() {
  buildShell();
  bindEvents();

  const userRes = await getCurrentUser();
  if (userRes.ok) {
    state.user = userRes.data;
  }

  state.activeCountry = getActiveCountryConfig(state.user);

  const [productsRes, cartRes] = await Promise.all([
    getProducts({ category: state.category, search: state.search, sort: state.sort }),
    getCart(),
  ]);

  if (productsRes.ok) {
    state.products = productsRes.data;
  }
  if (cartRes.ok) {
    state.cart = cartRes.data;
  }

  renderHeaderState();
  renderCatalog();
  renderCartDrawer();
}
