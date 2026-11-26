// Fiche produit
(() => {
  const { $, $$ } = BDI;
  const qs = new URLSearchParams(location.search);
  const p = BDI.get(qs.get('id'));

  if (!p) {
    $('#pdp').innerHTML = `<section class="notfound"><h1>Perruque introuvable</h1><p>Ce modèle n'existe pas ou n'est plus disponible.</p><a href="boutique.html" class="btn-dark inline">Voir toutes les perruques</a></section>`;
    $('#stickyBuy').remove();
    return;
  }

  const sel = {
    color: BDI.colorOf(p, qs.get('color')).key,
    length: p.length,
    density: '180',
    q: 1,
  };
  let media = [], idx = 0;

  document.title = `${p.name} — Belle d'Ivoire Hair`;
  $('#crumb').textContent = p.name;
  $('#pName').textContent = p.name;
  $('#pTex').textContent = `${BDI.TEXTURES[p.texture]} · Lace HD 13x4 · Cheveux 100 % humains`;
  if (p.badge) { $('#pBadge').hidden = false; $('#pBadge').textContent = p.badge; }
  $('#pDesc').textContent = p.desc;

  /* ---------- Options ---------- */
  $('#pColors').innerHTML = p.colors.map(c => `<button class="sw" data-v="${c.key}" style="--sw:${BDI.COLORS[c.key].hex}" title="${BDI.COLORS[c.key].label}" aria-label="${BDI.COLORS[c.key].label}"><img src="${BDI.img(c.imgs[0])}" alt=""></button>`).join('');
  $('#pLengths').innerHTML = BDI.lengthsFor(p).map(l => `<button data-v="${l}">${l}"</button>`).join('');
  $('#pDensity').innerHTML = BDI.DENSITIES.map(d => `<button data-v="${d.key}">${d.label}</button>`).join('');

  $('#pColors').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.v !== sel.color) { sel.color = b.dataset.v; update(true); } });
  $('#pLengths').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { sel.length = +b.dataset.v; update(); } });
  $('#pDensity').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { sel.density = b.dataset.v; update(); } });
  $('#qMinus').addEventListener('click', () => { sel.q = Math.max(1, sel.q - 1); update(); });
  $('#qPlus').addEventListener('click', () => { sel.q = Math.min(10, sel.q + 1); update(); });

  function update(colorChanged) {
    const c = BDI.colorOf(p, sel.color), unit = BDI.priceOf(p, sel), d = BDI.DENSITIES.find(x => x.key === sel.density);
    $$('#pColors button').forEach(b => b.classList.toggle('on', b.dataset.v === sel.color));
    $$('#pLengths button').forEach(b => b.classList.toggle('on', +b.dataset.v === sel.length));
    $$('#pDensity button').forEach(b => b.classList.toggle('on', b.dataset.v === sel.density));
    $('#cLabel').textContent = BDI.COLORS[sel.color].label;
    $('#qVal').textContent = sel.q;
    const pe = $('#pPrice'); pe.dataset.price = unit * sel.q; pe.textContent = BDI.fmt(unit * sel.q);
    pe.classList.remove('flash'); void pe.offsetWidth; pe.classList.add('flash');
    const sp = $('#pSplit'); sp.innerHTML = `ou 3 x <b data-price="${Math.ceil(unit * sel.q / 3)}">${BDI.fmt(Math.ceil(unit * sel.q / 3))}</b> sans frais`;
    $('#pSpecs').innerHTML = [
      ['Texture', BDI.TEXTURES[p.texture]], ['Couleur', BDI.COLORS[sel.color].label], ['Longueur', sel.length + ' pouces'],
      ['Densité', d.label], ['Lace', 'HD transparente 13x4, pré-épilée'], ['Bonnet', 'Taille M ajustable (54–58 cm), respirant'],
      ['Cheveux', '100 % humains, vierges, cuticules alignées'], ['Durée de vie', '12 à 24 mois avec un bon entretien'],
    ].map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join('');
    // barre collante
    $('#sImg').src = BDI.img(c.imgs[0]); $('#sName').textContent = p.name;
    $('#sOpts').textContent = `${BDI.COLORS[sel.color].label} · ${sel.length}" · ${d.label}`;
    const s = $('#sPrice'); s.dataset.price = unit * sel.q; s.textContent = BDI.fmt(unit * sel.q);
    // WhatsApp
    const msg = `Bonjour Belle d'Ivoire, je souhaite commander :\n${sel.q} x ${p.name}\nCouleur : ${BDI.COLORS[sel.color].label}\nLongueur : ${sel.length}"\nDensité : ${d.label}\nPrix : ${BDI.fmt(unit * sel.q)}`;
    $('#waBtn').href = 'https://wa.me/2250700000000?text=' + encodeURIComponent(msg);
    history.replaceState(null, '', `produit.html?id=${p.id}&color=${sel.color}`);
    if (colorChanged !== undefined) buildGallery(!!colorChanged);
  }

  /* ---------- Galerie ---------- */
  function buildGallery(animate) {
    const c = BDI.colorOf(p, sel.color);
    media = [...c.imgs.map(n => ({ type: 'img', src: BDI.img(n) })), { type: 'video', src: `assets/video/${p.video}.mp4`, poster: `assets/video/${p.video}.jpg` }];
    idx = 0;
    const paint = () => {
      $('#track').innerHTML = media.map((m, i) => m.type === 'img'
        ? `<div class="g-item${i ? '' : ' on'}" data-i="${i}"><img src="${m.src}" alt="${p.name} — ${BDI.COLORS[c.key].label}, vue ${i + 1}"></div>`
        : `<div class="g-item video" data-i="${i}"><video src="${m.src}" poster="${m.poster}" muted loop playsinline preload="none"></video><span class="play-badge">▶</span></div>`).join('');
      $('#thumbs').innerHTML = media.map((m, i) => `<button class="${i ? '' : 'on'}" data-i="${i}" aria-label="Vue ${i + 1}">${m.type === 'img' ? `<img src="${m.src}" alt="">` : `<img src="${m.poster}" alt=""><span class="play-badge sm">▶</span>`}</button>`).join('');
      $('#stage').classList.remove('swap');
      show(0);
    };
    if (animate) { $('#stage').classList.add('swap'); setTimeout(paint, 250); } else paint();
  }
  function show(i) {
    idx = (i + media.length) % media.length;
    $$('#track .g-item').forEach((g, k) => {
      g.classList.toggle('on', k === idx);
      const v = g.querySelector('video'); if (v) { if (k === idx) v.play().catch(() => {}); else v.pause(); }
    });
    $$('#thumbs button').forEach((b, k) => b.classList.toggle('on', k === idx));
    $('#gCount').textContent = `${idx + 1} / ${media.length}`;
  }
  $('#thumbs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
  $('#gPrev').addEventListener('click', () => show(idx - 1));
  $('#gNext').addEventListener('click', () => show(idx + 1));

  // zoom au survol
  const stage = $('#stage');
  stage.addEventListener('mousemove', e => {
    const img = $('#track .g-item.on img'); if (!img || matchMedia('(hover: none)').matches) return;
    const r = stage.getBoundingClientRect();
    img.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`;
    img.classList.add('zoom');
  });
  stage.addEventListener('mouseleave', () => { const img = $('#track .g-item.on img'); if (img) img.classList.remove('zoom'); });

  // swipe mobile
  let sx = null;
  stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
  });

  // visionneuse plein écran
  const lb = $('#lightbox');
  const lbPaint = () => {
    const m = media[idx];
    $('#lbMedia').innerHTML = m.type === 'img' ? `<img src="${m.src}" alt="">` : `<video src="${m.src}" poster="${m.poster}" controls autoplay muted loop playsinline></video>`;
  };
  $('#track').addEventListener('click', e => {
    if (e.target.closest('.g-nav')) return;
    lbPaint(); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); document.body.classList.add('locked');
  });
  const lbClose = () => { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); document.body.classList.remove('locked'); $('#lbMedia').innerHTML = ''; };
  $('#lbClose').addEventListener('click', lbClose);
  lb.addEventListener('click', e => { if (e.target === lb) lbClose(); });
  $('#lbPrev').addEventListener('click', () => { show(idx - 1); lbPaint(); });
  $('#lbNext').addEventListener('click', () => { show(idx + 1); lbPaint(); });
  addEventListener('keydown', e => {
    if (lb.classList.contains('open')) {
      if (e.key === 'Escape') lbClose();
      if (e.key === 'ArrowLeft') { show(idx - 1); lbPaint(); }
      if (e.key === 'ArrowRight') { show(idx + 1); lbPaint(); }
    }
    if (e.key === 'Escape') closeGuide();
  });

  /* ---------- Guide des longueurs ---------- */
  const guide = $('#guide');
  const closeGuide = () => { guide.classList.remove('open'); guide.setAttribute('aria-hidden', 'true'); document.body.classList.remove('locked'); };
  $('#guideBtn').addEventListener('click', () => { guide.classList.add('open'); guide.setAttribute('aria-hidden', 'false'); document.body.classList.add('locked'); });
  $('#guideClose').addEventListener('click', closeGuide);
  guide.addEventListener('click', e => { if (e.target === guide) closeGuide(); });

  /* ---------- Ajout au panier ---------- */
  const add = btn => {
    BDI.cart.add({ id: p.id, color: sel.color, length: sel.length, density: sel.density, q: sel.q });
    BDI.flyToCart($('#track .g-item.on img') || $('#track img'));
    const t = btn.textContent; btn.classList.add('done'); btn.textContent = 'Ajoutée ✓';
    setTimeout(() => { btn.classList.remove('done'); btn.textContent = t; }, 1600);
    BDI.toast(`${p.name} ajoutée au panier`);
    setTimeout(BDI.openCart, 900);
  };
  $('#addMain').addEventListener('click', e => add(e.currentTarget));
  $('#sAdd').addEventListener('click', e => add(e.currentTarget));

  // barre d'achat collante quand le bouton principal sort de l'écran
  const stickyCheck = () => {
    const r = $('#addMain').getBoundingClientRect();
    const footerTop = $('.footer') ? $('.footer').getBoundingClientRect().top : Infinity;
    $('#stickyBuy').classList.toggle('show', r.bottom < 0 && footerTop > innerHeight - 40);
  };
  addEventListener('scroll', stickyCheck, { passive: true });
  addEventListener('resize', stickyCheck);

  /* ---------- Suggestions ---------- */
  const rel = BDI.PRODUCTS.filter(x => x.id !== p.id).sort((a, b) => (b.texture === p.texture) - (a.texture === p.texture)).slice(0, 4);
  $('#related').innerHTML = rel.map(x => BDI.card(x)).join('');
  BDI.reveal($('#related'));

  update(false);
})();
