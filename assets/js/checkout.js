// Panier & commande
(() => {
  const { $, $$ } = BDI;
  const form = $('#coForm');
  let promo = BDI.store.get('bdi-promo', '');
  const PROMOS = { AKWABA10: .10, BIENVENUE: .05 };

  // communes
  $('#zone').innerHTML += BDI.ZONES.map(z => `<optgroup label="${z.group} — ${z.delay}">${z.items.map(i => `<option value="${i}">${i}</option>`).join('')}</optgroup>`).join('');
  const saved = BDI.store.get('bdi-client', {});
  ['nom', 'tel', 'zone', 'adresse'].forEach(k => { if (saved[k]) form.elements[k].value = saved[k]; });

  const zoneOf = v => BDI.ZONES.find(z => z.items.includes(v));
  const calc = () => {
    const sub = BDI.cart.total(), z = zoneOf(form.elements.zone.value);
    const disc = PROMOS[promo] ? Math.round(sub * PROMOS[promo]) : 0;
    const ship = !z ? null : sub >= BDI.FREE_SHIP ? 0 : z.fee;
    return { sub, disc, ship, z, tot: sub - disc + (ship || 0) };
  };

  function render() {
    const n = BDI.cart.count();
    $('#checkout').hidden = !n; $('#emptyCart').hidden = !!n;
    if (!n) return;
    $('#coItems').innerHTML = BDI.cart.items.map(l => BDI.lineHTML(l, 'co-item')).join('');
    const c = calc();
    const set = (id, v) => { const e = $(id); e.dataset.price = v; e.textContent = BDI.fmt(v); };
    set('#sSub', c.sub); set('#sTot', c.tot);
    if (c.ship === null) { $('#sShip').removeAttribute('data-price'); $('#sShip').textContent = 'Choisir une commune'; }
    else if (c.ship === 0) { $('#sShip').removeAttribute('data-price'); $('#sShip').textContent = 'Offerte'; }
    else set('#sShip', c.ship);
    $('#discRow').hidden = !c.disc; if (c.disc) set('#sDisc', -c.disc);
    $('#promo').value = promo;
  }
  document.addEventListener('cart:change', render);
  document.addEventListener('currency:change', render);
  form.elements.zone.addEventListener('change', () => { $('#st2').classList.add('on'); render(); });
  form.addEventListener('input', () => { $('#formErr').textContent = ''; $$('.invalid', form).forEach(x => x.classList.remove('invalid')); });

  $('#promoBtn').addEventListener('click', () => {
    const v = $('#promo').value.trim().toUpperCase();
    if (!v) { promo = ''; $('#promoMsg').textContent = ''; }
    else if (PROMOS[v]) { promo = v; $('#promoMsg').className = 'promo-msg ok'; $('#promoMsg').textContent = `Code ${v} appliqué : -${PROMOS[v] * 100} %`; }
    else { $('#promoMsg').className = 'promo-msg err'; $('#promoMsg').textContent = 'Ce code n\'est pas valide.'; }
    BDI.store.set('bdi-promo', promo); render();
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!BDI.cart.count()) return;
    const f = form.elements, errs = [];
    const tel = f.tel.value.replace(/[\s.\-]/g, '').replace(/^(\+?225)/, '');
    if (f.nom.value.trim().length < 2) errs.push(f.nom);
    if (!/^0\d{9}$/.test(tel)) errs.push(f.tel);
    if (!f.zone.value) errs.push(f.zone);
    if (f.adresse.value.trim().length < 3) errs.push(f.adresse);
    if (errs.length) {
      errs.forEach(x => x.classList.add('invalid'));
      $('#formErr').textContent = errs.includes(f.tel) && errs.length === 1
        ? 'Le numéro doit contenir 10 chiffres et commencer par 0 (ex. 07 00 00 00 00).'
        : 'Merci de compléter les champs en rouge.';
      errs[0].focus(); errs[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    BDI.store.set('bdi-client', { nom: f.nom.value.trim(), tel: f.tel.value.trim(), zone: f.zone.value, adresse: f.adresse.value.trim() });
    const c = calc(), pay = f.pay.value, num = 'BDI-' + Date.now().toString(36).slice(-6).toUpperCase();
    const lines = BDI.cart.items.map(l => {
      const p = BDI.get(l.id), d = BDI.DENSITIES.find(x => x.key === l.density);
      return `• ${l.q} x ${p.name} — ${BDI.COLORS[l.color].label}, ${l.length}", ${d.label} : ${BDI.fmt(BDI.cart.unit(l) * l.q)}`;
    });
    const msg = [`Bonjour Belle d'Ivoire, voici ma commande ${num} :`, ...lines,
      `Sous-total : ${BDI.fmt(c.sub)}`, c.disc ? `Réduction (${promo}) : -${BDI.fmt(c.disc)}` : '',
      `Livraison (${f.zone.value}) : ${c.ship ? BDI.fmt(c.ship) : 'offerte'}`, `TOTAL : ${BDI.fmt(c.tot)}`,
      `Paiement : ${pay}`, `Nom : ${f.nom.value.trim()}`, `Téléphone : ${f.tel.value.trim()}`, `Adresse : ${f.adresse.value.trim()}, ${f.zone.value}`,
      f.note.value.trim() ? `Note : ${f.note.value.trim()}` : ''].filter(Boolean).join('\n');

    const orders = BDI.store.get('bdi-orders', []); orders.push({ num, date: new Date().toISOString(), total: c.tot, pay }); BDI.store.set('bdi-orders', orders);
    $('#cName').textContent = f.nom.value.trim().split(' ')[0];
    $('#cNum').textContent = num; $('#cPay').textContent = pay === 'Espèces à la livraison' ? '' : `${pay}`;
    $('#cWa').href = 'https://wa.me/2250700000000?text=' + encodeURIComponent(msg);
    $('#st3').classList.add('on');
    const m = $('#confirm'); m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); document.body.classList.add('locked');
    promo = ''; BDI.store.set('bdi-promo', '');
    BDI.cart.clear();
  });
  $('#confirm').addEventListener('click', e => { if (e.target.id === 'confirm') { e.currentTarget.classList.remove('open'); document.body.classList.remove('locked'); } });

  if (form.elements.zone.value) $('#st2').classList.add('on');
  render();
})();
