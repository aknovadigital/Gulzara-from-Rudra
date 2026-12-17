/* ==========================================================================
   GULZARA STUDIO — Interactive Storefront & Bespoke Concierge Logic
   ========================================================================== */

const CURRENCY_RATES = {
  INR: { symbol: '₹', rate: 1 },
  USD: { symbol: '$', rate: 0.012 },
  GBP: { symbol: '£', rate: 0.0094 },
  EUR: { symbol: '€', rate: 0.011 },
  AED: { symbol: 'AED ', rate: 0.044 }
};

const PRODUCTS = [
  {
    id: 'zaffran-reserve',
    title: 'The Zaffran Morning Reserve',
    category: 'signature',
    occasions: ['signature', 'festive'],
    categoryLabel: 'Tea & Coffee',
    badge: 'Bestseller',
    badgeStyle: 'gold',
    priceINR: 4850,
    image: './assets/prod-zaffran-coffee.jpg',
    summary: 'Single-estate Chikmagalur roast, Kashmiri saffron honey, stoneware mug & solid brass spoon.',
    description: 'A quiet morning ritual curated in a cream and forest-green compartment box—pairing artisanal Chikmagalur Arabica with pure Pampore saffron wildflower honey.',
    contents: [
      'Single-Estate Chikmagalur Arabica Coffee (200g)',
      'Kashmiri Saffron-Infused Wildflower Honey (150g)',
      'Hand-Thrown Speckled Stoneware Mug',
      'Solid Brushed Brass Tasting Spoon',
      'Gold Wax-Sealed Cotton Calligraphy Card'
    ]
  },
  {
    id: 'gulab-sanctuary',
    title: 'Gulab & Amber Sanctuary',
    category: 'home',
    occasions: ['home', 'festive', 'signature'],
    categoryLabel: 'Home & Fragrance',
    badge: 'Signature',
    badgeStyle: 'forest',
    priceINR: 6200,
    image: './assets/prod-gulab-candle.jpg',
    summary: 'Fluted amber rose-oud candle, Kannauj damask rose mist & antique brass snuffer.',
    description: 'Distilled in Kannauj and poured by hand in small batches, this calming botanical ensemble turns any evening room into a restorative sanctuary.',
    contents: [
      'Hand-Poured Damask Rose & Warm Amber Candle (260g)',
      'Kannauj Botanical Rose Linen & Room Mist (100ml)',
      'Sculpted Antique Brass Candle Snuffer',
      'Dried Heritage Rose Petals & Keepsake Olive Box'
    ]
  },
  {
    id: 'darbar-tea',
    title: 'The Darbar Tea Chest',
    category: 'signature',
    occasions: ['signature', 'home', 'festive'],
    categoryLabel: 'Tea & Coffee',
    badge: 'Curated',
    badgeStyle: 'forest',
    priceINR: 5450,
    image: './assets/prod-darbar-tea.jpg',
    summary: 'First-flush Darjeeling & spiced masala chai tins, hammered brass infuser & ceramic cup duo.',
    description: 'An unhurried tea service housed in a raw linen chest—crafted for meaningful afternoon conversations and housewarming gifts.',
    contents: [
      'First-Flush Darjeeling Loose Leaf Tea Canister (100g)',
      'Cardamom & Ginger Heritage Masala Chai Tin (100g)',
      'Hammered Solid Brass Tea Infuser & Resting Dish',
      'Pair of Hand-Thrown Ivory Ceramic Tea Cups'
    ]
  },
  {
    id: 'executive-folio',
    title: 'The Executive Atelier Folio',
    category: 'corporate',
    occasions: ['corporate'],
    categoryLabel: 'Corporate',
    badge: 'Corporate Favorite',
    badgeStyle: 'forest',
    priceINR: 7400,
    image: './assets/prod-executive-folio.jpg',
    summary: 'Pebbled forest-green leather A5 folio, solid brass pen, matte olive tumbler & dark cacao bar.',
    description: 'Architectural utility meets warm restraint—built for leadership onboarding, board gifts, and client milestones with optional blind-debossed crests.',
    contents: [
      'Forest-Green Pebbled Vegan Leather A5 Portfolio',
      'Weighted Brushed Brass Rollerball Pen',
      'Double-Wall Matte Olive Insulated Tumbler (350ml)',
      'Single-Origin 70% Dark Hazelnut Artisan Chocolate Bar'
    ]
  },
  {
    id: 'mehfil-trousseau',
    title: 'Mehfil Wedding Trousseau Box',
    category: 'wedding',
    occasions: ['wedding', 'festive'],
    categoryLabel: 'Wedding & Festive',
    badge: 'Heirloom',
    badgeStyle: 'gold',
    priceINR: 11500,
    image: './assets/prod-mehfil-wedding.jpg',
    summary: 'Handwoven Chanderi silk stole, cut-crystal attar flacon, hammered dish & wax-sealed scroll.',
    description: 'A luminous keepsake chest tailored for bridesmaid proposals, family gifting, and destination wedding VIP room hampers.',
    contents: [
      'Handwoven Ivory & Zari Chanderi Silk Stole',
      'Pure Sandalwood & Jasmine Attar in Cut-Crystal Flacon',
      'Hammered Silver-Gold Accent Mithai Dish',
      'Custom Monogrammed Cotton Scroll with Gold Wax Seal'
    ]
  }
];

/* Application State */
const state = {
  currency: 'INR',
  category: 'all',
  priceTier: 'all',
  sort: 'curated',
  search: '',
  bag: [],
  activeQuickViewId: null,
  selectedRibbon: 'Forest Satin'
};

/* DOM References */
const productsGrid = document.getElementById('productsGrid');
const currencySelect = document.getElementById('currencySelect');
const filterTabs = document.querySelectorAll('.filter-tab');
const priceFilter = document.getElementById('priceFilter');
const sortFilter = document.getElementById('sortFilter');
const catalogSearch = document.getElementById('catalogSearch');
const bagCountEl = document.getElementById('bagCount');
const bagDrawer = document.getElementById('bagDrawer');
const backdrop = document.getElementById('backdrop');
const bagItemsContainer = document.getElementById('bagItemsContainer');
const bagSubtotalEl = document.getElementById('bagSubtotal');
const quickViewModal = document.getElementById('quickViewModal');
const toastEl = document.getElementById('toast');

/* Formatting Helper */
function formatPrice(inrAmount) {
  const cfg = CURRENCY_RATES[state.currency] || CURRENCY_RATES.INR;
  const converted = Math.round(inrAmount * cfg.rate);
  return `${cfg.symbol}${converted.toLocaleString('en-IN')}`;
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toastEl.classList.remove('show');
  }, 2800);
}

/* Filter & Render Products */
function getFilteredProducts() {
  let list = PRODUCTS.filter((p) => {
    if (state.category !== 'all' && !p.occasions.includes(state.category)) return false;

    if (state.priceTier === 'under5000' && p.priceINR >= 5000) return false;
    if (state.priceTier === '5000to9000' && (p.priceINR < 5000 || p.priceINR > 9000)) return false;
    if (state.priceTier === 'above9000' && p.priceINR < 9000) return false;

    if (state.search.trim()) {
      const q = state.search.toLowerCase();
      const haystack = `${p.title} ${p.summary} ${p.categoryLabel} ${p.contents.join(' ')}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  if (state.sort === 'price-asc') {
    list = [...list].sort((a, b) => a.priceINR - b.priceINR);
  } else if (state.sort === 'price-desc') {
    list = [...list].sort((a, b) => b.priceINR - a.priceINR);
  }

  return list;
}

function renderCatalog() {
  const items = getFilteredProducts();
  if (!items.length) {
    productsGrid.innerHTML = `
      <div class="empty-catalog">
        <h3 style="font-family:var(--font-display); font-size:1.7rem; color:var(--forest); margin-bottom:8px;">
          No matching editions found
        </h3>
        <p style="color:var(--ink-soft); font-size:0.9rem; margin-bottom:16px;">
          Try clearing your search or selecting All Editions to browse our full curation.
        </p>
        <button class="btn btn-outline" id="resetFiltersBtn">Reset All Filters</button>
      </div>
    `;
    document.getElementById('resetFiltersBtn')?.addEventListener('click', resetFilters);
    return;
  }

  const productCardsHtml = items.map((p) => `
    <article class="product-card" data-id="${p.id}">
      <div class="product-media" data-qv="${p.id}">
        <img src="${p.image}" alt="${p.title}" loading="lazy" />
        <span class="product-badge ${p.badgeStyle === 'gold' ? 'gold' : ''}">${p.badge}</span>
        <button type="button" class="quick-view-chip" data-qv="${p.id}">Quick View</button>
      </div>
      <div class="product-body">
        <span class="product-category">${p.categoryLabel}</span>
        <h3 class="product-title" data-qv="${p.id}">${p.title}</h3>
        <p class="product-summary">${p.summary}</p>
        <div class="product-footer">
          <span class="product-price">${formatPrice(p.priceINR)}</span>
          <button type="button" class="add-btn" data-add="${p.id}">Add to Bag</button>
        </div>
      </div>
    </article>
  `).join('');

  const bespokeCardHtml = `
    <article class="bespoke-grid-card">
      <div style="display:flex; align-items:center; justify-content:space-between; gap:12px;">
        <img src="./assets/gulzara-logo-monogram.jpg" alt="Gulzara Studio Monogram" class="bespoke-card-crest" />
        <span class="eyebrow" style="color:var(--gold-light);">Atelier Bespoke</span>
      </div>
      <div>
        <h3>Build Your Own Signature Box</h3>
        <p style="margin-top:10px;">
          Planning 15+ corporate hampers, client onboarding kits, or wedding trousseaus? Choose your vessel, contents, foil crest, and ribbon palette.
        </p>
      </div>
      <div>
        <button type="button" class="btn btn-gold" id="bespokeCardCta" style="width:100%;">
          Request Custom Proposal →
        </button>
      </div>
    </article>
  `;

  productsGrid.innerHTML = productCardsHtml + bespokeCardHtml;
  document.getElementById('bespokeCardCta')?.addEventListener('click', () => {
    document.getElementById('inquiry').scrollIntoView({ behavior: 'smooth' });
    document.getElementById('inqName').focus();
  });
}

function resetFilters() {
  state.category = 'all';
  state.priceTier = 'all';
  state.sort = 'curated';
  state.search = '';
  priceFilter.value = 'all';
  sortFilter.value = 'curated';
  catalogSearch.value = '';
  filterTabs.forEach((t) => t.classList.toggle('active', t.dataset.category === 'all'));
  renderCatalog();
}

function setCategoryAndScroll(cat) {
  state.category = cat;
  filterTabs.forEach((t) => t.classList.toggle('active', t.dataset.category === cat));
  renderCatalog();
  document.getElementById('collections').scrollIntoView({ behavior: 'smooth' });
}

/* Gift Bag Logic */
function addToBag(productId, ribbon = 'Forest Satin') {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const existing = state.bag.find((item) => item.id === productId && item.ribbon === ribbon);
  if (existing) {
    existing.qty += 1;
  } else {
    state.bag.push({ id: productId, ribbon, qty: 1 });
  }
  updateBagUI();
  showToast(`Added "${product.title}" to your Gift Bag`);
}

function updateBagQty(index, delta) {
  if (!state.bag[index]) return;
  state.bag[index].qty += delta;
  if (state.bag[index].qty <= 0) {
    state.bag.splice(index, 1);
  }
  updateBagUI();
}

function updateBagUI() {
  const totalQty = state.bag.reduce((sum, item) => sum + item.qty, 0);
  bagCountEl.textContent = totalQty;

  if (!state.bag.length) {
    bagItemsContainer.innerHTML = `
      <div class="bag-empty">
        <p style="font-family:var(--font-display); font-size:1.45rem; color:var(--forest); margin-bottom:6px;">
          Your gift bag is currently empty
        </p>
        <p style="font-size:0.86rem;">
          Explore our Signature Editions to begin curating your keepsake selection.
        </p>
      </div>
    `;
    bagSubtotalEl.textContent = formatPrice(0);
    return;
  }

  let subtotalINR = 0;
  bagItemsContainer.innerHTML = state.bag.map((item, idx) => {
    const product = PRODUCTS.find((p) => p.id === item.id);
    if (!product) return '';
    subtotalINR += product.priceINR * item.qty;
    return `
      <div class="bag-item">
        <img src="${product.image}" alt="${product.title}" />
        <div class="bag-item-meta">
          <h4>${product.title}</h4>
          <div class="bag-item-ribbon">Ribbon: ${item.ribbon} • ${formatPrice(product.priceINR)}</div>
          <div class="bag-item-controls">
            <div class="qty-box">
              <button type="button" data-bag-dec="${idx}" aria-label="Decrease quantity">−</button>
              <span>${item.qty}</span>
              <button type="button" data-bag-inc="${idx}" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="remove-item" data-bag-del="${idx}">Remove</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  bagSubtotalEl.textContent = formatPrice(subtotalINR);
}

/* Drawers & Modals */
function openBagDrawer() {
  closeAllOverlays();
  bagDrawer.classList.add('open');
  bagDrawer.setAttribute('aria-hidden', 'false');
  backdrop.classList.add('open');
}

function openQuickView(productId) {
  const p = PRODUCTS.find((item) => item.id === productId);
  if (!p) return;

  state.activeQuickViewId = productId;
  state.selectedRibbon = 'Forest Satin';
  document.querySelectorAll('.ribbon-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.ribbon === 'Forest Satin');
  });

  document.getElementById('qvImg').src = p.image;
  document.getElementById('qvImg').alt = p.title;
  document.getElementById('qvCategory').textContent = `${p.categoryLabel} • ${p.badge}`;
  document.getElementById('qvTitle').textContent = p.title;
  document.getElementById('qvPrice').textContent = formatPrice(p.priceINR);
  document.getElementById('qvDesc').textContent = p.description;
  document.getElementById('qvContents').innerHTML = p.contents.map((c) => `<li>${c}</li>`).join('');

  closeAllOverlays();
  quickViewModal.classList.add('open');
  backdrop.classList.add('open');
}

function closeAllOverlays() {
  bagDrawer.classList.remove('open');
  bagDrawer.setAttribute('aria-hidden', 'true');
  quickViewModal.classList.remove('open');
  backdrop.classList.remove('open');
}

/* Event Bindings */
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('currentYear').textContent = new Date().getFullYear();
  renderCatalog();
  updateBagUI();

  /* Sticky header elevation */
  const header = document.getElementById('siteHeader');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 18);
  }, { passive: true });

  /* Currency change */
  currencySelect.addEventListener('change', (e) => {
    state.currency = e.target.value;
    renderCatalog();
    updateBagUI();
    if (state.activeQuickViewId && quickViewModal.classList.contains('open')) {
      const p = PRODUCTS.find((item) => item.id === state.activeQuickViewId);
      if (p) document.getElementById('qvPrice').textContent = formatPrice(p.priceINR);
    }
    showToast(`Prices updated to ${state.currency}`);
  });

  /* Category Tabs & Filters */
  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      state.category = tab.dataset.category;
      filterTabs.forEach((t) => t.classList.toggle('active', t === tab));
      renderCatalog();
    });
  });

  priceFilter.addEventListener('change', (e) => {
    state.priceTier = e.target.value;
    renderCatalog();
  });

  sortFilter.addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderCatalog();
  });

  catalogSearch.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderCatalog();
  });

  /* Occasion pillar shortcuts */
  document.querySelectorAll('.pillar-card').forEach((card) => {
    card.addEventListener('click', () => {
      setCategoryAndScroll(card.dataset.filterTarget);
    });
  });

  /* Footer collection links */
  document.querySelectorAll('[data-footer-cat]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      setCategoryAndScroll(link.dataset.footerCat);
    });
  });

  /* Product Grid Delegation */
  productsGrid.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add]');
    if (addBtn) {
      addToBag(addBtn.dataset.add);
      return;
    }
    const qvTrigger = e.target.closest('[data-qv]');
    if (qvTrigger) {
      openQuickView(qvTrigger.dataset.qv);
    }
  });

  /* Quick View Interactions */
  document.getElementById('ribbonOptions').addEventListener('click', (e) => {
    const pill = e.target.closest('.ribbon-pill');
    if (!pill) return;
    state.selectedRibbon = pill.dataset.ribbon;
    document.querySelectorAll('.ribbon-pill').forEach((b) => b.classList.toggle('active', b === pill));
  });

  document.getElementById('qvAddBtn').addEventListener('click', () => {
    if (!state.activeQuickViewId) return;
    addToBag(state.activeQuickViewId, state.selectedRibbon);
    closeAllOverlays();
    openBagDrawer();
  });

  document.getElementById('qvBulkBtn').addEventListener('click', () => {
    const p = PRODUCTS.find((item) => item.id === state.activeQuickViewId);
    closeAllOverlays();
    if (p) {
      document.getElementById('inqNotes').value = `Requesting a bulk / bespoke quote inspired by "${p.title}".`;
      document.getElementById('inqQty').value = '15 – 50 Boxes';
    }
    document.getElementById('inquiry').scrollIntoView({ behavior: 'smooth' });
  });

  /* Bag Drawer Events */
  document.getElementById('openBagBtn').addEventListener('click', openBagDrawer);
  document.getElementById('closeBagBtn').addEventListener('click', closeAllOverlays);
  document.getElementById('closeQvBtn').addEventListener('click', closeAllOverlays);
  backdrop.addEventListener('click', closeAllOverlays);

  bagItemsContainer.addEventListener('click', (e) => {
    const dec = e.target.closest('[data-bag-dec]');
    const inc = e.target.closest('[data-bag-inc]');
    const del = e.target.closest('[data-bag-del]');
    if (dec) updateBagQty(Number(dec.dataset.bagDec), -1);
    if (inc) updateBagQty(Number(inc.dataset.bagInc), 1);
    if (del) {
      state.bag.splice(Number(del.dataset.bagDel), 1);
      updateBagUI();
    }
  });

  document.getElementById('checkoutBagBtn').addEventListener('click', () => {
    if (!state.bag.length) {
      showToast('Please add at least one gift box to proceed.');
      return;
    }
    const summaryLines = state.bag.map((item) => {
      const p = PRODUCTS.find((x) => x.id === item.id);
      return `${item.qty}x ${p ? p.title : item.id} (${item.ribbon})`;
    });
    const note = document.getElementById('giftNoteInput').value.trim();
    const notesField = document.getElementById('inqNotes');
    notesField.value = `Order Concierge Request:\n- ${summaryLines.join('\n- ')}${note ? `\nCalligraphy Note: "${note}"` : ''}`;
    closeAllOverlays();
    document.getElementById('inquiry').scrollIntoView({ behavior: 'smooth' });
    showToast('Your gift bag summary has been attached to the Concierge Form below.');
  });

  /* 3-Step Craftsmanship Accordion */
  const craftSteps = document.querySelectorAll('.craft-step');
  craftSteps.forEach((step) => {
    step.addEventListener('click', () => {
      craftSteps.forEach((s) => {
        const isTarget = s === step;
        s.classList.toggle('active', isTarget);
        s.querySelector('.craft-step-body').hidden = !isTarget;
      });
    });
  });

  /* Corporate / Wedding Prefill Buttons */
  document.querySelectorAll('[data-prefill-occasion]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById('inqOccasion').value = btn.dataset.prefillOccasion;
      document.getElementById('inqQty').value = '50 – 200 Boxes';
      document.getElementById('inquiry').scrollIntoView({ behavior: 'smooth' });
      document.getElementById('inqName').focus();
    });
  });

  /* Inquiry Form Submission */
  const inquiryForm = document.getElementById('inquiryForm');
  const inquirySuccess = document.getElementById('inquirySuccess');
  inquiryForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('inqName').value.trim();
    const occasion = document.getElementById('inqOccasion').value;
    const qty = document.getElementById('inqQty').value;

    document.getElementById('inquirySummaryText').textContent =
      `Thank you, ${name}. Our gifting concierge has logged your ${occasion} request (${qty}) and will reach out within 4 business hours with curated options.`;

    inquiryForm.style.display = 'none';
    inquirySuccess.classList.add('visible');
    showToast('Proposal request submitted to Gulzara Studio');
  });

  document.getElementById('resetInquiryBtn').addEventListener('click', () => {
    inquiryForm.reset();
    inquiryForm.style.display = 'block';
    inquirySuccess.classList.remove('visible');
  });

  /* Newsletter */
  document.getElementById('newsletterForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('newsletterEmail').value.trim();
    if (!email) return;
    document.getElementById('newsletterMsg').textContent = `Welcome to the Gulzara Private Dispatch (${email}).`;
    e.target.reset();
  });

  /* Mobile Drawer */
  const mobileDrawer = document.getElementById('mobileNavDrawer');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const closeMobileMenu = () => {
    mobileDrawer.classList.remove('open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  };
  mobileMenuBtn.addEventListener('click', () => {
    mobileDrawer.classList.add('open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    mobileMenuBtn.setAttribute('aria-expanded', 'true');
  });
  document.getElementById('closeMobileNav').addEventListener('click', closeMobileMenu);
  mobileDrawer.addEventListener('click', (e) => {
    if (e.target === mobileDrawer) closeMobileMenu();
  });
  document.querySelectorAll('.mobile-nav-link').forEach((a) => {
    a.addEventListener('click', closeMobileMenu);
  });

  /* Escape key closes overlays */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllOverlays();
      closeMobileMenu();
    }
  });
});
