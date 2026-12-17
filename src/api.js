/**
 * Kova — Storefront Data, Multi-Currency Engine & Mock REST API Layer
 *
 * All functions follow an async REST-client contract returning `{ ok, data, error }`
 * backed by localStorage. Base prices are stored in USD and converted dynamically
 * via `EXCHANGE_RATES`, clean retail display rounding, and `Intl.NumberFormat`.
 * Orders lock `currency`, `exchange_rate_used`, `unit_price_in_currency`, and
 * `total_amount` at purchase time so order history stays immutable.
 */

const STORAGE_KEYS = {
  PRODUCTS: 'kova_store_products_v1',
  USERS: 'kova_store_users_v1',
  SESSION: 'kova_store_session_v1',
  CART: 'kova_store_cart_v1',
  ORDERS: 'kova_store_orders_v1',
  GUEST_COUNTRY: 'kova_store_guest_country_v1',
};

export const CATEGORIES = ['All', 'Audio & Tech', 'Apparel', 'Home & Kitchen', 'Everyday Carry'];

export const COUNTRIES = [
  { code: 'US', name: 'United States', currency: 'USD', symbol: '$', locale: 'en-US', decimals: 2 },
  { code: 'IN', name: 'India', currency: 'INR', symbol: '₹', locale: 'en-IN', decimals: 0 },
  { code: 'GB', name: 'United Kingdom', currency: 'GBP', symbol: '£', locale: 'en-GB', decimals: 2 },
  { code: 'EU', name: 'European Union', currency: 'EUR', symbol: '€', locale: 'en-IE', decimals: 2 },
  { code: 'JP', name: 'Japan', currency: 'JPY', symbol: '¥', locale: 'ja-JP', decimals: 0 },
  { code: 'AE', name: 'UAE', currency: 'AED', symbol: 'د.إ', locale: 'en-AE', decimals: 2 },
  { code: 'AU', name: 'Australia', currency: 'AUD', symbol: 'A$', locale: 'en-AU', decimals: 2 },
];

/**
 * Exchange rates relative to 1 USD (base currency).
 * Swap with a live FX rate fetch without affecting historical locked orders.
 */
export const EXCHANGE_RATES = {
  USD: 1.0,
  INR: 84.5,
  GBP: 0.79,
  EUR: 0.92,
  JPY: 152.0,
  AED: 3.67,
  AUD: 1.54,
};

export const FREE_SHIPPING_THRESHOLD_USD = 100;
export const FLAT_SHIPPING_FEE_USD = 8.99;

export const INITIAL_PRODUCTS = [
  {
    id: 'kova-studio-headphones',
    sku: 'KV-AT-01',
    title: 'Studio Wireless Headphones',
    category: 'Audio & Tech',
    price: 149.0,
    stock: 8,
    image: '/src/assets/images/product_anc_headphones_1797515601920.jpg',
    svgType: 'headphones',
    material: 'Anodized Aluminum & Acoustic Wool',
    dimensions: '195 × 170 × 82 mm · 295 g',
    description:
      'Lightweight over-ear wireless headphones tuned for balanced everyday listening and quiet commutes. Includes hybrid active noise cancellation, 40-hour USB-C battery life, and breathable memory-foam ear cushions.',
  },
  {
    id: 'kova-tactile-keyboard',
    sku: 'KV-AT-02',
    title: 'Tactile 65% Keyboard',
    category: 'Audio & Tech',
    price: 119.0,
    stock: 6,
    image: '/src/assets/images/product_mech_keyboard_1797515601313.jpg',
    svgType: 'keyboard',
    material: 'CNC Aluminum Frame & PBT Keycaps',
    dimensions: '318 × 114 × 29 mm · 1.15 kg',
    description:
      'Gasket-mounted 65% mechanical keyboard built for crisp, quiet desk typing. Features hot-swappable tactile switches, sound-dampening layers, and seamless Bluetooth + USB-C switching across three devices.',
  },
  {
    id: 'kova-cotton-tee',
    sku: 'KV-AP-01',
    title: 'Heavyweight Cotton Tee',
    category: 'Apparel',
    price: 29.0,
    stock: 18,
    image: null,
    svgType: 'crewneck',
    material: '100% Combed Organic Cotton (280 gsm)',
    dimensions: 'Relaxed Drop-Shoulder Fit · Sizes XS–XL',
    description:
      'Everyday heavyweight jersey tee knit from long-staple organic cotton for a structured, breathable drape. Pre-shrunk with a dense ribbed collar that holds its shape wash after wash.',
  },
  {
    id: 'kova-merino-overshirt',
    sku: 'KV-AP-02',
    title: 'Merino Wool Overshirt',
    category: 'Apparel',
    price: 98.0,
    stock: 11,
    image: '/src/assets/images/product_merino_overshirt_1797515600957.jpg',
    svgType: 'overshirt',
    material: '100% Fine Merino Wool Twill (320 gsm)',
    dimensions: 'Modern Tailored Cut · Sizes S–XL',
    description:
      'Versatile mid-layer woven from naturally temperature-regulating merino wool. Finished with matte corozo buttons, hidden side-seam pockets, and clean interior seams for effortless daily layering.',
  },
  {
    id: 'kova-canvas-sneakers',
    sku: 'KV-AP-03',
    title: 'Canvas Low-Top Sneakers',
    category: 'Apparel',
    price: 84.0,
    stock: 7,
    image: null,
    svgType: 'sneakers',
    material: '14 oz Organic Duck Canvas & Natural Rubber',
    dimensions: 'Vulcanized Cup Sole · EU 37–45',
    description:
      'Low-profile everyday sneakers crafted from breathable heavy duck canvas and natural gum rubber outsoles. Built with cushioned cork-foam insoles for all-day walking comfort.',
  },
  {
    id: 'kova-desk-lamp',
    sku: 'KV-HK-01',
    title: 'Opal Glass Desk Lamp',
    category: 'Home & Kitchen',
    price: 74.0,
    stock: 2,
    image: '/src/assets/images/product_brass_lamp_1797515602308.jpg',
    svgType: 'lamp',
    material: 'Brushed Steel Base & Opal Glass Shade',
    dimensions: '210 × 210 × 320 mm · 2700K–4500K LED',
    description:
      'Sculptural desk and bedside lamp with stepless rotary dimming and adjustable warm-to-daylight color temperature. Casts glare-free diffused illumination ideal for late-evening reading and focused work.',
  },
  {
    id: 'kova-pourover-set',
    sku: 'KV-HK-02',
    title: 'Stoneware Pour-Over Set',
    category: 'Home & Kitchen',
    price: 48.0,
    stock: 12,
    image: null,
    svgType: 'pourover',
    material: 'Ash-Glazed Stoneware & White Oak',
    dimensions: '120 × 120 × 215 mm · 600 ml',
    description:
      'Hand-finished stoneware coffee dripper and matching server with internal spiral ribs for smooth, even extraction. Includes a removable oiled oak collar and 50 unbleached paper filters.',
  },
  {
    id: 'kova-canvas-carryall',
    sku: 'KV-EC-01',
    title: 'Waxed Canvas Carryall',
    category: 'Everyday Carry',
    price: 64.0,
    stock: 9,
    image: '/src/assets/images/product_canvas_tote_1797515600871.jpg',
    svgType: 'tote',
    material: '18 oz Waxed Canvas & Bridle Leather',
    dimensions: '410 × 310 × 150 mm · 19 L',
    description:
      'Self-standing daily carryall made from water-resistant waxed canvas with vegetable-tanned leather straps. Includes a padded 16-inch laptop sleeve and quick-access interior key clip.',
  },
  {
    id: 'kova-steel-bottle',
    sku: 'KV-EC-02',
    title: 'Insulated Steel Bottle',
    category: 'Everyday Carry',
    price: 24.0,
    stock: 15,
    image: null,
    svgType: 'bottle',
    material: '18/8 Recycled Stainless Steel & Silicone',
    dimensions: '74 × 74 × 242 mm · 650 ml',
    description:
      'Double-wall vacuum insulated bottle that keeps water cold for 24 hours or tea hot for 12 hours without exterior condensation. Features a leak-proof wide-mouth cap and matte powder-coat finish.',
  },
];

const DEMO_USER_SEED = {
  id: 'usr-demo-01',
  name: 'Elena Vance',
  email: 'demo@kova.store',
  passwordHash: simpleHash('kova123'),
  country: 'US',
  currency: 'USD',
  createdAt: '2026-10-01T09:00:00.000Z',
};

function simpleHash(input) {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return `h_${Math.abs(hash).toString(36)}`;
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getCountryConfig(countryCode) {
  return COUNTRIES.find((c) => c.code === countryCode) || COUNTRIES[0];
}

export function getCountryByCurrency(currencyCode) {
  return COUNTRIES.find((c) => c.currency === currencyCode) || COUNTRIES[0];
}

export function getExchangeRate(currencyCode) {
  return EXCHANGE_RATES[currencyCode] ?? 1.0;
}

/**
 * Converts a base USD price into the target currency with natural retail rounding.
 * @param {number} usdAmount
 * @param {string} currencyCode
 * @param {number | null} [customRate]
 */
export function convertUsdAmount(usdAmount, currencyCode, customRate = null) {
  const base = Number(usdAmount || 0);
  if (base <= 0) return 0;

  const countryCfg = getCountryByCurrency(currencyCode);
  if (countryCfg.currency === 'USD' && customRate === null) {
    return Number(base.toFixed(2));
  }

  const rate = customRate ?? getExchangeRate(countryCfg.currency);
  const raw = base * rate;

  if (countryCfg.currency === 'JPY') {
    return Math.max(100, Math.round(raw / 100) * 100);
  }
  if (countryCfg.currency === 'INR') {
    return Math.max(50, Math.round(raw / 10) * 10);
  }

  if (raw >= 5) {
    return Number((Math.round(raw) - 0.01).toFixed(2));
  }
  return Number(raw.toFixed(countryCfg.decimals));
}

/**
 * Formats a base USD amount into the target country/currency using Intl.NumberFormat.
 * @param {number} usdAmount
 * @param {string} [countryCode]
 * @param {number | null} [customRate]
 */
export function formatPrice(usdAmount, countryCode = 'US', customRate = null) {
  const cfg = getCountryConfig(countryCode);
  const converted = convertUsdAmount(usdAmount, cfg.currency, customRate);
  return formatCurrencyAmount(converted, cfg.currency, cfg.locale, cfg.decimals);
}

/**
 * Formats an already-converted currency value (used for locked historical order totals & cart totals).
 * @param {number} amount
 * @param {string} currencyCode
 * @param {string | null} [localeOverride]
 * @param {number | null} [decimalsOverride]
 */
export function formatCurrencyAmount(amount, currencyCode = 'USD', localeOverride = null, decimalsOverride = null) {
  const cfg = getCountryByCurrency(currencyCode);
  const locale = localeOverride || cfg.locale;
  const decimals = decimalsOverride !== null ? decimalsOverride : cfg.decimals;

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: cfg.currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number(amount || 0));
  } catch {
    return `${cfg.symbol}${Number(amount || 0).toFixed(decimals)}`;
  }
}

export function getGuestCountry() {
  const saved = localStorage.getItem(STORAGE_KEYS.GUEST_COUNTRY);
  return COUNTRIES.some((c) => c.code === saved) ? saved : 'US';
}

export function setGuestCountry(countryCode) {
  const valid = getCountryConfig(countryCode);
  localStorage.setItem(STORAGE_KEYS.GUEST_COUNTRY, valid.code);
  return valid;
}

/**
 * Resolves the active country configuration: authenticated user's country takes priority over guest selection.
 */
export function getActiveCountryConfig(user = undefined) {
  const activeUser = user !== undefined ? user : readJson(STORAGE_KEYS.SESSION, null);
  if (activeUser && activeUser.country) {
    return getCountryConfig(activeUser.country);
  }
  return getCountryConfig(getGuestCountry());
}

function ensureSeedData() {
  const existingProducts = readJson(STORAGE_KEYS.PRODUCTS, null);
  if (!Array.isArray(existingProducts) || existingProducts.length === 0) {
    writeJson(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  }

  const existingUsers = readJson(STORAGE_KEYS.USERS, null);
  if (!Array.isArray(existingUsers) || existingUsers.length === 0) {
    writeJson(STORAGE_KEYS.USERS, [DEMO_USER_SEED]);
  } else {
    let usersMigrated = false;
    const normalizedUsers = existingUsers.map((u) => {
      if (!u.country || !u.currency) {
        usersMigrated = true;
        const cfg = getCountryConfig(u.country || 'US');
        return { ...u, country: cfg.code, currency: cfg.currency };
      }
      return u;
    });
    if (usersMigrated) {
      writeJson(STORAGE_KEYS.USERS, normalizedUsers);
    }
  }

  const existingSession = readJson(STORAGE_KEYS.SESSION, null);
  if (existingSession && (!existingSession.country || !existingSession.currency)) {
    const cfg = getCountryConfig(existingSession.country || 'US');
    writeJson(STORAGE_KEYS.SESSION, { ...existingSession, country: cfg.code, currency: cfg.currency });
  }

  const existingCart = readJson(STORAGE_KEYS.CART, null);
  if (!Array.isArray(existingCart)) {
    writeJson(STORAGE_KEYS.CART, []);
  }

  const existingOrders = readJson(STORAGE_KEYS.ORDERS, null);
  if (!Array.isArray(existingOrders)) {
    writeJson(STORAGE_KEYS.ORDERS, []);
  }
}

ensureSeedData();

/**
 * GET /api/products
 * @param {{ category?: string, search?: string, sort?: string }} [params]
 */
export async function getProducts(params = {}) {
  ensureSeedData();
  const { category = 'All', search = '', sort = 'featured' } = params;
  const allProducts = readJson(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);

  const normalizedSearch = search.trim().toLowerCase();
  let filtered = allProducts.filter((product) => {
    const matchesCategory = category === 'All' || product.category === category;
    const matchesSearch =
      !normalizedSearch ||
      product.title.toLowerCase().includes(normalizedSearch) ||
      product.category.toLowerCase().includes(normalizedSearch) ||
      product.description.toLowerCase().includes(normalizedSearch) ||
      product.material.toLowerCase().includes(normalizedSearch);
    return matchesCategory && matchesSearch;
  });

  if (sort === 'price-asc') {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    filtered = [...filtered].sort((a, b) => b.price - a.price);
  }

  return { ok: true, data: filtered, error: null };
}

/**
 * GET /api/products/:id
 * @param {string} productId
 */
export async function getProductById(productId) {
  ensureSeedData();
  const products = readJson(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  const found = products.find((p) => p.id === productId);
  if (!found) {
    return { ok: false, data: null, error: 'Product not found.' };
  }
  return { ok: true, data: found, error: null };
}

/**
 * POST /api/auth/register
 * @param {{ name: string, email: string, password: string, confirmPassword: string, country: string }} payload
 */
export async function registerUser({ name, email, password, confirmPassword, country }) {
  ensureSeedData();
  const cleanName = (name || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPassword = password || '';
  const cleanConfirm = confirmPassword ?? '';
  const cleanCountry = (country || '').trim().toUpperCase();

  if (cleanName.length < 2) {
    return { ok: false, data: null, error: 'Please enter your full name (at least 2 characters).' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, data: null, error: 'Please enter a valid email address.' };
  }
  const countryCfg = COUNTRIES.find((c) => c.code === cleanCountry);
  if (!countryCfg) {
    return { ok: false, data: null, error: 'Please select your country.' };
  }
  if (cleanPassword.length < 6) {
    return { ok: false, data: null, error: 'Password must be at least 6 characters long.' };
  }
  if (cleanPassword !== cleanConfirm) {
    return { ok: false, data: null, error: 'Passwords do not match.' };
  }

  const users = readJson(STORAGE_KEYS.USERS, []);
  const duplicate = users.some((u) => u.email.toLowerCase() === cleanEmail);
  if (duplicate) {
    return { ok: false, data: null, error: 'An account with this email already exists.' };
  }

  const newUser = {
    id: `usr-${Date.now().toString(36)}`,
    name: cleanName,
    email: cleanEmail,
    passwordHash: simpleHash(cleanPassword),
    country: countryCfg.code,
    currency: countryCfg.currency,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  writeJson(STORAGE_KEYS.USERS, users);

  const sessionUser = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    country: newUser.country,
    currency: newUser.currency,
  };
  writeJson(STORAGE_KEYS.SESSION, sessionUser);

  return { ok: true, data: sessionUser, error: null };
}

/**
 * POST /api/auth/login
 * @param {{ email: string, password: string }} payload
 */
export async function loginUser({ email, password }) {
  ensureSeedData();
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPassword = password || '';

  if (!cleanEmail || !cleanPassword) {
    return { ok: false, data: null, error: 'Please enter both email and password.' };
  }

  const users = readJson(STORAGE_KEYS.USERS, []);
  const matched = users.find(
    (u) => u.email.toLowerCase() === cleanEmail && u.passwordHash === simpleHash(cleanPassword)
  );

  if (!matched) {
    return { ok: false, data: null, error: 'Invalid email or password.' };
  }

  const countryCfg = getCountryConfig(matched.country);
  const sessionUser = {
    id: matched.id,
    name: matched.name,
    email: matched.email,
    country: countryCfg.code,
    currency: matched.currency || countryCfg.currency,
  };
  writeJson(STORAGE_KEYS.SESSION, sessionUser);

  return { ok: true, data: sessionUser, error: null };
}

/**
 * POST /api/auth/logout
 */
export async function logoutUser() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  return { ok: true, data: null, error: null };
}

/**
 * GET /api/auth/me
 */
export async function getCurrentUser() {
  ensureSeedData();
  const session = readJson(STORAGE_KEYS.SESSION, null);
  return { ok: true, data: session, error: null };
}

/**
 * GET /api/cart
 * Hydrates cart items with live product metadata and calculates totals in USD & active currency.
 */
export async function getCart() {
  ensureSeedData();
  const rawCart = readJson(STORAGE_KEYS.CART, []);
  const products = readJson(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  const activeCountry = getActiveCountryConfig();
  const rate = getExchangeRate(activeCountry.currency);

  const hydrated = [];
  let changed = false;

  for (const entry of rawCart) {
    const product = products.find((p) => p.id === entry.productId);
    if (!product || product.stock <= 0) {
      changed = true;
      continue;
    }
    const clampedQty = Math.min(Math.max(1, Number(entry.quantity) || 1), product.stock);
    if (clampedQty !== entry.quantity) {
      changed = true;
    }
    hydrated.push({
      productId: product.id,
      quantity: clampedQty,
      product,
    });
  }

  if (changed) {
    writeJson(
      STORAGE_KEYS.CART,
      hydrated.map((item) => ({ productId: item.productId, quantity: item.quantity }))
    );
  }

  const subtotalUsd = hydrated.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const itemCount = hydrated.reduce((sum, item) => sum + item.quantity, 0);
  const shippingUsd = subtotalUsd === 0 || subtotalUsd >= FREE_SHIPPING_THRESHOLD_USD ? 0 : FLAT_SHIPPING_FEE_USD;
  const totalUsd = subtotalUsd + shippingUsd;

  const subtotalConverted = hydrated.reduce(
    (sum, item) => sum + convertUsdAmount(item.product.price, activeCountry.currency, rate) * item.quantity,
    0
  );
  const shippingConverted =
    shippingUsd === 0 ? 0 : convertUsdAmount(shippingUsd, activeCountry.currency, rate);
  const totalConverted = Number((subtotalConverted + shippingConverted).toFixed(activeCountry.decimals));

  return {
    ok: true,
    data: {
      items: hydrated,
      subtotal: Number(subtotalUsd.toFixed(2)),
      shipping: shippingUsd,
      total: Number(totalUsd.toFixed(2)),
      subtotalInCurrency: Number(subtotalConverted.toFixed(activeCountry.decimals)),
      shippingInCurrency: shippingConverted,
      totalInCurrency: totalConverted,
      currency: activeCountry.currency,
      country: activeCountry.code,
      exchangeRate: rate,
      itemCount,
    },
    error: null,
  };
}

/**
 * POST /api/cart
 * @param {string} productId
 * @param {number} [quantity]
 */
export async function addToCart(productId, quantity = 1) {
  ensureSeedData();
  const qtyToAdd = Math.max(1, Math.floor(Number(quantity) || 1));
  const products = readJson(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  const product = products.find((p) => p.id === productId);

  if (!product) {
    return { ok: false, data: null, error: 'Product could not be found.' };
  }
  if (product.stock <= 0) {
    return { ok: false, data: null, error: `${product.title} is currently out of stock.` };
  }

  const cart = readJson(STORAGE_KEYS.CART, []);
  const existing = cart.find((item) => item.productId === productId);
  const currentQty = existing ? existing.quantity : 0;

  if (currentQty + qtyToAdd > product.stock) {
    const remaining = product.stock - currentQty;
    const message =
      remaining <= 0
        ? `Maximum available stock (${product.stock}) for ${product.title} is already in your cart.`
        : `Only ${remaining} more unit${remaining === 1 ? '' : 's'} of ${product.title} available.`;
    return { ok: false, data: null, error: message };
  }

  if (existing) {
    existing.quantity += qtyToAdd;
  } else {
    cart.push({ productId, quantity: qtyToAdd });
  }

  writeJson(STORAGE_KEYS.CART, cart);
  return getCart();
}

/**
 * PATCH /api/cart/:productId
 * @param {string} productId
 * @param {number} nextQuantity
 */
export async function updateCartQuantity(productId, nextQuantity) {
  ensureSeedData();
  const qty = Math.floor(Number(nextQuantity) || 0);
  const cart = readJson(STORAGE_KEYS.CART, []);

  if (qty <= 0) {
    const filtered = cart.filter((item) => item.productId !== productId);
    writeJson(STORAGE_KEYS.CART, filtered);
    return getCart();
  }

  const products = readJson(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  const product = products.find((p) => p.id === productId);
  if (!product) {
    return { ok: false, data: null, error: 'Product no longer exists.' };
  }
  if (qty > product.stock) {
    return {
      ok: false,
      data: null,
      error: `Only ${product.stock} unit${product.stock === 1 ? '' : 's'} of ${product.title} in stock.`,
    };
  }

  const existing = cart.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity = qty;
  } else {
    cart.push({ productId, quantity: qty });
  }

  writeJson(STORAGE_KEYS.CART, cart);
  return getCart();
}

/**
 * DELETE /api/cart/:productId
 * @param {string} productId
 */
export async function removeFromCart(productId) {
  ensureSeedData();
  const cart = readJson(STORAGE_KEYS.CART, []);
  const filtered = cart.filter((item) => item.productId !== productId);
  writeJson(STORAGE_KEYS.CART, filtered);
  return getCart();
}

/**
 * POST /api/orders
 * Requires authenticated user, locks country, currency, exchange_rate_used,
 * unit_price_in_currency, and total_amount onto the immutable order record.
 * @param {{ fullName: string, address: string, city: string, postalCode: string }} shippingDetails
 */
export async function createOrder(shippingDetails) {
  ensureSeedData();
  const user = readJson(STORAGE_KEYS.SESSION, null);
  if (!user) {
    return { ok: false, data: null, error: 'AUTH_REQUIRED' };
  }

  const cart = readJson(STORAGE_KEYS.CART, []);
  if (!cart.length) {
    return { ok: false, data: null, error: 'Your shopping cart is empty. Add items before placing an order.' };
  }

  const fullName = (shippingDetails?.fullName || '').trim();
  const address = (shippingDetails?.address || '').trim();
  const city = (shippingDetails?.city || '').trim();
  const postalCode = (shippingDetails?.postalCode || '').trim();

  if (fullName.length < 2) {
    return { ok: false, data: null, error: 'Please provide a recipient full name for delivery.' };
  }
  if (address.length < 5) {
    return { ok: false, data: null, error: 'Please enter a valid street address.' };
  }
  if (city.length < 2 || postalCode.length < 3) {
    return { ok: false, data: null, error: 'Please enter both city and postal code.' };
  }

  const countryCfg = getCountryConfig(user.country);
  const currency = user.currency || countryCfg.currency;
  const exchangeRateUsed = getExchangeRate(currency);

  const products = readJson(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  const lineItems = [];

  for (const cartEntry of cart) {
    const product = products.find((p) => p.id === cartEntry.productId);
    if (!product) {
      return { ok: false, data: null, error: 'One or more items in your cart are no longer available.' };
    }
    if (product.stock < cartEntry.quantity) {
      return {
        ok: false,
        data: null,
        error: `Insufficient stock for ${product.title} (${product.stock} remaining). Please adjust quantity.`,
      };
    }

    const unitPriceInCurrency = convertUsdAmount(product.price, currency, exchangeRateUsed);
    const lineTotalInCurrency = Number((unitPriceInCurrency * cartEntry.quantity).toFixed(countryCfg.decimals));

    lineItems.push({
      productId: product.id,
      sku: product.sku,
      title: product.title,
      category: product.category,
      unitPrice: product.price,
      unit_price_in_currency: unitPriceInCurrency,
      quantity: cartEntry.quantity,
      lineTotal: Number((product.price * cartEntry.quantity).toFixed(2)),
      line_total_in_currency: lineTotalInCurrency,
      image: product.image,
      svgType: product.svgType,
    });
  }

  // Deduct inventory atomically
  for (const line of lineItems) {
    const target = products.find((p) => p.id === line.productId);
    if (target) {
      target.stock = Math.max(0, target.stock - line.quantity);
    }
  }
  writeJson(STORAGE_KEYS.PRODUCTS, products);

  const subtotalUsd = Number(lineItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2));
  const shippingUsd = subtotalUsd >= FREE_SHIPPING_THRESHOLD_USD ? 0 : FLAT_SHIPPING_FEE_USD;
  const totalUsd = Number((subtotalUsd + shippingUsd).toFixed(2));

  const subtotalInCurrency = Number(
    lineItems.reduce((sum, item) => sum + item.line_total_in_currency, 0).toFixed(countryCfg.decimals)
  );
  const shippingInCurrency =
    shippingUsd === 0 ? 0 : convertUsdAmount(shippingUsd, currency, exchangeRateUsed);
  const totalAmount = Number((subtotalInCurrency + shippingInCurrency).toFixed(countryCfg.decimals));

  const orders = readJson(STORAGE_KEYS.ORDERS, []);
  const orderNumber = 1041 + orders.length + 1;
  const newOrder = {
    id: `KV-${orderNumber}`,
    userId: user.id,
    userEmail: user.email,
    userName: user.name,
    country: countryCfg.code,
    countryName: countryCfg.name,
    currency,
    locale: countryCfg.locale,
    decimals: countryCfg.decimals,
    exchange_rate_used: exchangeRateUsed,
    createdAt: new Date().toISOString(),
    status: 'Confirmed · Preparing Shipment',
    shippingAddress: { fullName, address, city, postalCode },
    items: lineItems,
    subtotalUsd,
    shippingUsd,
    totalUsd,
    subtotal_in_currency: subtotalInCurrency,
    shipping_in_currency: shippingInCurrency,
    total_amount: totalAmount,
  };

  orders.unshift(newOrder);
  writeJson(STORAGE_KEYS.ORDERS, orders);
  writeJson(STORAGE_KEYS.CART, []);

  return { ok: true, data: newOrder, error: null };
}

/**
 * GET /api/orders/mine
 */
export async function getMyOrders() {
  ensureSeedData();
  const user = readJson(STORAGE_KEYS.SESSION, null);
  if (!user) {
    return { ok: false, data: [], error: 'AUTH_REQUIRED' };
  }

  const orders = readJson(STORAGE_KEYS.ORDERS, []);
  const userOrders = orders.filter((order) => order.userId === user.id);
  return { ok: true, data: userOrders, error: null };
}

/**
 * Utility for restoring initial demo catalog stock without deleting user accounts.
 */
export async function resetCatalogStock() {
  writeJson(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  return getProducts();
}
