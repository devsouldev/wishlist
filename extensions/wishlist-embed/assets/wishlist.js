(function () {
  'use strict';

  // ─── Constants ────────────────────────────────────────────────────────────

  const ROOT        = document.getElementById('wl-root');
  const SHOP        = ROOT ? ROOT.dataset.shop : '';
  const STORAGE_KEY = 'wl__' + SHOP;
  const SCHEMA_VER  = 1;

  // ─── Color settings injection ─────────────────────────────────────────────

  function injectColorSettings() {
    if (!ROOT) return;
    
    const colors = {
      buttonColor: ROOT.dataset.buttonColor || '#111111',
      buttonHoverColor: ROOT.dataset.buttonHoverColor || '#333333',
      buttonTextColor: ROOT.dataset.buttonTextColor || '#ffffff',
      drawerButtonColor: ROOT.dataset.drawerButtonColor || '#111111',
      drawerButtonTextColor: ROOT.dataset.drawerButtonTextColor || '#ffffff',
      drawerToolbarColor: ROOT.dataset.drawerToolbarColor || '#f9fafb',
      drawerToolbarTextColor: ROOT.dataset.drawerToolbarTextColor || '#111111',
      floatingButtonColor: ROOT.dataset.floatingButtonColor || '#111111',
      floatingButtonTextColor: ROOT.dataset.floatingButtonTextColor || '#ffffff',
      floatingButtonHoverColor: ROOT.dataset.floatingButtonHoverColor || '#222222',
      productCardButtonColor: ROOT.dataset.productCardButtonColor || 'rgba(255, 255, 255, 0.92)',
      productCardButtonTextColor: ROOT.dataset.productCardButtonTextColor || '#111111',
      productCardButtonActiveColor: ROOT.dataset.productCardButtonActiveColor || '#fff0f0',
      productCardButtonActiveTextColor: ROOT.dataset.productCardButtonActiveTextColor || '#e53e3e'
    };

    const cssRule = `
      :root {
        --wl-button-color: ${colors.buttonColor};
        --wl-button-hover-color: ${colors.buttonHoverColor};
        --wl-button-text-color: ${colors.buttonTextColor};
        --wl-drawer-button-color: ${colors.drawerButtonColor};
        --wl-drawer-button-text-color: ${colors.drawerButtonTextColor};
        --wl-drawer-toolbar-color: ${colors.drawerToolbarColor};
        --wl-drawer-toolbar-text-color: ${colors.drawerToolbarTextColor};
        --wl-floating-button-color: ${colors.floatingButtonColor};
        --wl-floating-button-text-color: ${colors.floatingButtonTextColor};
        --wl-floating-button-hover-color: ${colors.floatingButtonHoverColor};
        --wl-product-card-button-color: ${colors.productCardButtonColor};
        --wl-product-card-button-text-color: ${colors.productCardButtonTextColor};
        --wl-product-card-button-active-color: ${colors.productCardButtonActiveColor};
        --wl-product-card-button-active-text-color: ${colors.productCardButtonActiveTextColor};
      }
    `;

    const style = document.createElement('style');
    style.textContent = cssRule;
    document.head.appendChild(style);
  }

  // ─── Toast notification settings ──────────────────────────────────────────

  let _toastEnabled = true;
  let _toastPosition = 'bottom-right';

  function initToastSettings() {
    if (!ROOT) return;
    _toastEnabled = ROOT.dataset.toastEnabled !== 'false';
    _toastPosition = ROOT.dataset.toastPosition || 'bottom-right';
  }

  // ─── Toast notification system ────────────────────────────────────────────

  let _toastContainer = null;

  function getToastContainer() {
    if (!_toastContainer) {
      _toastContainer = document.createElement('div');
      _toastContainer.id = 'wl-toast-container';
      _toastContainer.className = `wl-toast-container wl-toast-container--${_toastPosition}`;
      document.body.appendChild(_toastContainer);
    }
    return _toastContainer;
  }

  function showToast(message, type = 'success') {
    if (!_toastEnabled) return;

    const container = getToastContainer();
    const toast = document.createElement('div');
    toast.className = `wl-toast wl-toast--${type}`;
    
    const icon = type === 'success' 
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>'
      : type === 'error'
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg>';

    toast.innerHTML = `
      <div class="wl-toast-icon">${icon}</div>
      <div class="wl-toast-message">${message}</div>
      <button class="wl-toast-close" aria-label="Close notification">✕</button>
    `;

    container.appendChild(toast);

    // Function to smoothly remove toast
    function removeToastSmoothly() {
      // Prevent double removal
      if (toast.dataset.removing) return;
      toast.dataset.removing = 'true';
      
      // Phase 1: Exit animation (fade out + slide up)
      toast.classList.add('wl-toast--hiding');
      
      // Phase 2: Collapse animation (smoothly reduce space)
      setTimeout(() => {
        // Remove the exit animation class
        // toast.classList.remove('wl-toast--hiding');
        toast.style.animation = 'none';
        
        // Force reflow to ensure clean state
        // toast.offsetHeight;
        
        // Add collapsing class for smooth space reduction
        toast.classList.add('wl-toast--collapsing');
        
        // Remove from DOM after collapse animation completes
        setTimeout(() => {
          if (toast.parentNode) {
            toast.remove();
          }
        }, 300);
      }, 280); // Slightly before animation ends for smoothness
    }

    // Auto remove after 3 seconds
    setTimeout(() => {
      removeToastSmoothly();
    }, 3000);

    // Close button handler
    toast.querySelector('.wl-toast-close').addEventListener('click', () => {
      removeToastSmoothly();
    });
  }

  // ─── Storage helpers (safe — works in incognito / private mode) ───────────

  function storageGet() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return freshState();
      const parsed = JSON.parse(raw);
      if (parsed.version !== SCHEMA_VER) return freshState();
      return parsed;
    } catch (_) {
      try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : freshState();
      } catch (_) {
        return freshState();
      }
    }
  }

  function storageSet(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (_) {
        // Storage fully unavailable — operate in-memory only
      }
    }
  }

  function freshState() {
    return {
      version:          SCHEMA_VER,
      items:            [],
      layoutPreference: 'grid'
    };
  }

  // ─── In-memory state (source of truth at runtime) ─────────────────────────

  let _state = storageGet();

  function save() {
    storageSet(_state);
  }

  // ─── Product data model ───────────────────────────────────────────────────
  //
  //  {
  //    id:             "123456789"    — Shopify product ID (string)
  //    variantId:      "987654321"    — default variant ID (used for cart)
  //    handle:         "blue-shirt"
  //    title:          "Blue Shirt"
  //    url:            "/products/blue-shirt"
  //    price:          2999           — in cents
  //    compareAtPrice: 3999           — null if no sale
  //    featuredImage:  "https://..."  — null if no image
  //    available:      true
  //    addedAt:        1714000000000  — Date.now() timestamp
  //  }

  function normalizeProduct(raw) {
    // Pick first available variant, fallback to first variant
    const defaultVariant = raw.variants.find(v => v.available) || raw.variants[0];
    return {
      id:             String(raw.id),
      variantId:      String(defaultVariant.id),
      handle:         raw.handle,
      title:          raw.title,
      url:            '/products/' + raw.handle,
      price:          raw.price,
      compareAtPrice: raw.compare_at_price || null,
      featuredImage:  raw.featured_image || null,
      available:      raw.available,
      addedAt:        Date.now()
    };
  }

  // ─── AJAX — fetch fresh product data from Shopify at runtime ──────────────

  async function fetchProduct(handle) {
    const res = await fetch('/products/' + handle + '.js');
    if (!res.ok) throw new Error('Product not found: ' + handle);
    const raw = await res.json();
    return normalizeProduct(raw);
  }

  // ─── Custom events ────────────────────────────────────────────────────────

  function emit(name, detail) {
    document.dispatchEvent(new CustomEvent('wishlist:' + name, { detail, bubbles: true }));
  }

  // ─── Public API ───────────────────────────────────────────────────────────

  const Wishlist = {

    async add(handle) {
      if (this.hasByHandle(handle)) return;
      const product = await fetchProduct(handle);
      _state.items.unshift(product);
      save();
      emit('add', { product });
      showToast(`"${product.title}" added to wishlist`, 'success');
      
      // Trigger sync if available
      if (window.WishlistSync) {
        window.WishlistSync.triggerSync();
      }
      
      return product;
    },

    remove(id) {
      const idx = _state.items.findIndex(p => p.id === String(id));
      if (idx === -1) return;
      const [product] = _state.items.splice(idx, 1);
      save();
      emit('remove', { product });
      showToast(`"${product.title}" removed from wishlist`, 'info');
      
      // Trigger sync if available
      if (window.WishlistSync) {
        window.WishlistSync.triggerSync();
      }
    },

    async toggle(handle) {
      if (this.hasByHandle(handle)) {
        const product = _state.items.find(p => p.handle === handle);
        this.remove(product.id);
        return false;
      } else {
        await this.add(handle);
        return true;
      }
    },

    has(id) {
      return _state.items.some(p => p.id === String(id));
    },

    hasByHandle(handle) {
      return _state.items.some(p => p.handle === handle);
    },

    getAll() {
      return [..._state.items];
    },

    count() {
      return _state.items.length;
    },

    clear() {
      _state.items = [];
      save();
      emit('clear', {});
      
      // Trigger sync if available
      if (window.WishlistSync) {
        window.WishlistSync.triggerSync();
      }
    },

    getLayout() {
      return _state.layoutPreference || 'grid';
    },

    setLayout(pref) {
      _state.layoutPreference = pref;
      save();
    }
  };

  // ─── Multi-tab sync ───────────────────────────────────────────────────────

  let _syncDebounce = null;

  window.addEventListener('storage', function (e) {
    if (e.key !== STORAGE_KEY) return;
    clearTimeout(_syncDebounce);
    _syncDebounce = setTimeout(function () {
      _state = storageGet();
      emit('sync', { source: 'tab', items: Wishlist.getAll() });
    }, 100);
  });

  // ─── Expose globally ──────────────────────────────────────────────────────

  window.Wishlist = Wishlist;
  console.log('[Wishlist] Engine ready. Items in list:', Wishlist.count());

  // ─── Heart Button SVGs ────────────────────────────────────────────────────

  const SVG_HEART_OUTLINE = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>`;

  const SVG_HEART_FILLED = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
         stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>`;

  // ─── Heart Button ─────────────────────────────────────────────────────────

  function getCardSelector() {
    const el = document.getElementById('wl-root');
    return (el && el.dataset.cardSelector) || '.card-wrapper';
  }

  function createButton(handle) {
    const btn = document.createElement('button');
    btn.className      = 'wl-btn';
    btn.dataset.handle = handle;
    btn.setAttribute('aria-label', 'Add to wishlist');
    btn.setAttribute('aria-pressed', 'false');
    btn.innerHTML      = SVG_HEART_OUTLINE;
    return btn;
  }

  function syncButtonState(btn) {
    const handle  = btn.dataset.handle;
    const inList  = Wishlist.hasByHandle(handle);
    btn.innerHTML = inList ? SVG_HEART_FILLED : SVG_HEART_OUTLINE;
    btn.setAttribute('aria-pressed', String(inList));
    btn.setAttribute('aria-label',   inList ? 'Remove from wishlist' : 'Add to wishlist');
    btn.classList.toggle('wl-btn--active', inList);
  }

  function extractHandle(card) {
    const link = card.querySelector('a[href*="/products/"]');
    if (!link) return null;
    const match = link.getAttribute('href').match(/\/products\/([^/?#]+)/);
    return match ? match[1] : null;
  }

  function attachButton(card) {
    if (card.querySelector('.wl-btn')) return;
    const handle = extractHandle(card);
    if (!handle) return;
    const btn = createButton(handle);
    syncButtonState(btn);
    card.style.position = 'relative';
    card.appendChild(btn);
  }

  function scanAndAttach() {
    const selector = getCardSelector();
    document.querySelectorAll(selector).forEach(attachButton);
  }

  // ─── Heart button click delegation ────────────────────────────────────────

  let _clickBusy = false;

  document.addEventListener('click', async function (e) {
    const btn = e.target.closest('.wl-btn');
    if (!btn) return;
    if (_clickBusy) return;

    _clickBusy = true;
    btn.classList.add('wl-btn--loading');

    try {
      const handle = btn.dataset.handle;
      await Wishlist.toggle(handle);
      document.querySelectorAll(`.wl-btn[data-handle="${handle}"]`)
              .forEach(syncButtonState);
    } catch (err) {
      console.error('[Wishlist] Toggle failed:', err);
    } finally {
      btn.classList.remove('wl-btn--loading');
      _clickBusy = false;
    }
  });

  // ─── MutationObserver — handles infinite scroll ────────────────────────────

  let _scanDebounce = null;

  const _observer = new MutationObserver(function () {
    clearTimeout(_scanDebounce);
    _scanDebounce = setTimeout(scanAndAttach, 200);
  });

  // ─── Re-sync heart buttons on wishlist events ─────────────────────────────

  document.addEventListener('wishlist:sync',   () => document.querySelectorAll('.wl-btn').forEach(syncButtonState));
  document.addEventListener('wishlist:add',    () => document.querySelectorAll('.wl-btn').forEach(syncButtonState));
  document.addEventListener('wishlist:remove', () => document.querySelectorAll('.wl-btn').forEach(syncButtonState));

  // ─── Count Badge ──────────────────────────────────────────────────────────

  function createBadge() {
    const trigger = document.createElement('button');
    trigger.id        = 'wl-trigger';
    trigger.className = 'wl-trigger';
    trigger.setAttribute('aria-label', 'Open wishlist');
    trigger.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
           stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
      </svg>
      <span id="wl-count" class="wl-count" aria-hidden="true"></span>
    `;
    document.body.appendChild(trigger);
  }

  function updateBadge() {
    const badge = document.getElementById('wl-count');
    if (!badge) return;
    const n = Wishlist.count();
    badge.textContent = n > 99 ? '99+' : String(n);
    badge.classList.toggle('wl-count--visible', n > 0);
  }

  document.addEventListener('wishlist:add',    updateBadge);
  document.addEventListener('wishlist:remove', updateBadge);
  document.addEventListener('wishlist:clear',  updateBadge);
  document.addEventListener('wishlist:sync',   updateBadge);

  document.addEventListener('click', function (e) {
    if (e.target.closest('#wl-trigger')) openPopup();
  });

  // ─── Sort + Filter state ───────────────────────────────────────────────────

  let _sortBy   = 'newest';
  let _filterBy = 'all';

  function getSortedFiltered() {
    let items = Wishlist.getAll();

    // Filter
    if (_filterBy === 'in_stock')  items = items.filter(p => p.available);
    if (_filterBy === 'out_stock') items = items.filter(p => !p.available);

    // Sort (always work on a copy)
    items = [...items];
    switch (_sortBy) {
      case 'price_asc':  items.sort((a, b) => a.price - b.price);              break;
      case 'price_desc': items.sort((a, b) => b.price - a.price);              break;
      case 'title_asc':  items.sort((a, b) => a.title.localeCompare(b.title)); break;
      case 'title_desc': items.sort((a, b) => b.title.localeCompare(a.title)); break;
      case 'oldest':     items.sort((a, b) => a.addedAt - b.addedAt);          break;
      case 'newest':
      default:           items.sort((a, b) => b.addedAt - a.addedAt);          break;
    }

    return items;
  }

  // ─── Popup Modal ──────────────────────────────────────────────────────────

  let _popupOpen = false;
  let _lastFocus = null;

  function formatMoney(cents) {
    return '$' + (cents / 100).toFixed(2);
  }

  function buildItemCard(product, layout) {
    const price       = formatMoney(product.price);
    const compareAt   = product.compareAtPrice ? formatMoney(product.compareAtPrice) : null;
    const badge       = product.available
      ? '<span class="wl-stock wl-stock--in">In stock</span>'
      : '<span class="wl-stock wl-stock--out">Out of stock</span>';
    const img         = product.featuredImage
      ? `<img src="${product.featuredImage}" alt="${product.title}" loading="lazy">`
      : `<div class="wl-img-placeholder"></div>`;
    const compareHtml = compareAt ? `<s class="wl-compare">${compareAt}</s>` : '';

    return `
      <div class="wl-card wl-card--${layout || 'grid'}" data-id="${product.id}">
        <a href="${product.url}" class="wl-card-img">${img}</a>
        <div class="wl-card-info">
          <a href="${product.url}" class="wl-card-title">${product.title}</a>
          <div class="wl-card-meta">
            ${badge}
            <div class="wl-card-price">
              <span class="wl-price">${price}</span>
              ${compareHtml}
            </div>
          </div>
          <div class="wl-card-actions">
            <button class="wl-action-atc" data-id="${product.id}">Add to cart</button>
            <button class="wl-action-remove" data-id="${product.id}" aria-label="Remove from wishlist">✕</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderPopupItems() {
    const list   = getSortedFiltered();
    const body   = document.getElementById('wl-popup-body');
    if (!body) return;

    const layout = Wishlist.getLayout();

    // Truly empty — no items at all
    if (Wishlist.count() === 0) {
      body.innerHTML = `
        <div class="wl-empty">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" stroke-width="1.5" width="48" height="48">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
          <p>Your wishlist is empty</p>
          <a href="/collections/all" class="wl-empty-cta">Browse products</a>
        </div>`;
      return;
    }

    // Has items but active filter returned nothing
    if (list.length === 0) {
      body.innerHTML = `
        <div class="wl-empty">
          <p>No products match this filter.</p>
          <button class="wl-empty-cta" id="wl-clear-filter">Clear filter</button>
        </div>`;
      document.getElementById('wl-clear-filter').addEventListener('click', function () {
        _filterBy = 'all';
        const filterEl = document.getElementById('wl-filter');
        if (filterEl) filterEl.value = 'all';
        renderPopupItems();
      });
      return;
    }

    body.innerHTML = `
      <div class="wl-grid wl-grid--${layout}">
        ${list.map(p => buildItemCard(p, layout)).join('')}
      </div>`;
  }

  function syncLayoutButtons() {
    const layout  = Wishlist.getLayout();
    const gridBtn = document.getElementById('wl-layout-grid');
    const listBtn = document.getElementById('wl-layout-list');
    if (!gridBtn || !listBtn) return;
    gridBtn.classList.toggle('wl-layout-btn--active', layout === 'grid');
    listBtn.classList.toggle('wl-layout-btn--active', layout === 'list');
  }

  function createPopup() {
    const el = document.createElement('div');
    el.id    = 'wl-popup';
    el.innerHTML = `
      <div class="wl-overlay" id="wl-overlay"></div>
      <div class="wl-drawer" role="dialog" aria-modal="true" aria-labelledby="wl-popup-title" tabindex="-1">

        <div class="wl-drawer-header">
          <h2 id="wl-popup-title" class="wl-drawer-title">My Wishlist</h2>
          <button class="wl-close" id="wl-close" aria-label="Close wishlist">✕</button>
        </div>

        <div class="wl-toolbar">
          <select id="wl-sort" class="wl-select" aria-label="Sort wishlist">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="price_asc">Price: low → high</option>
            <option value="price_desc">Price: high → low</option>
            <option value="title_asc">A → Z</option>
            <option value="title_desc">Z → A</option>
          </select>

          <select id="wl-filter" class="wl-select" aria-label="Filter wishlist">
            <option value="all">All items</option>
            <option value="in_stock">In stock</option>
            <option value="out_stock">Out of stock</option>
          </select>

          <div class="wl-layout-btns" role="group" aria-label="Layout">
            <button id="wl-layout-grid" class="wl-layout-btn wl-layout-btn--active" aria-label="Grid view" title="Grid view">
              <svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14">
                <rect x="1" y="1" width="6" height="6" rx="1"/>
                <rect x="9" y="1" width="6" height="6" rx="1"/>
                <rect x="1" y="9" width="6" height="6" rx="1"/>
                <rect x="9" y="9" width="6" height="6" rx="1"/>
              </svg>
            </button>
            <button id="wl-layout-list" class="wl-layout-btn" aria-label="List view" title="List view">
              <svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14">
                <rect x="1" y="2"  width="14" height="3" rx="1"/>
                <rect x="1" y="7"  width="14" height="3" rx="1"/>
                <rect x="1" y="12" width="14" height="3" rx="1"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="wl-drawer-body" id="wl-popup-body"></div>
      </div>
    `;
    document.body.appendChild(el);

    // Sort
    el.querySelector('#wl-sort').addEventListener('change', function () {
      _sortBy = this.value;
      renderPopupItems();
    });

    // Filter
    el.querySelector('#wl-filter').addEventListener('change', function () {
      _filterBy = this.value;
      renderPopupItems();
    });

    // Layout — grid
    el.querySelector('#wl-layout-grid').addEventListener('click', function () {
      Wishlist.setLayout('grid');
      syncLayoutButtons();
      renderPopupItems();
    });

    // Layout — list
    el.querySelector('#wl-layout-list').addEventListener('click', function () {
      Wishlist.setLayout('list');
      syncLayoutButtons();
      renderPopupItems();
    });
  }

  function openPopup() {
    if (_popupOpen) return;
    _popupOpen = true;
    _lastFocus = document.activeElement;

    const popup  = document.getElementById('wl-popup');
    const drawer = popup.querySelector('.wl-drawer');

    renderPopupItems();
    syncLayoutButtons();
    popup.classList.add('wl-popup--open');
    document.body.classList.add('wl-scroll-lock');
    setTimeout(() => drawer.focus(), 50);
  }

  function closePopup() {
    if (!_popupOpen) return;
    _popupOpen = false;

    const popup = document.getElementById('wl-popup');
    popup.classList.remove('wl-popup--open');
    document.body.classList.remove('wl-scroll-lock');
    if (_lastFocus) _lastFocus.focus();
  }

  // Close on overlay / close button
  document.addEventListener('click', function (e) {
    if (e.target.id === 'wl-overlay') closePopup();
    if (e.target.id === 'wl-close')   closePopup();
  });

  // Esc key closes
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && _popupOpen) closePopup();
  });

  // Popup action buttons — remove + add to cart
  document.addEventListener('click', async function (e) {
    // Remove button
    const removeBtn = e.target.closest('.wl-action-remove');
    if (removeBtn) {
      Wishlist.remove(removeBtn.dataset.id);
      renderPopupItems();
      updateBadge();
      return;
    }

    // Add to cart — uses variantId, not product id
    const atcBtn = e.target.closest('.wl-action-atc');
    if (!atcBtn) return;

    atcBtn.textContent = 'Adding…';
    atcBtn.disabled    = true;

    const product = Wishlist.getAll().find(p => p.id === atcBtn.dataset.id);
    if (!product) return;

    console.log('[Wishlist] Adding to cart:', product);
    console.log('[Wishlist] Cart add payload:', Number(product.variantId));

    try {
      const res = await fetch('/cart/add.js', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ items: [{ id: Number(product.variantId), quantity: 1 }] })
      });

      if (!res.ok) throw new Error('Cart add failed');
      atcBtn.textContent = 'Added ✓';
      setTimeout(() => {
        atcBtn.textContent = 'Add to cart';
        atcBtn.disabled    = false;
      }, 1500);
    } catch (_) {
      atcBtn.textContent = 'Failed — try again';
      atcBtn.disabled    = false;
    }
  });

  // Re-render popup when wishlist changes from another tab
  document.addEventListener('wishlist:sync', function () {
    if (_popupOpen) renderPopupItems();
  });

  // ─── Boot ─────────────────────────────────────────────────────────────────

  function boot() {
    initToastSettings();
    injectColorSettings();
    createBadge();
    createPopup();
    updateBadge();
    scanAndAttach();
    _observer.observe(document.body, { childList: true, subtree: true });
    console.log('[Wishlist] Ready. Items:', Wishlist.count());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  // Export Wishlist to global scope for sync engine
  window.WishlistApp = Wishlist;

})();