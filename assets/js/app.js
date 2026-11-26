// Belle d'Ivoire — éléments communs à toutes les pages
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  BDI.$ = $; BDI.$$ = $$;

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  BDI.store = store;

  /* ---------------- Devise ---------------- */
  const EUR = 655.957; // parité fixe FCFA / euro
  BDI.cur = store.get('bdi-cur', 'XOF') === 'EUR' ? 'EUR' : 'XOF';
  BDI.fmt = n => BDI.cur === 'EUR'
    ? (n / EUR).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/ | /g, ' ') + ' €'
    : Math.round(n).toLocaleString('fr-FR').replace(/ | /g, ' ') + ' FCFA';
  BDI.refreshPrices = (root = document) => $$('[data-price]', root).forEach(el => { el.textContent = BDI.fmt(+el.dataset.price); });
  BDI.setCurrency = c => {
    BDI.cur = c; store.set('bdi-cur', c);
    BDI.refreshPrices();
    $$('.cur-opt').forEach(b => b.classList.toggle('on', b.dataset.cur === c));
    $('#curLabel').textContent = c === 'EUR' ? 'EUR' : 'FCFA';
    document.dispatchEvent(new CustomEvent('currency:change'));
  };

  /* ---------------- Panier ---------------- */
  const validLine = l => { const p = BDI.get(l.id); return p && p.colors.some(c => c.key === l.color) && l.q > 0; };
  BDI.cart = {
    items: store.get('bdi-cart2', []).filter(validLine),
    key: l => [l.id, l.color, l.length, l.density].join('|'),
    save() { store.set('bdi-cart2', this.items); document.dispatchEvent(new CustomEvent('cart:change')); },
    add(line) {
      const p = BDI.get(line.id);
      line = { color: p.colors[0].key, length: p.length, density: '180', q: 1, ...line };
      const ex = this.items.find(i => this.key(i) === this.key(line));
      ex ? ex.q += line.q : this.items.push(line);
      this.save();
    },
    setQty(k, q) { const it = this.items.find(i => this.key(i) === k); if (!it) return; it.q = Math.max(0, Math.min(10, q)); if (!it.q) this.remove(k); else this.save(); },
    remove(k) { this.items = this.items.filter(i => this.key(i) !== k); this.save(); },
    clear() { this.items = []; this.save(); },
    unit: l => BDI.priceOf(BDI.get(l.id), l),
    count() { return this.items.reduce((s, i) => s + i.q, 0); },
    total() { return this.items.reduce((s, i) => s + i.q * this.unit(i), 0); },
  };

  /* ---------------- Gabarits ---------------- */
  const page = document.body.dataset.page || '';
  const nav = [
    ['index.html', 'Accueil', 'home'], ['boutique.html', 'Perruques', 'shop'], ['index.html#textures', 'Textures', 'tex'],
    ['boutique.html?collection=1', 'Collection', 'col'], ['aide.html', 'Aide & Contact', 'help'],
  ];
  const icon = {
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>',
  };
  const header = `
  <div class="announce"><p>Livraison offerte partout en Côte d'Ivoire dès 150 000 FCFA &nbsp;·&nbsp; Achetez maintenant, payez en 3 fois</p></div>
  <header class="header" id="header">
    <button class="burger" id="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
    <nav class="nav" id="nav">${nav.map(([h, t, k]) => `<a href="${h}" class="${k === page ? 'active' : ''}">${t}</a>`).join('')}</nav>
    <a href="index.html" class="logo">Belle d'Ivoire</a>
    <div class="tools">
      <div class="currency" id="currency">
        <button class="cur-btn" id="curBtn" aria-haspopup="true"><span class="flag"><i></i><i></i><i></i></span> <span id="curLabel">FCFA</span> <small>⌄</small></button>
        <div class="cur-menu" id="curMenu">
          <button class="cur-opt" data-cur="XOF">FCFA — Franc CFA</button>
          <button class="cur-opt" data-cur="EUR">EUR — Euro</button>
        </div>
      </div>
      <button aria-label="Rechercher" id="searchBtn">${icon.search}</button>
      <a href="aide.html#contact" aria-label="Contact" class="hide-sm">${icon.user}</a>
      <button aria-label="Panier" id="cartBtn" class="cart-btn">${icon.bag}<b id="cartCount">0</b></button>
    </div>
  </header>`;

  const footer = `
  <footer class="footer" id="contact">
    <div class="f-grid">
      <div class="f-brand"><a href="index.html" class="f-logo">Belle d'Ivoire</a>
        <p>Perruques de luxe en cheveux humains, coupées et colorées à Abidjan pour un rendu fondu et naturel.</p></div>
      <div><h5>Boutique</h5><a href="boutique.html?texture=bodywave">Body Wave</a><a href="boutique.html?texture=lisse">Bone Straight</a><a href="boutique.html?color=platine">Blonde 613</a><a href="boutique.html">Toutes les perruques</a></div>
      <div><h5>Aide</h5><a href="aide.html#faq">FAQ</a><a href="aide.html#livraison">Livraison</a><a href="aide.html#retours">Politique de retour</a><a href="aide.html#entretien">Entretien de la perruque</a></div>
      <div><h5>Suivez-nous</h5><a href="https://www.instagram.com/" target="_blank" rel="noopener">Instagram</a><a href="https://www.tiktok.com/" target="_blank" rel="noopener">TikTok</a><a href="https://wa.me/2250700000000" target="_blank" rel="noopener">WhatsApp</a><a href="mailto:contact@belledivoire.ci">contact@belledivoire.ci</a></div>
    </div>
    <div class="f-bottom"><span>© ${new Date().getFullYear()} Belle d'Ivoire · Abidjan, Côte d'Ivoire</span><span>Wave · Orange Money · MTN MoMo · Moov Money · Visa</span></div>
  </footer>`;

  const overlays = `
  <div class="overlay" id="overlay"></div>
  <aside class="drawer" id="drawer" aria-label="Panier" aria-hidden="true">
    <div class="d-head"><h3>Votre panier <span id="dCount"></span></h3><button id="closeCart" aria-label="Fermer">✕</button></div>
    <div class="d-ship"><div class="d-ship-bar"><i id="shipBar"></i></div><p id="shipNote"></p></div>
    <div class="d-items" id="cartItems"></div>
    <div class="d-foot">
      <div class="d-total"><span>Sous-total</span><b id="cartTotal"></b></div>
      <a href="panier.html" class="btn-dark">Finaliser la commande</a>
      <button class="d-continue" id="continueBtn">Continuer mes achats</button>
    </div>
  </aside>
  <div class="search" id="search" aria-hidden="true">
    <div class="search-box">
      <input id="searchInput" type="search" placeholder="Rechercher une perruque, une texture, une couleur…" autocomplete="off">
      <button id="closeSearch" aria-label="Fermer">✕</button>
    </div>
    <div class="search-res" id="searchRes"></div>
  </div>
  <div class="toast" id="toast" role="status"></div>
  <div class="curtain" id="curtain"><span>Belle d'Ivoire</span></div>`;

  $('#site-header') && ($('#site-header').outerHTML = header);
  $('#site-footer') && ($('#site-footer').outerHTML = footer);
  document.body.insertAdjacentHTML('beforeend', overlays);

  /* ---------------- Toast ---------------- */
  let tt;
  BDI.toast = msg => {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2400);
  };

  /* ---------------- Menu mobile ---------------- */
  const closeNav = () => { $('#nav').classList.remove('open'); $('#burger').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false'); document.body.classList.remove('nav-open'); };
  $('#burger').addEventListener('click', () => {
    const open = !$('#nav').classList.contains('open');
    $('#nav').classList.toggle('open', open); $('#burger').classList.toggle('open', open);
    $('#burger').setAttribute('aria-expanded', open); document.body.classList.toggle('nav-open', open);
  });
  $$('#nav a').forEach(a => a.addEventListener('click', closeNav));
  addEventListener('resize', () => { if (innerWidth > 860) closeNav(); });

  /* ---------------- Devise ---------------- */
  $('#curBtn').addEventListener('click', e => { e.stopPropagation(); $('#currency').classList.toggle('open'); });
  $$('.cur-opt').forEach(b => b.addEventListener('click', () => {
    BDI.setCurrency(b.dataset.cur); $('#currency').classList.remove('open');
    BDI.toast(b.dataset.cur === 'EUR' ? 'Prix affichés en euros' : 'Prix affichés en francs CFA');
  }));
  document.addEventListener('click', e => { if (!e.target.closest('#currency')) $('#currency').classList.remove('open'); });

  /* ---------------- Tiroir panier ---------------- */
  const openCart = () => { closeSearch(); document.body.classList.add('cart-open'); $('#drawer').setAttribute('aria-hidden', 'false'); };
  const closeCart = () => { document.body.classList.remove('cart-open'); $('#drawer').setAttribute('aria-hidden', 'true'); };
  BDI.openCart = openCart;
  $('#cartBtn').addEventListener('click', openCart);
  $('#closeCart').addEventListener('click', closeCart);
  $('#continueBtn').addEventListener('click', closeCart);
  $('#overlay').addEventListener('click', () => { closeCart(); closeNav(); });

  BDI.lineHTML = (l, cls = 'd-item') => {
    const p = BDI.get(l.id), c = BDI.colorOf(p, l.color), k = BDI.cart.key(l);
    const d = BDI.DENSITIES.find(x => x.key === l.density) || BDI.DENSITIES[0];
    return `<div class="${cls}" data-key="${k}">
      <a href="produit.html?id=${p.id}&color=${c.key}"><img src="${BDI.img(c.imgs[0])}" alt="${p.name}"></a>
      <div class="li-info"><a href="produit.html?id=${p.id}&color=${c.key}" class="li-name">${p.name}</a>
        <small>${BDI.COLORS[c.key].label} · ${l.length}" · ${d.label}</small>
        <div class="qty"><button data-dq="-1" aria-label="Moins">−</button><span>${l.q}</span><button data-dq="1" aria-label="Plus">+</button></div></div>
      <div class="li-end"><b data-price="${BDI.cart.unit(l) * l.q}">${BDI.fmt(BDI.cart.unit(l) * l.q)}</b><button class="rm" data-rm>Retirer</button></div>
    </div>`;
  };
  const renderDrawer = () => {
    const n = BDI.cart.count(), tot = BDI.cart.total();
    $('#cartCount').textContent = n;
    $('#dCount').textContent = n ? `(${n})` : '';
    const t = $('#cartTotal'); t.dataset.price = tot; t.textContent = BDI.fmt(tot);
    const left = BDI.FREE_SHIP - tot;
    $('#shipBar').style.width = Math.min(100, tot / BDI.FREE_SHIP * 100) + '%';
    $('#shipNote').innerHTML = !n ? 'Livraison offerte dès <b data-price="150000"></b>' : left > 0
      ? `Plus que <b data-price="${left}"></b> pour la livraison offerte` : '✓ Félicitations, la livraison est offerte';
    BDI.refreshPrices($('#shipNote'));
    $('#cartItems').innerHTML = n ? BDI.cart.items.map(l => BDI.lineHTML(l)).join('')
      : `<div class="d-empty"><p>Votre panier est vide.</p><a href="boutique.html" class="btn-mini">Découvrir les perruques</a></div>`;
    $('.d-foot').style.display = n ? '' : 'none';
  };
  // gestion quantité / retrait (tiroir et page panier)
  document.addEventListener('click', e => {
    const row = e.target.closest('[data-key]'); if (!row) return;
    const k = row.dataset.key, it = BDI.cart.items.find(i => BDI.cart.key(i) === k); if (!it) return;
    if (e.target.closest('[data-dq]')) BDI.cart.setQty(k, it.q + +e.target.closest('[data-dq]').dataset.dq);
    if (e.target.closest('[data-rm]')) { row.classList.add('removing'); setTimeout(() => BDI.cart.remove(k), 280); }
  });
  document.addEventListener('cart:change', renderDrawer);
  renderDrawer();

  /* ---------------- Recherche ---------------- */
  const openSearch = () => { document.body.classList.add('search-open'); $('#search').setAttribute('aria-hidden', 'false'); setTimeout(() => $('#searchInput').focus(), 250); runSearch(); };
  function closeSearch() { document.body.classList.remove('search-open'); $('#search').setAttribute('aria-hidden', 'true'); }
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function runSearch() {
    const q = norm($('#searchInput').value.trim());
    const res = BDI.PRODUCTS.filter(p => !q || norm([p.name, BDI.TEXTURES[p.texture], ...p.colors.map(c => BDI.COLORS[c.key].label)].join(' ')).includes(q));
    $('#searchRes').innerHTML = res.length ? res.map(p => `<a href="produit.html?id=${p.id}" class="sr-item">
        <img src="${BDI.img(p.colors[0].imgs[0])}" alt=""><span><b>${p.name}</b><small>${BDI.TEXTURES[p.texture]} · <em data-price="${p.price}">${BDI.fmt(p.price)}</em></small></span></a>`).join('')
      : '<p class="sr-empty">Aucune perruque ne correspond à votre recherche.</p>';
  }
  $('#searchBtn').addEventListener('click', openSearch);
  $('#closeSearch').addEventListener('click', closeSearch);
  $('#searchInput').addEventListener('input', runSearch);
  $('#search').addEventListener('click', e => { if (e.target.id === 'search') closeSearch(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeCart(); closeSearch(); closeNav(); } });

  /* ---------------- Carte produit (pastilles de couleur cliquables) ---------------- */
  BDI.card = (p, colorKey) => {
    const c = BDI.colorOf(p, colorKey), col = BDI.COLORS[c.key], price = BDI.priceOf(p, { color: c.key });
    return `<article class="card reveal" data-id="${p.id}" data-color="${c.key}">
      <a class="ph" href="produit.html?id=${p.id}&color=${c.key}">
        <img class="i1" src="${BDI.img(c.imgs[0])}" alt="${p.name} — ${col.label}" loading="lazy">
        <img class="i2" src="${BDI.img(c.imgs[1] || c.imgs[0])}" alt="" loading="lazy">
        ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
        <span class="quick">Voir le produit</span>
      </a>
      <div class="swatch" style="background:${col.hex}"></div>
      <h4><a href="produit.html?id=${p.id}&color=${c.key}">${p.name}</a></h4>
      <div class="dots" role="radiogroup" aria-label="Couleur">
        ${p.colors.map(x => `<button class="dot ${x.key === c.key ? 'on' : ''}" data-color="${x.key}" style="--sw:${BDI.COLORS[x.key].hex}" role="radio" aria-checked="${x.key === c.key}" title="${BDI.COLORS[x.key].label}"></button>`).join('')}
        <span class="dot-label">${col.label}</span>
      </div>
      <p class="spec">${p.length}" · ${BDI.TEXTURES[p.texture]}</p>
      <p class="price" data-price="${price}">${BDI.fmt(price)}</p>
      <button class="add">Ajouter au panier</button>
    </article>`;
  };
  document.addEventListener('click', e => {
    const dot = e.target.closest('.card .dot');
    if (dot) {
      const card = dot.closest('.card'), p = BDI.get(card.dataset.id), c = BDI.colorOf(p, dot.dataset.color);
      if (card.dataset.color === c.key) return;
      card.dataset.color = c.key;
      card.querySelectorAll('.dot').forEach(d => { const on = d === dot; d.classList.toggle('on', on); d.setAttribute('aria-checked', on); });
      const i1 = card.querySelector('.i1'), i2 = card.querySelector('.i2');
      const ph = card.querySelector('.ph');
      ph.classList.add('swap');
      const pre = new Image(); pre.src = BDI.img(c.imgs[0]);
      const done = () => {
        i1.src = BDI.img(c.imgs[0]); i2.src = BDI.img(c.imgs[1] || c.imgs[0]);
        i1.alt = `${p.name} — ${BDI.COLORS[c.key].label}`;
        requestAnimationFrame(() => ph.classList.remove('swap'));
      };
      pre.complete ? setTimeout(done, 180) : (pre.onload = pre.onerror = () => setTimeout(done, 60));
      card.querySelector('.swatch').style.background = BDI.COLORS[c.key].hex;
      card.querySelector('.dot-label').textContent = BDI.COLORS[c.key].label;
      const pr = card.querySelector('.price'); pr.dataset.price = BDI.priceOf(p, { color: c.key }); pr.textContent = BDI.fmt(+pr.dataset.price);
      pr.classList.remove('flash'); void pr.offsetWidth; pr.classList.add('flash');
      card.querySelectorAll('a[href*="produit.html"]').forEach(a => a.href = `produit.html?id=${p.id}&color=${c.key}`);
      return;
    }
    const add = e.target.closest('.card .add');
    if (add) {
      const card = add.closest('.card'), p = BDI.get(card.dataset.id);
      BDI.cart.add({ id: p.id, color: card.dataset.color });
      BDI.flyToCart(card.querySelector('.i1'));
      add.classList.add('done'); add.textContent = 'Ajoutée ✓';
      setTimeout(() => { add.classList.remove('done'); add.textContent = 'Ajouter au panier'; }, 1600);
      BDI.toast(`${p.name} — ${BDI.COLORS[card.dataset.color].label} ajoutée au panier`);
    }
  });

  /* ---------------- Animation « vers le panier » ---------------- */
  BDI.flyToCart = img => {
    const btn = $('#cartBtn'); if (!img || !btn.animate) return bump();
    const a = img.getBoundingClientRect(), b = btn.getBoundingClientRect();
    const f = img.cloneNode(); f.className = 'fly'; f.removeAttribute('loading');
    Object.assign(f.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    document.body.appendChild(f);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    f.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1, borderRadius: '0%' },
      { transform: `translate(${dx * .6}px,${dy * .6 - 60}px) scale(.35)`, opacity: .9, borderRadius: '30%' },
      { transform: `translate(${dx}px,${dy}px) scale(.05)`, opacity: .2, borderRadius: '50%' },
    ], { duration: 800, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => { f.remove(); bump(); };
    function bump() { const n = $('#cartCount'); n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); }
  };

  /* ---------------- Apparition au défilement ---------------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' }) : null;
  BDI.reveal = (root = document) => {
    $$('.reveal:not(.in), .tex:not(.in)', root).forEach(el => {
      const i = [...el.parentElement.children].indexOf(el);
      el.style.transitionDelay = (i % 4) * 100 + 'ms';
      const img = el.classList.contains('tex') && el.querySelector('img');
      if (img) img.style.transitionDelay = (i % 4) * 150 + 'ms';
      io ? io.observe(el) : el.classList.add('in');
    });
  };

  /* ---------------- En-tête au défilement ---------------- */
  let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY, h = $('#header');
    h.classList.toggle('scrolled', y > 40);
    h.classList.toggle('hide', y > 500 && y > lastY && !document.body.classList.contains('nav-open'));
    lastY = y;
  }, { passive: true });

  /* ---------------- Transitions entre les pages ---------------- */
  const curtain = $('#curtain');
  const first = !sessionStorage.getItem('bdi-visited');
  try { sessionStorage.setItem('bdi-visited', '1'); } catch (e) {}
  document.documentElement.classList.add(first ? 'intro' : 'enter');
  const lift = () => document.documentElement.classList.add('ready');
  // on n'attend pas toutes les images : la page se dévoile dès que le DOM est prêt
  setTimeout(lift, first ? 1100 : 80);

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) {
      if (url.hash) { // ancre sur la même page
        const t = document.getElementById(url.hash.slice(1));
        if (t) { e.preventDefault(); closeNav(); t.scrollIntoView({ behavior: 'smooth' }); history.replaceState(null, '', url.hash); }
      }
      return;
    }
    e.preventDefault();
    document.documentElement.classList.add('leaving');
    setTimeout(() => { location.href = url.href; }, 480);
  });
  addEventListener('pageshow', e => { if (e.persisted) { document.documentElement.classList.remove('leaving'); lift(); } });

  BDI.setCurrency(BDI.cur);
  document.addEventListener('DOMContentLoaded', () => BDI.reveal());
  if (document.readyState !== 'loading') BDI.reveal();
})();
