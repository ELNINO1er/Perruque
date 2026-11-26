// Boutique : filtres, tri, URL partageable
(() => {
  const { $, $$ } = BDI;
  const qs = new URLSearchParams(location.search);
  const state = {
    texture: qs.get('texture') && BDI.TEXTURES[qs.get('texture')] ? qs.get('texture') : '',
    color: qs.get('color') && BDI.COLORS[qs.get('color')] ? qs.get('color') : '',
    price: '',
    sort: 'pop',
    collection: qs.get('collection') === '1',
  };

  $('#fTexture').innerHTML = Object.entries(BDI.TEXTURES).map(([k, v]) => `<button data-v="${k}">${v}</button>`).join('');
  $('#fColor').innerHTML = Object.entries(BDI.COLORS).map(([k, v]) => `<button data-v="${k}"><i style="--sw:${v.hex}"></i>${v.label}</button>`).join('');

  const bind = (id, key) => $(id).addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    state[key] = state[key] === b.dataset.v ? '' : b.dataset.v;
    state.collection = false;
    render(true);
  });
  bind('#fTexture', 'texture'); bind('#fColor', 'color'); bind('#fPrice', 'price');
  $('#sort').addEventListener('change', e => { state.sort = e.target.value; render(true); });
  const reset = () => { Object.assign(state, { texture: '', color: '', price: '', collection: false }); render(true); };
  $('#resetFilters').addEventListener('click', reset);
  $('#emptyReset').addEventListener('click', reset);

  const openF = () => document.body.classList.add('filters-open');
  const closeF = () => document.body.classList.remove('filters-open');
  $('#filterToggle').addEventListener('click', openF);
  $('#closeFilters').addEventListener('click', closeF);
  $('#overlay').addEventListener('click', closeF);

  function render(animate) {
    let list = BDI.PRODUCTS.filter(p =>
      (!state.texture || p.texture === state.texture) &&
      (!state.color || p.colors.some(c => c.key === state.color)) &&
      (!state.collection || p.price >= 165000));
    if (state.price) {
      const [a, b] = state.price.split('-').map(Number);
      list = list.filter(p => { const pr = BDI.priceOf(p, { color: state.color }); return pr >= a && pr < b; });
    }
    const pr = p => BDI.priceOf(p, { color: state.color });
    if (state.sort === 'asc') list.sort((a, b) => pr(a) - pr(b));
    else if (state.sort === 'desc') list.sort((a, b) => pr(b) - pr(a));
    else if (state.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    else list.sort((a, b) => (a.best || 99) - (b.best || 99));

    // chips actifs
    $$('#fTexture button').forEach(b => b.classList.toggle('on', b.dataset.v === state.texture));
    $$('#fColor button').forEach(b => b.classList.toggle('on', b.dataset.v === state.color));
    $$('#fPrice button').forEach(b => b.classList.toggle('on', b.dataset.v === state.price));
    const n = [state.texture, state.color, state.price].filter(Boolean).length;
    $('#fCount').textContent = n ? `(${n})` : '';

    // titres
    const title = state.collection ? 'Collection Perruques' : state.texture ? BDI.TEXTURES[state.texture]
      : state.color ? BDI.COLORS[state.color].label : 'Toutes les perruques';
    $('#shopTitle').textContent = title; $('#crumb').textContent = title;
    document.title = `${title} — Belle d'Ivoire Hair`;
    $('#shopCount').textContent = `${list.length} perruque${list.length > 1 ? 's' : ''}`;

    const grid = $('#grid');
    const paint = () => {
      grid.innerHTML = list.map(p => BDI.card(p, state.color)).join('');
      $('#empty').hidden = list.length > 0;
      BDI.reveal(grid);
      grid.classList.remove('fading');
    };
    if (animate) { grid.classList.add('fading'); setTimeout(paint, 220); } else paint();

    // URL partageable sans recharger
    const u = new URLSearchParams();
    if (state.texture) u.set('texture', state.texture);
    if (state.color) u.set('color', state.color);
    if (state.collection) u.set('collection', '1');
    history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : ''));
  }
  render(false);
})();
