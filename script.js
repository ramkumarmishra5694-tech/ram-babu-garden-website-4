// ===================== Helpers =====================
function starIconsHTML(count, size) {
  let html = '';
  for (let i = 0; i < 5; i++) {
    const filled = i < Math.floor(count);
    html += `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="${filled ? 'fill-yellow-400 text-yellow-400' : 'text-border fill-border'}" stroke="currentColor" stroke-width="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
  }
  return html;
}

function refreshIcons() {
  if (window.lucide) lucide.createIcons();
}

// ===================== Wishlist (in-memory + localStorage) =====================
const Wishlist = {
  items: JSON.parse(localStorage.getItem('barkify-wishlist') || '[]'),
  save() { localStorage.setItem('barkify-wishlist', JSON.stringify(this.items)); this.updateBadge(); },
  isIn(id) { return this.items.some((i) => i.id === id); },
  add(item) { if (!this.isIn(item.id)) { this.items.push(item); this.save(); } },
  remove(id) { this.items = this.items.filter((i) => i.id !== id); this.save(); },
  toggle(item) { this.isIn(item.id) ? this.remove(item.id) : this.add(item); },
  updateBadge() {
    const badge = document.getElementById('wishlist-count');
    if (!badge) return;
    if (this.items.length > 0) {
      badge.textContent = this.items.length;
      badge.classList.remove('hidden');
      badge.classList.add('flex');
    } else {
      badge.classList.add('hidden');
      badge.classList.remove('flex');
    }
  },
};

// ===================== Theme =====================
const ThemeCtl = {
  init() {
    const stored = localStorage.getItem('barkify-theme');
    if (stored === 'dark') document.documentElement.classList.add('dark');
    this.updateIcon();
  },
  toggle() {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('barkify-theme', isDark ? 'dark' : 'light');
    this.updateIcon();
  },
  updateIcon() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    const isDark = document.documentElement.classList.contains('dark');
    btn.innerHTML = `<i data-lucide="${isDark ? 'sun' : 'moon'}" class="w-5 h-5"></i>`;
    refreshIcons();
  },
};

// ===================== Header scroll =====================
function initHeaderScroll() {
  const header = document.getElementById('site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  });
}

// ===================== Search + Menu toggles =====================
function initHeaderToggles() {
  const searchToggle = document.getElementById('search-toggle');
  const searchBar = document.getElementById('search-bar');
  searchToggle.addEventListener('click', () => {
    searchBar.classList.toggle('hidden');
    if (!searchBar.classList.contains('hidden')) document.getElementById('search-input').focus();
  });

  const searchForm = document.getElementById('search-form');
  const searchInput = document.getElementById('search-input');
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    runBreedSearch(searchInput.value);
    document.getElementById('breeds').scrollIntoView({ behavior: 'smooth' });
    searchBar.classList.add('hidden');
  });
  searchInput.addEventListener('input', (e) => runBreedSearch(e.target.value));

  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  menuToggle.addEventListener('click', () => {
    const isHidden = mobileNav.classList.contains('hidden');
    mobileNav.classList.toggle('hidden');
    mobileNav.classList.toggle('flex');
    menuToggle.innerHTML = `<i data-lucide="${isHidden ? 'x' : 'menu'}" class="w-[22px] h-[22px]"></i>`;
    refreshIcons();
  });
  mobileNav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
    mobileNav.classList.add('hidden');
    mobileNav.classList.remove('flex');
    menuToggle.innerHTML = `<i data-lucide="menu" class="w-[22px] h-[22px]"></i>`;
    refreshIcons();
  }));

  document.getElementById('theme-toggle').addEventListener('click', () => ThemeCtl.toggle());
}

// ===================== Breeds Gallery =====================
let currentFilter = 'All';
let currentSearch = '';
const FILTERS = ['All', 'Family', 'Guard', 'Apartment', 'Active', 'Show', 'Fluffy', 'Hypo'];

function renderFilters() {
  const wrap = document.getElementById('breed-filters');
  wrap.innerHTML = FILTERS.map((f) => `
    <button data-filter="${f}" class="filter-btn px-4 py-1.5 rounded-full text-sm font-medium transition-all ${f === currentFilter ? 'bg-red-600 text-white shadow-lg shadow-red-500/30' : 'bg-secondary text-foreground hover:bg-red-50 hover:text-red-600 border border-border'}">${f}</button>
  `).join('');
  wrap.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      renderFilters();
      renderBreeds();
    });
  });
}

function breedCardHTML(breed) {
  const wished = Wishlist.isIn(breed.id);
  return `
  <div class="breed-card group relative bg-card border border-border rounded-2xl overflow-hidden cursor-pointer" data-id="${breed.id}">
    <div class="pointer-events-none absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-20"></div>
    <div class="relative h-52 overflow-hidden bg-gradient-to-br from-rose-50 to-red-50">
      <img src="${breed.image}" alt="${breed.name}" class="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
      <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 z-10">
        <div class="w-10 h-10 rounded-full bg-red-600/90 flex items-center justify-center shadow-lg shadow-red-500/40">
          <i data-lucide="zoom-in" class="w-[18px] h-[18px] text-white"></i>
        </div>
      </div>
      <button class="wishlist-btn absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full flex items-center justify-center transition-all ${wished ? 'bg-red-600 shadow-lg shadow-red-500/50' : 'bg-background/80 backdrop-blur hover:bg-red-50'}" data-id="${breed.id}" aria-label="Toggle wishlist">
        <i data-lucide="heart" class="w-3.5 h-3.5 ${wished ? 'fill-white text-white' : 'text-foreground'}"></i>
      </button>
      <div class="absolute bottom-2 left-2 z-10">
        <span class="bg-black/50 backdrop-blur text-white text-xs px-2.5 py-1 rounded-full font-medium">${breed.tags[0]}</span>
      </div>
    </div>
    <div class="p-4">
      <h3 class="font-bold text-foreground text-sm mb-1.5">${breed.name}</h3>
      <div class="flex items-center gap-1 mb-3">
        ${starIconsHTML(breed.rating, 11)}
        <span class="text-xs text-muted-foreground ml-1">(${breed.reviews})</span>
      </div>
      <div class="flex items-center justify-between text-xs text-muted-foreground mb-3">
        <span class="flex items-center gap-1"><i data-lucide="weight" class="w-[10px] h-[10px]"></i>${breed.size}</span>
        <span class="flex items-center gap-1"><i data-lucide="clock" class="w-[10px] h-[10px]"></i>${breed.lifespan}</span>
      </div>
      <a href="https://wa.me/918796309194?text=${encodeURIComponent(`Hi! I'm interested in the ${breed.name}. Can you tell me more about this breed and availability?`)}" target="_blank" rel="noopener noreferrer" class="wa-enquire w-full flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-600 border border-red-200 hover:border-red-600 text-red-600 hover:text-white py-2.5 rounded-xl text-xs font-semibold transition-all">
        <i data-lucide="message-circle" class="w-[13px] h-[13px]"></i> Enquire Now
      </a>
    </div>
  </div>`;
}

function renderBreeds() {
  const filtered = BREEDS.filter((b) => {
    const matchesFilter = currentFilter === 'All' || b.tags.includes(currentFilter);
    const matchesSearch = b.name.toLowerCase().includes(currentSearch.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  document.getElementById('breed-count').textContent = filtered.length;
  const gallery = document.getElementById('gallery');
  const noBreeds = document.getElementById('no-breeds');

  if (filtered.length === 0) {
    gallery.innerHTML = '';
    noBreeds.classList.remove('hidden');
  } else {
    noBreeds.classList.add('hidden');
    gallery.innerHTML = filtered.map(breedCardHTML).join('');
  }
  refreshIcons();

  gallery.querySelectorAll('.wishlist-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const breed = BREEDS.find((b) => b.id === btn.dataset.id);
      Wishlist.toggle({ id: breed.id, name: breed.name, price: '', image: breed.image });
      renderBreeds();
    });
  });

  gallery.querySelectorAll('.wa-enquire').forEach((el) => el.addEventListener('click', (e) => e.stopPropagation()));

  gallery.querySelectorAll('.breed-card').forEach((card) => {
    card.addEventListener('click', () => {
      const breed = BREEDS.find((b) => b.id === card.dataset.id);
      openBreedModal(breed);
      trackRecentlyViewed(breed);
    });
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      const cx = rect.width / 2, cy = rect.height / 2;
      const rotateX = ((y - cy) / cy) * -10;
      const rotateY = ((x - cx) / cx) * 10;
      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.04,1.04,1.04)`;
      card.style.transition = 'transform 0.1s ease';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
      card.style.transition = 'transform 0.5s ease';
    });
  });
}

function runBreedSearch(query) {
  currentSearch = query;
  currentFilter = 'All';
  renderFilters();
  renderBreeds();
}

// ===================== Breed Modal =====================
function openBreedModal(breed) {
  const wished = Wishlist.isIn(breed.id);
  const modal = document.getElementById('breed-modal');
  const content = document.getElementById('breed-modal-content');
  content.innerHTML = `
    <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-400 via-red-500 to-rose-400 rounded-t-3xl"></div>
    <div class="relative h-72">
      <img src="${breed.image}" alt="${breed.name}" class="w-full h-full object-cover object-top" />
      <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
      <button id="modal-close-btn" class="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/50 backdrop-blur flex items-center justify-center hover:bg-red-600 transition-colors" aria-label="Close">
        <i data-lucide="x" class="w-4 h-4 text-white"></i>
      </button>
      <div class="absolute bottom-4 left-5">
        <h3 class="text-2xl font-bold text-white drop-shadow-lg">${breed.name}</h3>
        <div class="flex items-center gap-1.5 mt-1">
          ${starIconsHTML(breed.rating, 12)}
          <span class="text-white/80 text-xs ml-1">(${breed.reviews} reviews)</span>
        </div>
      </div>
    </div>
    <div class="p-6">
      <p class="text-sm text-muted-foreground leading-relaxed mb-5">${breed.description}</p>
      <div class="grid grid-cols-3 gap-3 mb-5">
        <div class="bg-red-50 border border-red-100 rounded-2xl p-3 text-center">
          <i data-lucide="weight" class="w-3.5 h-3.5 text-red-500 mx-auto mb-1"></i>
          <p class="text-muted-foreground text-xs">Size</p><p class="font-bold text-foreground text-sm">${breed.size}</p>
        </div>
        <div class="bg-red-50 border border-red-100 rounded-2xl p-3 text-center">
          <i data-lucide="clock" class="w-3.5 h-3.5 text-red-500 mx-auto mb-1"></i>
          <p class="text-muted-foreground text-xs">Lifespan</p><p class="font-bold text-foreground text-sm">${breed.lifespan}</p>
        </div>
        <div class="bg-red-50 border border-red-100 rounded-2xl p-3 text-center">
          <i data-lucide="dna" class="w-3.5 h-3.5 text-red-500 mx-auto mb-1"></i>
          <p class="text-muted-foreground text-xs">Type</p><p class="font-bold text-foreground text-sm">${breed.tags[0]}</p>
        </div>
      </div>
      <div class="flex flex-wrap gap-1.5 mb-5">
        ${breed.tags.map((t) => `<span class="bg-red-100 text-red-700 text-xs px-3 py-1 rounded-full font-medium">${t}</span>`).join('')}
      </div>
      <div class="flex gap-3">
        <a href="https://wa.me/918796309194" target="_blank" rel="noopener noreferrer" class="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-3 rounded-2xl font-semibold text-sm transition-all shadow-lg shadow-red-500/30">
          <i data-lucide="message-circle" class="w-4 h-4"></i> Enquire on WhatsApp
        </a>
        <button id="modal-wishlist-btn" class="w-12 h-12 rounded-2xl border-2 flex items-center justify-center transition-all ${wished ? 'bg-red-600 border-red-600 text-white' : 'border-border text-muted-foreground hover:border-red-500 hover:text-red-500'}" aria-label="Toggle wishlist">
          <i data-lucide="heart" class="w-[18px] h-[18px] ${wished ? 'fill-white' : ''}"></i>
        </button>
      </div>
    </div>
  `;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  refreshIcons();

  document.getElementById('modal-close-btn').addEventListener('click', closeBreedModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeBreedModal(); });
  document.getElementById('modal-wishlist-btn').addEventListener('click', () => {
    Wishlist.toggle({ id: breed.id, name: breed.name, price: '', image: breed.image });
    openBreedModal(breed);
    renderBreeds();
  });
}

function closeBreedModal() {
  const modal = document.getElementById('breed-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

// ===================== Recently Viewed =====================
function trackRecentlyViewed(breed) {
  try {
    const stored = sessionStorage.getItem('barkify-recently-viewed');
    const existing = stored ? JSON.parse(stored) : [];
    const filtered = existing.filter((i) => i.id !== breed.id);
    const updated = [{ id: breed.id, name: breed.name, image: breed.image, price: '', viewedAt: Date.now() }, ...filtered].slice(0, 6);
    sessionStorage.setItem('barkify-recently-viewed', JSON.stringify(updated));
    renderRecentlyViewed();
  } catch (e) { /* ignore */ }
}

function renderRecentlyViewed() {
  let items = [];
  try {
    const stored = sessionStorage.getItem('barkify-recently-viewed');
    items = stored ? JSON.parse(stored) : [];
  } catch (e) { /* ignore */ }

  const section = document.getElementById('recently-viewed-section');
  if (items.length === 0) { section.classList.add('hidden'); return; }
  section.classList.remove('hidden');

  document.getElementById('recently-viewed-list').innerHTML = items.map((item) => `
    <div class="min-w-[180px] bg-card border border-border rounded-2xl overflow-hidden hover:shadow-md transition-shadow shrink-0">
      <div class="relative h-36"><img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover" /></div>
      <div class="p-3">
        <p class="font-semibold text-sm text-foreground truncate">${item.name}</p>
        <a href="https://wa.me/918796309194" target="_blank" rel="noopener noreferrer" class="mt-2 flex items-center justify-center gap-1.5 text-xs bg-primary/10 text-primary py-2 rounded-lg font-semibold hover:bg-primary hover:text-white transition-colors">
          <i data-lucide="message-circle" class="w-3 h-3"></i> Enquire
        </a>
      </div>
    </div>
  `).join('');
  refreshIcons();
}

// ===================== AI Recommendations =====================
const AI = { answers: {}, step: 0 };

function renderAIStep() {
  document.getElementById('ai-progress').innerHTML = AI_QUESTIONS.map((_, i) => `
    <div class="h-1.5 flex-1 rounded-full transition-all ${i <= AI.step ? 'bg-primary' : 'bg-border'}"></div>
  `).join('');
  const q = AI_QUESTIONS[AI.step];
  document.getElementById('ai-step-label').textContent = `Question ${AI.step + 1} of ${AI_QUESTIONS.length}`;
  document.getElementById('ai-question-text').textContent = q.question;
  document.getElementById('ai-options').innerHTML = q.options.map((opt) => `
    <button class="ai-option flex items-center justify-between text-left px-5 py-4 rounded-xl border border-border hover:border-primary hover:bg-primary/5 transition-all group" data-opt="${opt}">
      <span class="text-sm font-medium text-foreground">${opt}</span>
      <i data-lucide="chevron-right" class="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors"></i>
    </button>
  `).join('');
  refreshIcons();
  document.querySelectorAll('.ai-option').forEach((btn) => {
    btn.addEventListener('click', () => handleAIAnswer(q.id, btn.dataset.opt));
  });
}

function handleAIAnswer(questionId, answer) {
  AI.answers[questionId] = answer;
  if (AI.step < AI_QUESTIONS.length - 1) {
    AI.step++;
    renderAIStep();
  } else {
    showAIResults();
  }
}

function showAIResults() {
  const key = `${AI.answers.home}-${AI.answers.activity}-${AI.answers.experience}`;
  const results = AI_RECOMMENDATIONS[key] || AI_RECOMMENDATIONS.default;
  document.getElementById('ai-question-panel').classList.add('hidden');
  const panel = document.getElementById('ai-results-panel');
  panel.classList.remove('hidden');
  panel.classList.add('block');
  document.getElementById('ai-results-list').innerHTML = results.map((b) => `
    <div class="flex items-center gap-4 p-4 bg-secondary rounded-2xl">
      <div class="relative w-16 h-16 rounded-xl overflow-hidden shrink-0"><img src="${b.image}" alt="${b.name}" class="w-full h-full object-cover" /></div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center justify-between mb-1"><h4 class="font-bold text-foreground">${b.name}</h4><span class="text-primary font-bold text-sm">${b.price}</span></div>
        <p class="text-xs text-muted-foreground leading-relaxed">${b.reason}</p>
      </div>
    </div>
  `).join('');
  refreshIcons();
}

function initAI() {
  renderAIStep();
  document.getElementById('ai-retake').addEventListener('click', () => {
    AI.answers = {};
    AI.step = 0;
    document.getElementById('ai-results-panel').classList.add('hidden');
    document.getElementById('ai-results-panel').classList.remove('block');
    document.getElementById('ai-question-panel').classList.remove('hidden');
    renderAIStep();
  });
}

// ===================== Reviews Carousel =====================
let reviewStart = 0;
const REVIEWS_PER_PAGE = 3;

function renderReviews() {
  const visible = REVIEWS.slice(reviewStart, reviewStart + REVIEWS_PER_PAGE);
  document.getElementById('reviews-grid').innerHTML = visible.map((r) => `
    <div class="bg-card border border-border rounded-2xl p-6 relative hover:shadow-lg transition-shadow">
      <i data-lucide="quote" class="w-8 h-8 text-primary/15 absolute top-4 right-5"></i>
      <div class="flex items-center gap-3 mb-4">
        <div class="w-10 h-10 rounded-full bg-primary/15 text-primary font-bold flex items-center justify-center text-sm">${r.avatar}</div>
        <div>
          <div class="flex items-center gap-2">
            <p class="font-semibold text-sm text-foreground">${r.name}</p>
            ${r.verified ? '<span class="text-xs text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full font-medium">Verified</span>' : ''}
          </div>
          <p class="text-xs text-muted-foreground">${r.location} · ${r.date}</p>
        </div>
      </div>
      <div class="flex gap-0.5">${starIconsHTML(r.rating, 14)}</div>
      <p class="text-sm text-muted-foreground leading-relaxed mt-3">${r.review}</p>
      <div class="mt-4 pt-3 border-t border-border"><span class="text-xs bg-secondary text-secondary-foreground px-3 py-1 rounded-full">Bought: ${r.breed}</span></div>
    </div>
  `).join('');
  refreshIcons();

  document.getElementById('reviews-range').textContent = `${reviewStart + 1}–${Math.min(reviewStart + REVIEWS_PER_PAGE, REVIEWS.length)} of ${REVIEWS.length}`;
  document.getElementById('reviews-prev').disabled = reviewStart === 0;
  document.getElementById('reviews-next').disabled = reviewStart + REVIEWS_PER_PAGE >= REVIEWS.length;
}

function initReviews() {
  renderReviews();
  document.getElementById('reviews-prev').addEventListener('click', () => {
    reviewStart = Math.max(0, reviewStart - REVIEWS_PER_PAGE);
    renderReviews();
  });
  document.getElementById('reviews-next').addEventListener('click', () => {
    reviewStart = Math.min(REVIEWS.length - REVIEWS_PER_PAGE, reviewStart + REVIEWS_PER_PAGE);
    renderReviews();
  });
}

// ===================== FAQ =====================
let openFaqIndex = 0;

function renderFAQ() {
  document.getElementById('faq-list').innerHTML = FAQS.map((faq, i) => `
    <div class="bg-card border rounded-2xl overflow-hidden transition-all ${openFaqIndex === i ? 'border-primary shadow-md' : 'border-border'}">
      <button class="faq-toggle w-full flex items-center justify-between gap-4 px-6 py-4 text-left" data-idx="${i}" aria-expanded="${openFaqIndex === i}">
        <span class="font-semibold text-sm sm:text-base text-foreground leading-snug">${faq.q}</span>
        <i data-lucide="chevron-down" class="w-[18px] h-[18px] text-primary shrink-0 transition-transform duration-300 ${openFaqIndex === i ? 'rotate-180' : ''}"></i>
      </button>
      ${openFaqIndex === i ? `<div class="px-6 pb-5"><p class="text-sm text-muted-foreground leading-relaxed">${faq.a}</p></div>` : ''}
    </div>
  `).join('');
  refreshIcons();
  document.querySelectorAll('.faq-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx, 10);
      openFaqIndex = openFaqIndex === idx ? null : idx;
      renderFAQ();
    });
  });
}

// ===================== Newsletter =====================
function initNewsletter() {
  document.getElementById('newsletter-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('newsletter-email').value;
    if (!email) return;
    document.getElementById('newsletter-form').classList.add('hidden');
    const success = document.getElementById('newsletter-success');
    success.classList.remove('hidden');
    success.classList.add('flex');
    refreshIcons();
  });
}

// ===================== Contact Form =====================
function initContactForm() {
  document.getElementById('contact-form').addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('contact-form-wrap').classList.add('hidden');
    const success = document.getElementById('contact-success');
    success.classList.remove('hidden');
    success.classList.add('flex');
    refreshIcons();
  });
  document.getElementById('contact-reset').addEventListener('click', () => {
    document.getElementById('contact-form').reset();
    document.getElementById('contact-success').classList.add('hidden');
    document.getElementById('contact-success').classList.remove('flex');
    document.getElementById('contact-form-wrap').classList.remove('hidden');
  });
}

// ===================== WhatsApp Widget =====================
function initWhatsAppWidget() {
  const toggleBtn = document.getElementById('wa-toggle-btn');
  const callBtn = document.getElementById('wa-call-btn');
  const chatWindow = document.getElementById('wa-chat-window');
  const closeBtn = document.getElementById('wa-close');
  const iconOpen = document.getElementById('wa-icon-open');
  const iconClose = document.getElementById('wa-icon-close');

  document.getElementById('wa-quick-messages').innerHTML = QUICK_WA_MESSAGES.map((msg) => `
    <button class="wa-quick-msg text-left text-xs bg-white border border-border text-foreground px-3.5 py-2.5 rounded-xl hover:bg-primary hover:text-white hover:border-primary transition-all" data-msg="${msg}">${msg}</button>
  `).join('');

  function sendWA(msg) {
    window.open(`https://wa.me/918796309194?text=${encodeURIComponent(msg)}`, '_blank');
  }

  document.querySelectorAll('.wa-quick-msg').forEach((btn) => btn.addEventListener('click', () => sendWA(btn.dataset.msg)));

  function setOpen(open) {
    if (open) {
      chatWindow.classList.remove('hidden');
      callBtn.classList.add('hidden');
      iconOpen.classList.add('hidden');
      iconClose.classList.remove('hidden');
    } else {
      chatWindow.classList.add('hidden');
      callBtn.classList.remove('hidden');
      iconOpen.classList.remove('hidden');
      iconClose.classList.add('hidden');
    }
  }

  toggleBtn.addEventListener('click', () => setOpen(chatWindow.classList.contains('hidden')));
  closeBtn.addEventListener('click', () => setOpen(false));

  document.getElementById('wa-custom-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('wa-custom-input');
    if (input.value.trim()) { sendWA(input.value.trim()); input.value = ''; }
  });
}

// ===================== Init =====================
document.addEventListener('DOMContentLoaded', () => {
  ThemeCtl.init();
  Wishlist.updateBadge();
  initHeaderScroll();
  initHeaderToggles();
  renderFilters();
  renderBreeds();
  renderRecentlyViewed();
  initAI();
  initReviews();
  renderFAQ();
  initNewsletter();
  initContactForm();
  initWhatsAppWidget();
  document.getElementById('footer-year').textContent = new Date().getFullYear();
  refreshIcons();
});
