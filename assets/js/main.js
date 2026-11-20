/* =========================================================
   Beyazlux — Etkileşimler
   ========================================================= */
(() => {
  'use strict';
  document.documentElement.classList.remove('no-js');

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  let revealIO;
  const catName = id => (CATEGORIES.find(c => c.id === id) || {}).name || '';
  const typeName = id => (PROJECT_TYPES.find(t => t.id === id) || {}).name || '';
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  /* Fotoğraflar gorseller/ klasöründe WebP; her birinin telefon için -800 kopyası var
     (araclar/gorsel-kucult.py ikisini birden üretir). Veride yalnız ana dosya yazılır. */
  const IMG_DIR = 'gorseller/';
  const photo = (file, alt, sizes) => {
    const big = IMG_DIR + file, small = IMG_DIR + file.replace(/\.webp$/, '-800.webp');
    return `<img src="${big}" srcset="${small} 800w, ${big} 1600w" sizes="${sizes}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  };

  const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>';
  const CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';

  /* ---------- Header & mobil menü ---------- */
  const header = $('.site-header');
  const toTop = $('.to-top');
  const onScroll = () => {
    header && header.classList.toggle('is-scrolled', window.scrollY > 8);
    toTop && toTop.classList.toggle('is-visible', window.scrollY > 700);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop && toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  const toggle = $('.nav-toggle');
  const nav = $('#site-nav');
  const setNav = open => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
  };
  if (toggle && nav) {
    toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
    $$('a', nav).forEach(a => a.addEventListener('click', () => setNav(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setNav(false); });
    window.matchMedia('(min-width: 961px)').addEventListener('change', e => { if (e.matches) setNav(false); });
  }

  /* ---------- Kategori kartları ---------- */
  const catGrid = $('[data-render="categories"]');
  if (catGrid) {
    catGrid.innerHTML = CATEGORIES.map(c => {
      const count = PRODUCTS.filter(p => p.cat === c.id).length;
      return `<a class="cat-card reveal" href="urunler.html?kategori=${c.id}">
        <span class="cat-icon">${ICONS[c.id]}</span>
        <h3>${esc(c.name)}</h3>
        <span class="cat-count">${count} ürün ${ARROW}</span>
      </a>`;
    }).join('');
  }

  /* ---------- Ürün kartları ---------- */
  const productCard = p => `
    <article class="product-card reveal">
      <div class="product-media ${p.gorsel ? 'has-photo' : p.tone === 'cool' ? 'is-cool' : ''}">
        ${p.badge ? `<span class="badge ${p.badge === 'Yeni' ? 'is-new' : ''}">${esc(p.badge)}</span>` : ''}
        ${p.gorsel
          ? photo(p.gorsel, p.name, '(max-width: 640px) 100vw, 300px')
          : `<span class="p-icon" aria-hidden="true">${ICONS[p.cat]}</span>`}
      </div>
      <div class="product-body">
        <span class="product-cat">${esc(catName(p.cat))}</span>
        <h3>${esc(p.name)}</h3>
        ${p.code ? `<p class="product-code">Ürün kodu: ${esc(p.code)}</p>` : ''}
        ${p.w || p.lm || p.cct || p.ip ? `<ul class="spec-list">
          <li><b>${esc(p.w || '–')}</b><span>Güç</span></li>
          <li><b>${esc(p.lm || '–')}</b><span>Lümen</span></li>
          <li><b>${esc(p.cct || '–')}</b><span>Renk</span></li>
          <li><b>${esc(p.ip || '–')}</b><span>Koruma</span></li>
        </ul>` : ''}
        <a class="btn btn-outline btn-sm btn-block" href="iletisim.html?urun=${encodeURIComponent(p.code ? p.code + ' – ' + p.name : p.name)}">Teklif İste</a>
      </div>
    </article>`;

  const featured = $('[data-render="featured-products"]');
  if (featured) featured.innerHTML = PRODUCTS.filter(p => p.featured).map(productCard).join('');

  const productGrid = $('[data-render="products"]');
  if (productGrid) {
    const chips = $('[data-filter="products"]');
    const search = $('#product-search');
    const info = $('#product-count');
    let active = CATEGORIES.some(c => c.id === params.get('kategori')) ? params.get('kategori') : 'all';

    chips.innerHTML = [{ id: 'all', name: 'Tümü' }, ...CATEGORIES]
      .map(c => `<button type="button" class="chip" data-id="${c.id}" aria-pressed="${c.id === active}">${esc(c.name)}</button>`).join('');

    const norm = s => s.toLocaleLowerCase('tr');
    const draw = () => {
      const q = norm(search.value.trim());
      const list = PRODUCTS.filter(p =>
        (active === 'all' || p.cat === active) &&
        (!q || norm(`${p.name} ${p.code} ${catName(p.cat)}`).includes(q)));
      productGrid.innerHTML = list.length
        ? list.map(productCard).join('')
        : '<p class="empty-state">Aramanızla eşleşen ürün bulunamadı. Farklı bir kelime deneyin veya bize ulaşın.</p>';
      info.textContent = `${list.length} ürün listeleniyor`;
      observeReveal(productGrid);
    };

    chips.addEventListener('click', e => {
      const b = e.target.closest('.chip');
      if (!b) return;
      active = b.dataset.id;
      $$('.chip', chips).forEach(c => c.setAttribute('aria-pressed', String(c === b)));
      const url = new URL(location.href);
      active === 'all' ? url.searchParams.delete('kategori') : url.searchParams.set('kategori', active);
      history.replaceState(null, '', url);
      draw();
    });
    search.addEventListener('input', draw);
    draw();
  }

  /* ---------- Proje kartları & modal ---------- */
  /* Fotoğraf varsa onu, yoksa mekân türüne göre çizilmiş ışık illüstrasyonunu gösterir */
  const scene = (p, sizes = '(max-width: 640px) 100vw, 400px') => p.gorsel
    ? `<div class="scene has-photo">${photo(p.gorsel, p.title, sizes)}</div>`
    : `<div class="scene scene--${p.type}"><span class="scene-obj o1"></span><span class="scene-obj o2"></span></div>`;
  const projectCard = (p, i) => `
    <button type="button" class="project-card reveal" data-index="${i}" aria-haspopup="dialog">
      <div style="position:relative">
        <span class="tag">${esc(typeName(p.type))}</span>
        ${scene(p)}
      </div>
      <div class="project-info">
        <h3>${esc(p.title)}</h3>
        <div class="project-meta"><span>${PIN}${esc(p.location)}</span><span>${CAL}${p.year}</span></div>
      </div>
    </button>`;

  let modal;
  const openProject = i => {
    const p = PROJECTS[i];
    if (!modal) {
      modal = document.createElement('dialog');
      modal.className = 'modal';
      document.body.appendChild(modal);
      modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.modal-close')) modal.close(); });
    }
    modal.setAttribute('aria-label', p.title);
    modal.innerHTML = `
      <button class="modal-close" aria-label="Kapat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      ${scene(p, '(max-width: 900px) 100vw, 880px')}
      <div class="modal-body">
        <span class="eyebrow">${esc(typeName(p.type))}</span>
        <h2>${esc(p.title)}</h2>
        <div class="project-meta"><span>${PIN}${esc(p.location)}</span><span>${CAL}${p.year}</span></div>
        <div class="modal-stats">
          <div><b>${esc(p.area)}</b><span>Alan</span></div>
          <div><b>${esc(p.fixtures)}</b><span>Armatür</span></div>
          <div><b>${esc(p.saving)}</b><span>Enerji tasarrufu</span></div>
          <div><b>${p.year}</b><span>Teslim yılı</span></div>
        </div>
        <p>${esc(p.desc)}</p>
        <h3>Kullanılan ürünler</h3>
        <ul class="used-products">${p.products.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>`;
    modal.showModal();
  };
  document.addEventListener('click', e => {
    const card = e.target.closest('.project-card');
    if (card) openProject(+card.dataset.index);
  });

  const featuredProjects = $('[data-render="featured-projects"]');
  if (featuredProjects) featuredProjects.innerHTML = PROJECTS.slice(0, 3).map(projectCard).join('');

  const projectGrid = $('[data-render="projects"]');
  if (projectGrid) {
    const chips = $('[data-filter="projects"]');
    let active = 'all';
    chips.innerHTML = [{ id: 'all', name: 'Tümü' }, ...PROJECT_TYPES]
      .map(t => `<button type="button" class="chip" data-id="${t.id}" aria-pressed="${t.id === active}">${esc(t.name)}</button>`).join('');
    const draw = () => {
      projectGrid.innerHTML = PROJECTS.map((p, i) => [p, i])
        .filter(([p]) => active === 'all' || p.type === active)
        .map(([p, i]) => projectCard(p, i)).join('');
      observeReveal(projectGrid);
    };
    chips.addEventListener('click', e => {
      const b = e.target.closest('.chip');
      if (!b) return;
      active = b.dataset.id;
      $$('.chip', chips).forEach(c => c.setAttribute('aria-pressed', String(c === b)));
      draw();
    });
    draw();
  }

  /* ---------- Sayaçlar ---------- */
  const counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, end = +el.dataset.count, start = performance.now(), dur = 1400;
      const fmt = n => n.toLocaleString('tr-TR');
      const tick = t => {
        const k = Math.min(1, (t - start) / dur), eased = 1 - Math.pow(1 - k, 3);
        el.textContent = fmt(Math.round(end * eased));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      io.unobserve(el);
    }), { threshold: .6 });
    counters.forEach(c => io.observe(c));
  }

  /* ---------- Kaydırınca belirme ---------- */
  function observeReveal(root = document) {
    const els = $$('.reveal:not(.is-in)', root);
    if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('is-in')); return; }
    revealIO = revealIO || new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
    }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    els.forEach((el, i) => { el.style.transitionDelay = `${Math.min(i % 4, 3) * 70}ms`; revealIO.observe(el); });
  }
  observeReveal();

  /* ---------- İletişim formu ---------- */
  const form = $('#contact-form');
  if (form) {
    const urun = params.get('urun');
    if (params.get('konu') === 'katalog') {
      form.subject.value = 'katalog';
      form.message.value = 'Merhaba, güncel ürün kataloğunuzu e-posta ile almak istiyorum.\n\nFirma / proje: ';
    }
    if (urun) {
      form.subject.value = 'teklif';
      form.message.value = `Merhaba, "${urun}" ürünü için fiyat teklifi almak istiyorum.\n\nAdet: \nProje / uygulama alanı: `;
    }
    const rules = {
      name: v => v.trim().length >= 2 || 'Lütfen adınızı ve soyadınızı yazın.',
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Geçerli bir e-posta adresi yazın.',
      phone: v => !v.trim() || v.replace(/\D/g, '').length >= 10 || 'Telefon numarası en az 10 haneli olmalı.',
      subject: v => !!v || 'Lütfen bir konu seçin.',
      message: v => v.trim().length >= 10 || 'Mesajınız en az 10 karakter olmalı.'
    };
    const check = el => {
      const rule = rules[el.name];
      if (!rule) return true;
      const r = rule(el.value), field = el.closest('.field'), err = $('.error', field);
      field.classList.toggle('has-error', r !== true);
      err.textContent = r === true ? '' : r;
      el.setAttribute('aria-invalid', String(r !== true));
      return r === true;
    };
    Object.keys(rules).forEach(n => form[n].addEventListener('blur', () => check(form[n])));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const ok = Object.keys(rules).map(n => check(form[n])).every(Boolean);
      const kvkk = form.kvkk, kErr = $('#kvkk-error');
      kErr.textContent = kvkk.checked ? '' : 'Devam etmek için aydınlatma metnini onaylayın.';
      if (!ok || !kvkk.checked) { $('[aria-invalid="true"]', form)?.focus(); return; }

      /* TASLAK: Burada form verisi sunucuya gönderilecek (PHP, Formspree, Netlify Forms vb.) */
      const status = $('#form-status');
      status.className = 'form-status is-success';
      status.textContent = `Teşekkürler ${form.name.value.trim().split(' ')[0]}! Mesajınız alındı, en kısa sürede size dönüş yapacağız.`;
      form.reset();
    });
  }

  /* ---------- Yıl ---------- */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
})();
