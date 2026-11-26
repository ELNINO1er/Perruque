// Accueil
(() => {
  const { $, $$ } = BDI;

  /* Titre du hero : lettres qui montent une à une */
  $$('.split > *').forEach((w, wi) => {
    w.innerHTML = [...w.textContent].map((ch, i) => `<i style="--d:${wi * 260 + i * 45}ms">${ch}</i>`).join('');
  });

  /* Diaporama du hero avec points de navigation */
  const slides = $$('#slides .slide'), dots = $('#heroDots');
  dots.innerHTML = slides.map((_, i) => `<button aria-label="Image ${i + 1}" class="${i ? '' : 'on'}"><i></i></button>`).join('');
  let cur = 0, timer;
  const go = i => {
    slides[cur].classList.remove('on'); dots.children[cur].classList.remove('on');
    cur = (i + slides.length) % slides.length;
    slides[cur].classList.add('on'); dots.children[cur].classList.add('on');
  };
  const play = () => { clearInterval(timer); timer = setInterval(() => go(cur + 1), 5000); };
  [...dots.children].forEach((d, i) => d.addEventListener('click', () => { go(i); play(); }));
  document.addEventListener('visibilitychange', () => document.hidden ? clearInterval(timer) : play());
  play();

  /* Parallaxe légère */
  const hero = $('.hero'), par = $('.parallax img');
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      if (y < innerHeight) { $('#slides').style.transform = `translateY(${y * .25}px)`; $('.hero-text').style.transform = `translateY(${-y * .12}px)`; $('.hero-text').style.opacity = 1 - y / (innerHeight * .9); }
      if (par) { const r = par.parentElement.getBoundingClientRect(); par.style.transform = `translateY(${(r.top + r.height / 2 - innerHeight / 2) * -.08}px) scale(1.12)`; }
      ticking = false;
    });
  }, { passive: true });

  /* Bande défilante en boucle continue */
  const tk = $('#ticker'); tk.innerHTML = tk.innerHTML.repeat(4);

  /* Meilleures ventes (4 produits, comme la maquette) */
  $('#products').innerHTML = BDI.PRODUCTS.filter(p => p.best).sort((a, b) => a.best - b.best).map(p => BDI.card(p)).join('');
  BDI.reveal($('#products'));

  /* Vidéo : lecture seulement quand elle est visible */
  const v = $('#filmVideo'), btn = $('#filmBtn');
  let userPaused = false;
  const sync = () => { btn.classList.toggle('paused', v.paused); btn.querySelector('.txt').textContent = v.paused ? 'Lecture' : 'Pause'; };
  v.addEventListener('play', sync); v.addEventListener('pause', sync);
  btn.addEventListener('click', () => { if (v.paused) { userPaused = false; v.play().catch(() => {}); } else { userPaused = true; v.pause(); } });
  if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => {
    if (en.isIntersecting && !userPaused) v.play().catch(() => {}); else if (!en.isIntersecting) v.pause();
  }, { threshold: .3 }).observe(v);
  sync();

  /* Newsletter */
  $('#nlForm').addEventListener('submit', e => {
    e.preventDefault();
    const val = $('#nlEmail').value.trim(), msg = $('#nlMsg');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) { msg.className = 'nl-msg err'; msg.textContent = 'Merci de saisir une adresse e-mail valide.'; $('#nlEmail').focus(); return; }
    const list = BDI.store.get('bdi-news', []); if (!list.includes(val)) list.push(val); BDI.store.set('bdi-news', list);
    msg.className = 'nl-msg ok'; msg.textContent = "Merci ! Bienvenue dans la famille Belle d'Ivoire.";
    e.target.reset();
  });
})();
