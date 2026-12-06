/* ==========================================================================
   AIRASIA CORPORATE WEBSITE — CORE INTERACTIVITY (main.js)
   Course  : IMD318 Group Project (Universiti Teknologi MARA)
   Notes   : Navigation, Scroll Progress Bar, Accessibility Toolbar, Member
             Login Modal (inline validation), Button Ripples, Tabs, Accordions,
             Fare & Baggage Calculators, Destination Filter, Guestbook, Search.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initMobileNav();
  initPageTransitions();
  initAccessibilityToolbar();
  initMemberLoginModal();
  initButtonRipples();
  initTabs();
  initAccordions();
  initFareEstimator();
  initBaggageCalculator();
  initDestinationFilter();
  initContactForm();
  initGuestbook();
  initSiteSearch();
});

/* ---------- 1. TOAST NOTIFICATION HELPER ---------- */
function showToast(message) {
  let toast = document.getElementById('site-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'site-toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3400);
}

/* Helper to display inline form status right beside form controls */
function setFormFeedback(form, type, message) {
  let box = form.querySelector('.form-feedback');
  if (!box) {
    box = document.createElement('div');
    box.className = 'form-feedback';
    box.setAttribute('role', 'alert');
    form.appendChild(box);
  }
  box.className = `form-feedback ${type}`;
  box.textContent = message;
}

/* ---------- 2. STICKY GLASS HEADER & READING PROGRESS BAR ---------- */
function initStickyHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  // Create thin crimson scroll-progress line inside sticky header
  let bar = header.querySelector('.scroll-progress');
  if (!bar) {
    bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    header.appendChild(bar);
  }

  const onScroll = () => {
    const scrollTop = window.scrollY;
    header.classList.toggle('scrolled', scrollTop > 12);
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
    bar.style.width = `${pct.toFixed(1)}%`;
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- 3. MOBILE NAVIGATION DRAWER ---------- */
function initMobileNav() {
  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('primary-nav');
  if (!toggle || !nav) return;

  const menuSvg = '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
  const closeSvg = '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

  toggle.innerHTML = menuSvg;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.innerHTML = isOpen ? closeSvg : menuSvg;
  });
}

/* ---------- 4. SMOOTH PAGE TRANSITION CURTAIN ---------- */
function initPageTransitions() {
  const curtain = document.getElementById('page-curtain');
  if (!curtain) return;

  document.querySelectorAll('a[href]').forEach((link) => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:') || link.target === '_blank') {
      return;
    }
    link.addEventListener('click', (e) => {
      if (document.body.classList.contains('reduce-motion') || document.body.classList.contains('text-only')) {
        return;
      }
      e.preventDefault();
      curtain.style.transition = 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)';
      curtain.style.transformOrigin = 'bottom';
      curtain.style.transform = 'scaleY(1)';
      setTimeout(() => {
        window.location.href = href;
      }, 280);
    });
  });
}

/* ---------- 5. ACCESSIBILITY TOOLBAR (PERSISTED ACROSS ALL PAGES) ---------- */
function initAccessibilityToolbar() {
  const root = document.documentElement;
  const body = document.body;

  const savedFont = parseFloat(localStorage.getItem('aa_font_scale') || '1');
  const savedContrast = localStorage.getItem('aa_high_contrast') === 'true';
  const savedTextOnly = localStorage.getItem('aa_text_only') === 'true';
  const savedMotion = localStorage.getItem('aa_reduce_motion') === 'true';

  root.style.setProperty('--font-scale', savedFont);
  body.classList.toggle('high-contrast', savedContrast);
  body.classList.toggle('text-only', savedTextOnly);
  body.classList.toggle('reduce-motion', savedMotion);

  const btnTextOnly = document.getElementById('a11y-text-only');
  const btnContrast = document.getElementById('a11y-contrast');
  const btnMotion = document.getElementById('a11y-motion');
  const btnFontInc = document.getElementById('a11y-font-inc');
  const btnFontDec = document.getElementById('a11y-font-dec');
  const btnReset = document.getElementById('a11y-reset');

  function syncStates() {
    if (btnTextOnly) btnTextOnly.setAttribute('aria-pressed', String(body.classList.contains('text-only')));
    if (btnContrast) btnContrast.setAttribute('aria-pressed', String(body.classList.contains('high-contrast')));
    if (btnMotion) btnMotion.setAttribute('aria-pressed', String(body.classList.contains('reduce-motion')));
  }
  syncStates();

  if (btnTextOnly) {
    btnTextOnly.addEventListener('click', () => {
      const next = body.classList.toggle('text-only');
      localStorage.setItem('aa_text_only', String(next));
      syncStates();
      showToast(next ? 'Text-Only Mode enabled (visuals & glass disabled).' : 'Standard visual mode restored.');
    });
  }

  if (btnContrast) {
    btnContrast.addEventListener('click', () => {
      const next = body.classList.toggle('high-contrast');
      localStorage.setItem('aa_high_contrast', String(next));
      syncStates();
      showToast(next ? 'High Contrast Mode enabled.' : 'High Contrast Mode disabled.');
    });
  }

  if (btnMotion) {
    btnMotion.addEventListener('click', () => {
      const next = body.classList.toggle('reduce-motion');
      localStorage.setItem('aa_reduce_motion', String(next));
      syncStates();
      showToast(next ? 'Reduced Motion enabled.' : 'Animations enabled.');
    });
  }

  if (btnFontInc) {
    btnFontInc.addEventListener('click', () => {
      let current = parseFloat(getComputedStyle(root).getPropertyValue('--font-scale')) || 1;
      current = Math.min(1.3, +(current + 0.1).toFixed(2));
      root.style.setProperty('--font-scale', current);
      localStorage.setItem('aa_font_scale', String(current));
      showToast(`Text size set to ${Math.round(current * 100)}%.`);
    });
  }

  if (btnFontDec) {
    btnFontDec.addEventListener('click', () => {
      let current = parseFloat(getComputedStyle(root).getPropertyValue('--font-scale')) || 1;
      current = Math.max(0.85, +(current - 0.1).toFixed(2));
      root.style.setProperty('--font-scale', current);
      localStorage.setItem('aa_font_scale', String(current));
      showToast(`Text size set to ${Math.round(current * 100)}%.`);
    });
  }

  if (btnReset) {
    btnReset.addEventListener('click', () => {
      root.style.setProperty('--font-scale', 1);
      body.classList.remove('text-only', 'high-contrast', 'reduce-motion');
      localStorage.removeItem('aa_font_scale');
      localStorage.removeItem('aa_text_only');
      localStorage.removeItem('aa_high_contrast');
      localStorage.removeItem('aa_reduce_motion');
      syncStates();
      showToast('Accessibility settings reset to default.');
    });
  }
}

/* ---------- 6. MEMBER LOGIN MODAL (INLINE FEEDBACK & FOCUS RETURN) ---------- */
function initMemberLoginModal() {
  const modal = document.getElementById('login-modal');
  const openBtns = document.querySelectorAll('[data-open-login]');
  const closeBtn = document.getElementById('close-login-modal');
  const form = document.getElementById('member-login-form');
  const statusEl = document.getElementById('member-status-badge');
  if (!modal) return;

  let lastTrigger = null;

  const savedUser = localStorage.getItem('aa_member_name');
  if (savedUser && statusEl) {
    statusEl.textContent = `Hi, ${savedUser}`;
  }

  function openModal(trigger) {
    lastTrigger = trigger || null;
    modal.classList.add('open');
    const firstInput = modal.querySelector('input');
    if (firstInput) firstInput.focus();
  }

  function closeModal() {
    modal.classList.remove('open');
    if (lastTrigger) lastTrigger.focus();
  }

  openBtns.forEach((btn) => btn.addEventListener('click', () => openModal(btn)));
  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeModal();
    }
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = form.querySelector('#login-email').value.trim();
      const pass = form.querySelector('#login-password').value.trim();
      if (!email.includes('@') || pass.length < 4) {
        setFormFeedback(form, 'error', 'Enter a valid email address and a password of at least 4 characters.');
        return;
      }
      const displayName = email.split('@')[0];
      localStorage.setItem('aa_member_name', displayName);
      if (statusEl) statusEl.textContent = `Hi, ${displayName}`;
      setFormFeedback(form, 'success', `Signed in as ${displayName}.`);
      setTimeout(() => {
        closeModal();
        form.reset();
        const fb = form.querySelector('.form-feedback');
        if (fb) fb.style.display = 'none';
      }, 400);
      showToast(`Welcome aboard AirAsia Rewards, ${displayName}!`);
    });
  }
}

/* ---------- 7. ANIMATED BUTTON RIPPLE ---------- */
function initButtonRipples() {
  document.querySelectorAll('.btn').forEach((btn) => {
    btn.addEventListener('click', function (e) {
      if (document.body.classList.contains('reduce-motion')) return;
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'btn-ripple';
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });
}

/* ---------- 8. INTERACTIVE TABS (WITH KEYBOARD SUPPORT) ---------- */
function initTabs() {
  document.querySelectorAll('[data-tabs]').forEach((container) => {
    const buttons = container.querySelectorAll('.tab-btn');
    const panels = container.querySelectorAll('.tab-panel');

    buttons.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.tabTarget;
        buttons.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        panels.forEach((p) => p.classList.remove('active'));

        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        const targetPanel = container.querySelector(`#${targetId}`);
        if (targetPanel) targetPanel.classList.add('active');
      });

      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          buttons[(idx + 1) % buttons.length].focus();
          buttons[(idx + 1) % buttons.length].click();
        } else if (e.key === 'ArrowLeft') {
          buttons[(idx - 1 + buttons.length) % buttons.length].focus();
          buttons[(idx - 1 + buttons.length) % buttons.length].click();
        }
      });
    });
  });
}

/* ---------- 9. INTERACTIVE ACCORDIONS ---------- */
function initAccordions() {
  document.querySelectorAll('.accordion-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.accordion-item');
      const content = item.querySelector('.accordion-content');
      const isOpen = item.classList.toggle('open');
      trigger.setAttribute('aria-expanded', String(isOpen));
      content.style.maxHeight = isOpen ? `${content.scrollHeight}px` : '0px';
    });
  });
}

/* ---------- 10. HOME FLIGHT FARE ESTIMATOR ---------- */
function initFareEstimator() {
  const form = document.getElementById('fare-estimator-form');
  const outputPrice = document.getElementById('fare-output-price');
  const outputSummary = document.getElementById('fare-output-summary');
  if (!form || !outputPrice) return;

  const baseFares = {
    LGK: { name: 'Langkawi (LGK)', price: 89, duration: '1h 05m' },
    SIN: { name: 'Singapore (SIN)', price: 129, duration: '1h 05m' },
    DMK: { name: 'Bangkok (DMK)', price: 199, duration: '2h 15m' },
    DPS: { name: 'Bali Denpasar (DPS)', price: 249, duration: '3h 05m' },
    HND: { name: 'Tokyo Haneda (HND)', price: 689, duration: '7h 05m' },
    SYD: { name: 'Sydney (SYD)', price: 899, duration: '8h 25m' }
  };

  function calculate() {
    const destCode = document.getElementById('est-destination').value;
    const pax = Math.max(1, parseInt(document.getElementById('est-passengers').value, 10) || 1);
    const trip = document.getElementById('est-trip').value;
    const cabin = document.getElementById('est-cabin').value;

    const info = baseFares[destCode] || baseFares.LGK;
    const cabinMult = cabin === 'quiet' ? 1.35 : cabin === 'flatbed' ? 2.4 : 1;
    const tripMult = trip === 'return' ? 1.85 : 1;
    const total = Math.round(info.price * pax * cabinMult * tripMult);

    outputPrice.textContent = `RM ${total.toLocaleString()}`;
    outputSummary.textContent = `Kuala Lumpur (KUL) → ${info.name} • ${pax} guest(s) • ${trip === 'return' ? 'Return' : 'One-way'} • Est. flight time ${info.duration}`;

    const passDest = document.getElementById('pass-dest-code');
    const passCity = document.getElementById('pass-dest-city');
    if (passDest) passDest.textContent = destCode;
    if (passCity) passCity.textContent = info.name.split(' (')[0];
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    calculate();
    showToast('Fare estimate updated & synced to your 3D Boarding Pass!');
  });

  form.addEventListener('change', calculate);
  calculate();
}

/* ---------- 11. SERVICES BAGGAGE & ADD-ON CALCULATOR ---------- */
function initBaggageCalculator() {
  const form = document.getElementById('baggage-calc-form');
  const totalEl = document.getElementById('baggage-total-price');
  const noteEl = document.getElementById('baggage-total-note');
  if (!form || !totalEl) return;

  function updateTotal() {
    const bagPrice = parseInt(document.getElementById('calc-bag').value, 10) || 0;
    const mealPrice = parseInt(document.getElementById('calc-meal').value, 10) || 0;
    const seatPrice = parseInt(document.getElementById('calc-seat').value, 10) || 0;
    const total = bagPrice + mealPrice + seatPrice;
    totalEl.textContent = `RM ${total}`;
    noteEl.textContent = total === 0
      ? 'Base fare only (includes 7kg cabin baggage).'
      : 'Includes selected pre-booked add-ons — saves up to 25% vs airport counter rates.';
  }

  form.addEventListener('change', updateTotal);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    updateTotal();
    showToast(`Add-on bundle estimated at ${totalEl.textContent}.`);
  });
  updateTotal();
}

/* ---------- 12. DESTINATIONS CATEGORY FILTER ---------- */
function initDestinationFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
  const cards = document.querySelectorAll('.dest-card[data-region]');
  if (!filterBtns.length || !cards.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const region = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      cards.forEach((card) => {
        const match = region === 'all' || card.dataset.region === region;
        card.style.display = match ? '' : 'none';
      });
    });
  });
}

/* ---------- 13. CONTACT FORM VALIDATION (INLINE + TOAST) ---------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('#contact-name').value.trim();
    const email = form.querySelector('#contact-email').value.trim();
    const msg = form.querySelector('#contact-message').value.trim();

    if (!name || !email.includes('@') || msg.length < 8) {
      setFormFeedback(form, 'error', 'Please enter your name, a valid email address, and a message of at least 8 characters.');
      return;
    }
    setFormFeedback(form, 'success', `Thank you, ${name}! Your inquiry has been logged for our team.`);
    showToast(`Inquiry received from ${name}.`);
    form.reset();
  });
}

/* ---------- 14. INTERACTIVE GUESTBOOK (DOM + LOCALSTORAGE) ---------- */
function initGuestbook() {
  const form = document.getElementById('guestbook-form');
  const list = document.getElementById('guestbook-list');
  if (!form || !list) return;

  const defaultEntries = [
    {
      name: 'Nurul Aina',
      route: 'KUL → LGK',
      rating: '5 / 5',
      comment: 'Smooth online check-in via AirAsia MOVE and the Pak Nasser Nasi Lemak was delicious!',
      date: '2 Dec 2026'
    },
    {
      name: 'Daniel Tan',
      route: 'KUL → HND',
      rating: '5 / 5',
      comment: 'Great value for long-haul travel to Tokyo. Cabin crew were warm and attentive throughout.',
      date: '4 Dec 2026'
    }
  ];

  function loadEntries() {
    try {
      return JSON.parse(localStorage.getItem('aa_guestbook')) || defaultEntries;
    } catch {
      return defaultEntries;
    }
  }

  function render() {
    const entries = loadEntries();
    list.innerHTML = entries.map((item) => `
      <article class="card card-glass" style="padding:20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;">
          <strong>${escapeHtml(item.name)}</strong>
          <span class="card-meta" style="margin:0;">${escapeHtml(item.route)} • ${escapeHtml(item.rating)}</span>
        </div>
        <p style="margin-top:0;">${escapeHtml(item.comment)}</p>
        <small style="color:var(--ink-muted);display:block;margin-top:10px;">Posted on ${escapeHtml(item.date)}</small>
      </article>
    `).join('');
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('#gb-name').value.trim();
    const route = form.querySelector('#gb-route').value;
    const rating = form.querySelector('#gb-rating').value;
    const comment = form.querySelector('#gb-comment').value.trim();

    if (!name || comment.length < 5) {
      setFormFeedback(form, 'error', 'Please enter your name and at least 5 characters for your flight review.');
      return;
    }

    const entries = loadEntries();
    entries.unshift({
      name,
      route,
      rating,
      comment,
      date: '6 Dec 2026'
    });
    localStorage.setItem('aa_guestbook', JSON.stringify(entries));
    render();
    form.reset();
    setFormFeedback(form, 'success', 'Your traveller review is now live in the Guestbook.');
    showToast('Review added to the Traveller Guestbook!');
  });

  render();
}

/* ---------- 15. LIVE SITE SEARCH ENGINE ---------- */
function initSiteSearch() {
  const input = document.getElementById('site-search-input');
  const resultsBox = document.getElementById('site-search-results');
  if (!input || !resultsBox) return;

  const siteIndex = [
    { title: 'Home — 3D Flight Route Globe & Fare Estimator', url: 'index.html', tags: 'home 3d globe routes fare calculator boarding pass promo airasia' },
    { title: 'About AirAsia — Corporate Profile & History Timeline', url: 'about.html', tags: 'about history tony fernandes vision mission values timeline 2001' },
    { title: 'Market Position & Airline Competitors Comparison', url: 'about.html#competitors', tags: 'competitors malaysia airlines batik air scoot market share low cost' },
    { title: 'Flights & Services — Cabin Classes & AirAsia MOVE', url: 'services.html', tags: 'services flights flatbed quiet zone move superapp wifi' },
    { title: 'Santan In-Flight Dining & Baggage Add-on Calculator', url: 'services.html#calculator', tags: 'santan nasi lemak food dining baggage 20kg 30kg seats calculator' },
    { title: 'Destinations & Filterable Travel Gallery', url: 'destinations.html', tags: 'destinations kuala lumpur langkawi tokyo bali bangkok singapore sydney' },
    { title: 'Multimedia Showcase — Promo Video & Boarding Chime Audio', url: 'destinations.html#multimedia', tags: 'video mp4 audio boarding chime sound multimedia captions transcript' },
    { title: 'Contact Us, Guestbook & FAQ Support', url: 'contact.html', tags: 'contact email phone redq sepang guestbook reviews faq accordion' },
    { title: 'Accessibility Guide & Assistive Software Links', url: 'sitemap.html#accessibility', tags: 'accessibility handicapped text only nvda jaws voiceover screen reader contrast' },
    { title: 'Project Team Authority, Credentials & Dates Log', url: 'sitemap.html#authority', tags: 'team members uitm imd318 student id dates created updated data collection' }
  ];

  function performSearch(query) {
    const q = query.trim().toLowerCase();
    const matches = q
      ? siteIndex.filter((item) => item.title.toLowerCase().includes(q) || item.tags.includes(q))
      : siteIndex;

    if (!matches.length) {
      resultsBox.innerHTML = `<p style="color:var(--ink-secondary);padding:14px 0;">No pages matched "<strong>${escapeHtml(query)}</strong>". Try searching for <em>flights</em>, <em>santan</em>, <em>video</em>, <em>accessibility</em>, or <em>competitors</em>.</p>`;
      return;
    }

    resultsBox.innerHTML = matches.map((item) => `
      <a href="${item.url}" class="card card-glass" style="display:flex;justify-content:space-between;align-items:center;padding:16px 20px;margin-bottom:10px;">
        <div>
          <strong style="color:var(--ink-primary);display:block;">${item.title}</strong>
          <small style="color:var(--ink-muted);font-family:var(--font-mono);">${item.url}</small>
        </div>
        <span style="color:var(--red-dark);font-weight:700;">Open →</span>
      </a>
    `).join('');
  }

  input.addEventListener('input', (e) => performSearch(e.target.value));
  performSearch('');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
