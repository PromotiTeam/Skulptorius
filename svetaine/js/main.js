(function () {
  'use strict';
  var CFG = window.VIGO;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var el = function (tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  };
  var euro = function (n) { return n.toLocaleString('lt-LT') + ' €'; };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- judesys ---------- */
  var EASE = 'cubic-bezier(.22,.7,.2,1)';
  var watcher = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    var order = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var n = e.target, delay = Math.min(order++, 7) * 70;
      watcher.unobserve(n);
      n.style.transitionDelay = delay + 'ms';
      n.classList.add('in');
      /* pabaigus klases nuimame, kad netrukdytų užvedimo efektams */
      setTimeout(function () { n.classList.remove('reveal', 'in'); n.style.transitionDelay = ''; }, delay + 650);
    });
  }, { rootMargin: '0px 0px -6% 0px' }) : null;
  /* always: paslėpti ir tai, kas jau matoma (naujai įkeltas turinys) */
  function reveal(nodes, always) {
    if (!watcher) return;
    nodes.forEach(function (n) {
      if (!always && n.getBoundingClientRect().top < window.innerHeight) return;
      n.classList.add('reveal');
      watcher.observe(n);
    });
  }
  /* trumpas įslydimas pasikeitus turiniui */
  function swap(n, from) {
    if (!n.animate) return;
    if (reduced) from = '0 0';
    n.animate([{ opacity: 0, translate: from || '0 10px' }, { opacity: 1, translate: '0 0' }], { duration: 450, easing: EASE });
  }

  /* ---------- bendra ---------- */
  $$('[data-years]').forEach(function (n) { n.textContent = new Date().getFullYear() - +n.dataset.years; });
  $('#year').textContent = new Date().getFullYear();
  if (CFG.akcija && CFG.akcija.rodyti) {
    $('#promo span').textContent = CFG.akcija.tekstas;
    $('#promo').hidden = false;
  }
  var header = $('#header');
  var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Telefone apatinę juostą slepiame, kai matoma kontaktų forma */
  if ('IntersectionObserver' in window && $('#uzklausa')) {
    new IntersectionObserver(function (e) {
      $('#mobile-bar').classList.toggle('away', e[0].isIntersecting);
    }, { rootMargin: '0px 0px -30% 0px' }).observe($('#uzklausa'));
  }

  /* Sugeneruotos nuotraukos: jei img/gen/<vardas>.webp|jpg|png yra, ji pakeičia esamą */
  $$('img[data-gen]').forEach(function (img) {
    var exts = ['webp', 'jpg', 'png'];
    var tryNext = function () {
      var ext = exts.shift();
      if (!ext) return;
      var probe = new Image();
      var src = 'img/gen/' + img.dataset.gen + '.' + ext;
      probe.onload = function () { img.src = src; img.alt = ''; };
      probe.onerror = tryNext;
      probe.src = src;
    };
    if (CFG.sugeneruotos && CFG.sugeneruotos.indexOf(img.dataset.gen) > -1) tryNext();
  });

  /* ---------- meniu ir langai ---------- */
  var menu = $('#menu'), modal = $('#modal');
  $('#burger').addEventListener('click', function () { menu.showModal(); });
  $$('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) {
      if (e.target === d || e.target.closest('[data-close]') || e.target.closest('a[href]')) d.close();
    });
  });

  /* ---------- užklausos krepšelis ---------- */
  var KEY = 'vigo-atranka';
  var picked = [], service = '';
  function load() {
    try {
      var s = JSON.parse(sessionStorage.getItem(KEY)) || {};
      picked = Array.isArray(s.picked) ? s.picked : [];
      service = s.service || '';
    } catch (e) { /* naršyklė neleidžia saugoti: atranka lieka tik šiame puslapyje */ }
  }
  function save() {
    try { sessionStorage.setItem(KEY, JSON.stringify({ picked: picked, service: service })); } catch (e) {}
  }
  function setService(v) {
    service = v;
    if ($('#f-paslauga')) $('#f-paslauga').value = v;
    save();
  }
  function renderPicked() {
    save();
    var ul = $('#picked');
    if (!ul) return;
    ul.textContent = '';
    picked.forEach(function (p, i) {
      var x = el('button', { type: 'button', 'aria-label': 'Pašalinti: ' + p, text: '✕' });
      x.addEventListener('click', function () { picked.splice(i, 1); renderPicked(); syncAdded(); });
      ul.appendChild(el('li', {}, [el('span', { text: p }), x]));
    });
    $('#picked-box').hidden = !picked.length;
  }
  function pick(label, name) {
    var fresh = picked.indexOf(label) === -1;
    if (fresh) picked.push(label);
    if (name) setService(name);
    renderPicked();
    if (fresh && $('#picked') && $('#picked').lastElementChild) $('#picked').lastElementChild.classList.add('naujas');
    syncAdded();
  }
  function syncAdded() {
    $$('[data-pick]').forEach(function (b) {
      var on = picked.indexOf(b.dataset.pick) > -1;
      b.classList.toggle('added', on);
      b.textContent = on ? 'Pridėta ✓' : b.dataset.label;
    });
  }
  function goForm(name) {
    if (name) setService(name);
    $('#uzklausa').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    setTimeout(function () { $('#f-vardas').focus({ preventScroll: true }); }, reduced ? 0 : 700);
  }
  $$('[data-service]').forEach(function (a) {
    a.addEventListener('click', function () { setService(a.dataset.service); });
  });
  function restore() {
    load();
    if (service && $('#f-paslauga')) $('#f-paslauga').value = service;
    renderPicked();
    syncAdded();
  }
  restore();
  window.addEventListener('pageshow', function (e) { if (e.persisted) restore(); });
  if ($('#f-paslauga')) $('#f-paslauga').addEventListener('change', function () { setService(this.value); });

  /* ---------- pradžios darbai ---------- */
  if ($('#stage')) (function () {
  var slides = $$('#stage > img'), cur = 0;
  function show(i) {
    slides[cur].classList.remove('on');
    cur = (i + slides.length) % slides.length;
    var s = slides[cur];
    s.loading = 'eager';
    s.classList.add('on');
    $('#stage-title').textContent = s.dataset.title;
    $('#stage-text').textContent = s.dataset.text;
    swap($('#stage-title'));
    swap($('#stage-text'));
  }
  $('#stage-prev').addEventListener('click', function () { show(cur - 1); });
  $('#stage-next').addEventListener('click', function () { show(cur + 1); });
  $('#stage-ask').addEventListener('click', function () {
    var s = slides[cur];
    pick('Panašaus į „' + s.dataset.title + '“', s.dataset.kind);
  });
  })();

  /* ---------- paslaugų juosta ---------- */
  if ($('#rail')) (function () {
  var rail = $('#rail'), railBtns = $$('[data-rail]');
  function railState() {
    railBtns[0].disabled = rail.scrollLeft < 8;
    railBtns[1].disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8;
  }
  railBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      rail.scrollBy({ left: +b.dataset.rail * (rail.firstElementChild.offsetWidth + 18), behavior: reduced ? 'auto' : 'smooth' });
    });
  });
  rail.addEventListener('scroll', railState, { passive: true });
  window.addEventListener('resize', railState);
  railState();
  })();

  /* ---------- paminklų katalogas ---------- */
  var models = window.PAMINKLAI || [], shown = 0;
  var grid = $('#models'), teaser = grid ? +grid.dataset.limit || 0 : 0;
  var step = function () { return window.innerWidth <= 640 ? 6 : window.innerWidth <= 1120 ? 9 : 8; };
  var F = { tonas: $('#f-tonas'), dalys: $('#f-dalys'), kaina: $('#f-kaina'), kodas: $('#f-kodas'), sort: $('#f-sort') };
  function filtered() {
    var t = F.tonas.value, d = F.dalys.value, q = F.kodas.value.trim().toLowerCase().replace(/\s/g, '');
    var r = F.kaina.value ? F.kaina.value.split('-').map(Number) : null;
    var list = models.filter(function (m) {
      return (!t || m.tonai.indexOf(t) > -1) && (!d || m.dalys === d) &&
        (!r || (m.kaina >= r[0] && m.kaina <= r[1])) &&
        (!q || m.kodas.toLowerCase().replace(/\s/g, '').indexOf(q) > -1);
    });
    if (F.sort.value) list.sort(function (a, b) { return (F.sort.value === 'asc' ? 1 : -1) * (a.kaina - b.kaina); });
    return list;
  }
  function modelLabel(m) { return 'Paminklas, kodas ' + m.kodas + (m.kaina ? ' (' + euro(m.kaina) + ')' : ''); }
  function pickButton(label, service, text) {
    var b = el('button', { type: 'button', 'class': 'btn sm', 'data-pick': label, 'data-label': text, text: text });
    b.addEventListener('click', function () {
      if (picked.indexOf(label) > -1) { if (modal.open) modal.close(); goForm(); return; }
      pick(label, service);
      toast('Pridėta prie užklausos');
    });
    return b;
  }
  function card(m) {
    var img = el('img', { src: 'img/katalogas/' + m.id + '.webp', width: m.w, height: m.h, loading: 'lazy', alt: m.akmuo + ' paminklas, modelis ' + m.kodas });
    var photo = el('button', { type: 'button', 'class': 'model-photo', 'aria-label': 'Modelis ' + m.kodas + ': plačiau' }, [img]);
    photo.addEventListener('click', function () { openModel(m); });
    return el('li', { 'class': 'model' }, [photo, el('div', { 'class': 'model-body' }, [
      el('h3', { text: 'Modelis ' + m.kodas }),
      el('p', { text: m.akmuo }),
      el('div', { 'class': 'model-foot' }, [
        el('span', { 'class': 'price', text: m.kaina ? euro(m.kaina) : 'Teirautis' }),
        pickButton(modelLabel(m), 'Paminklas', 'Pridėti')
      ])
    ])]);
  }
  function renderModels(reset) {
    var list = filtered(), ul = $('#models');
    if (reset) { ul.textContent = ''; shown = 0; }
    var next = list.slice(shown, shown + (shown ? step() * 2 : step()));
    var added = next.map(function (m) { var li = card(m); ul.appendChild(li); return li; });
    reveal(added, true);
    shown += next.length;
    $('#count').textContent = 'Rasta modelių: ' + list.length;
    $('#empty').hidden = list.length > 0;
    $('#more').hidden = shown >= list.length;
    $('#more').textContent = 'Rodyti daugiau (liko ' + (list.length - shown) + ')';
    syncAdded();
  }
  if (grid && teaser) models.slice(0, teaser).forEach(function (m) { grid.appendChild(card(m)); });
  if (grid && !teaser) (function () {
  Object.keys(F).forEach(function (k) {
    F[k].addEventListener(k === 'kodas' ? 'input' : 'change', function () { renderModels(true); });
  });
  $('#more').addEventListener('click', function () { renderModels(false); });
  $('#reset').addEventListener('click', function () {
    Object.keys(F).forEach(function (k) { F[k].value = ''; });
    renderModels(true);
  });
  renderModels(true);
  })();

  function openDetails(img, alt, nodes) {
    var i = $('#m-img'); i.src = img; i.alt = alt;
    var body = $('#m-body'); body.textContent = '';
    nodes.forEach(function (n) { body.appendChild(n); });
    syncAdded();
    modal.showModal();
  }
  function openModel(m) {
    openDetails('img/katalogas/' + m.id + '.webp', 'Paminklas, modelis ' + m.kodas, [
      el('h2', { text: 'Modelis ' + m.kodas }),
      el('p', { text: m.akmuo }),
      el('ul', {}, m.matmenys.map(function (t) { return el('li', { text: t }); })),
      el('p', { 'class': 'price', text: m.kaina ? euro(m.kaina) : 'Kaina teiraujantis' }),
      el('p', { 'class': 'fine', style: 'text-align:left;margin:0', text: 'Orientacinė komplekto kaina, matmenys centimetrais.' }),
      pickButton(modelLabel(m), 'Paminklas', 'Pridėti prie užklausos')
    ]);
  }

  /* ---------- akmens pavyzdžiai ---------- */
  if ($('#stones')) (function () {
  var stones = window.AKMENYS || [], allStones = false;
  function renderStones(from) {
    var ul = $('#stones'); ul.textContent = '';
    stones.slice(0, allStones ? stones.length : 8).forEach(function (s) {
      var b = el('button', { type: 'button', 'class': 'stone-btn' }, [
        el('span', { 'class': 'sw' }, [el('img', { src: 'img/akmenys/' + s.id + '.webp', loading: 'lazy', alt: '' })]),
        document.createTextNode(s.pavadinimas)
      ]);
      b.addEventListener('click', function () {
        openDetails('img/akmenys/' + s.id + '.webp', 'Akmuo ' + s.pavadinimas, [
          el('h2', { text: s.pavadinimas }),
          el('p', { text: 'Storis: ' + (s.storis || 'teiraukitės') }),
          el('ul', {}, s.matmenys.filter(function (v, i, a) { return a.indexOf(v) === i; }).map(function (t) { return el('li', { text: t }); })),
          el('p', { 'class': 'fine', style: 'text-align:left;margin:0', text: 'Matmenys centimetrais. Likučiai keičiasi, todėl kainą ir turimą kiekį patvirtinsime telefonu.' }),
          pickButton('Akmuo ' + s.pavadinimas, null, 'Pridėti prie užklausos')
        ]);
      });
      ul.appendChild(el('li', {}, [b]));
    });
    if (from !== undefined) reveal($$('li', ul).slice(from), true);
    $('#stone-more').textContent = allStones ? 'Rodyti mažiau' : 'Rodyti visus akmenis (' + stones.length + ')';
  }
  $('#stone-more').addEventListener('click', function () { allStones = !allStones; renderStones(allStones ? 8 : undefined); });
  renderStones();
  })();

  /* ---------- skaičiuoklė ---------- */
  if ($('#c-ilgis')) (function () {
  var len = $('#c-ilgis'), wid = $('#c-plotis');
  var dec = function (n, d) { return n.toLocaleString('lt-LT', { minimumFractionDigits: d, maximumFractionDigits: d }); };
  function calc() {
    var a = +len.value * +wid.value;
    $('#o-ilgis').textContent = dec(+len.value, 1) + ' m';
    $('#o-plotis').textContent = dec(+wid.value, 1) + ' m';
    $('#o-plotas').textContent = dec(a, 2) + ' m²';
    $('#o-suma').textContent = euro(Math.round(a * CFG.dengimoKainaM2));
  }
  len.addEventListener('input', calc);
  wid.addEventListener('input', calc);
  calc();
  $('#calc-ask').addEventListener('click', function () {
    picked = picked.filter(function (p) { return p.indexOf('Dengiamas plotas') !== 0; });
    pick('Dengiamas plotas ' + dec(+len.value, 1) + ' × ' + dec(+wid.value, 1) + ' m', 'Kapo dengimas');
    goForm('Kapo dengimas');
  });
  })();

  /* ---------- darbai ---------- */
  if ($('#works')) (function () {
  var W = [
    ['sk-zuvis', 's', 'Vaikas ir žuvis, granitas'],
    ['d-angelas-arka', 'p', 'Paminklas su angelu'],
    ['m-koplytstulpis', 'm', 'Ąžuolinis koplytstulpis'],
    ['k-juostos', 'k', 'Kapo danga su viržiais'],
    ['d-sirdis-delnai', 'p', 'Širdis delnuose'],
    ['sk-angelas-bronza', 's', 'Bronzinis angeliukas'],
    ['k-marmurinis', 'k', 'Kapavietės kompleksas'],
    ['m-angelas-akmuo', 'm', 'Ąžuolo angelas prie akmens'],
    ['d-ovalas-sparnas', 'p', 'Ovalus paminklas su sparnu'],
    ['sk-laukas', 's', 'Akmens skulptūra pievoje'],
    ['d-baltas-kompleksas', 'p', 'Šviesaus akmens kompleksas'],
    ['k-didelis', 'k', 'Šeimos kapavietė'],
    ['d-rankos-sirdis', 'p', 'Rankos, saugančios širdį'],
    ['sk-angelas-kapas', 's', 'Angeliukas ant paminklo'],
    ['k-banga', 'k', 'Banguota danga'],
    ['m-erelis', 'm', 'Ąžuolinis paukštis'],
    ['d-angelo-reljefas', 'p', 'Angelo reljefas'],
    ['sk-lydekos', 's', 'Lydekos'],
    ['m-kryzius-detale', 'm', 'Drožto kryžiaus detalė'],
    ['k-rusvas-zemes', 'k', 'Margo granito danga'],
    ['d-plunksna', 'p', 'Balta plunksna'],
    ['sk-anksti', 's', 'Skulptūra gyvenamajame kvartale'],
    ['m-uzrasas', 'm', 'Drožtas užrašas'],
    ['d-marija', 'p', 'Marijos skulptūra'],
    ['sk-baltas-angelas', 's', 'Baltas angelas'],
    ['k-kompozicija', 'k', 'Akmenėlių kompozicija'],
    ['d-mergele', 'p', 'Paminklas su Mergelės reljefu'],
    ['m-koplytele', 'm', 'Koplytėlė'],
    ['sk-moteris', 's', 'Sėdinti figūra'],
    ['k-pilkas-srautas', 'k', 'Pilko granito danga'],
    ['d-angelas-medalionas', 'p', 'Paminklas su skulptūra'],
    ['sk-rupintojelis', 's', 'Rūpintojėlis'],
    ['m-kryziu-kalnas', 'm', 'Kryžius Kryžių kalne'],
    ['k-pilkas-virziai', 'k', 'Danga su gėlyno juosta'],
    ['d-jaras', 'p', 'Paminklas poetui J. Jarui'],
    ['sk-angeliukas', 's', 'Angeliukas, Jonavos kapinės'],
    ['m-lenta', 'm', 'Drožta atminimo lenta'],
    ['k-rudas', 'k', 'Rusvo granito danga'],
    ['d-juoda-bang', 'p', 'Juodo granito paminklas su širdimi'],
    ['sk-lapas', 's', 'Akmens lapas'],
    ['m-angelas', 'm', 'Medinio angelo detalė'],
    ['k-tamsus', 'k', 'Tamsaus granito danga'],
    ['m-moteris', 'm', 'Medinė skulptūra sodyboje'],
    ['m-kristus', 'm', 'Drožiama Kristaus figūra']
  ];
  var KIND = { p: 'Paminklas', k: 'Kapo dengimas', s: 'Skulptūra', m: 'Kryžius ar koplytstulpis' };
  var box = $('#works');
  var cat = box.dataset.cat || '', first = +box.dataset.limit || 8, limit = first, view = [], at = 0;
  var more = $('#works-more');
  function renderWorks(from) {
    var ul = $('#works'); ul.textContent = '';
    view = W.filter(function (w) { return !cat || w[1] === cat; });
    view.slice(0, limit).forEach(function (w, i) {
      var b = el('button', { type: 'button' }, [
        el('img', { src: 'img/foto/' + w[0] + '-s.webp', loading: 'lazy', alt: w[2] }),
        el('span', { text: w[2] })
      ]);
      b.addEventListener('click', function () { openWork(i); });
      ul.appendChild(el('li', { 'class': 'work' }, [b]));
    });
    if (more) more.hidden = limit >= view.length;
    if (from !== undefined) reveal($$('.work', ul).slice(from), true);
    else reveal($$('.work', ul));
  }
  var viewer = $('#viewer'), stage = $('#v-stage'), photo = $('#v-img'), strip = $('#v-thumbs');
  var src = function (w, small) { return 'img/foto/' + w[0] + (small ? '-s' : '') + '.webp'; };
  var dir = 0;
  function showWork(i) {
    at = (i + view.length) % view.length;
    var w = view[at];
    dir = Math.sign(i - at);
    photo.classList.add('loading');
    photo.src = src(w);
    photo.alt = w[2];
    if (photo.complete) photo.classList.remove('loading');
    $('#v-title').textContent = w[2];
    $('#v-count').textContent = (at + 1) + ' iš ' + view.length;
    $$('button', strip).forEach(function (t, n) { t.setAttribute('aria-current', n === at); });
    var t = strip.children[at];
    strip.scrollTo({ left: t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
    /* iš anksto įkeliame gretimas nuotraukas */
    [1, -1].forEach(function (d) { new Image().src = src(view[(at + d + view.length) % view.length]); });
  }
  function openWork(i) {
    strip.textContent = '';
    view.forEach(function (w, n) {
      var t = el('button', { type: 'button', 'aria-label': w[2] }, [el('img', { src: src(w, true), alt: '', loading: 'lazy' })]);
      t.addEventListener('click', function () { showWork(n); });
      strip.appendChild(t);
    });
    viewer.showModal();
    showWork(i);
  }
  photo.addEventListener('load', function () {
    photo.classList.remove('loading');
    swap(photo, dir ? dir * 32 + 'px 0' : '0 14px');
  });
  $('#v-prev').addEventListener('click', function () { showWork(at - 1); });
  $('#v-next').addEventListener('click', function () { showWork(at + 1); });
  viewer.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') showWork(at - 1);
    if (e.key === 'ArrowRight') showWork(at + 1);
  });
  /* braukimas telefone; bakstelėjimas tamsiame fone uždaro */
  var startX = null, swiped = false;
  stage.addEventListener('pointerdown', function (e) { startX = e.clientX; swiped = false; });
  stage.addEventListener('pointerup', function (e) {
    if (startX === null || e.target.closest('button')) return;
    var dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) { swiped = true; showWork(at + (dx < 0 ? 1 : -1)); }
  });
  stage.addEventListener('click', function (e) { if (e.target === stage && !swiped) viewer.close(); });
  $('#v-ask').addEventListener('click', function () {
    var w = view[at];
    pick('Panašaus į „' + w[2] + '“', KIND[w[1]]);
    viewer.close();
    goForm(KIND[w[1]]);
  });
  $$('#chips button').forEach(function (b) {
    b.addEventListener('click', function () {
      cat = b.dataset.cat; limit = first;
      $$('#chips button').forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      renderWorks(0);
    });
  });
  if (more) more.addEventListener('click', function () { var n = limit; limit += 12; renderWorks(n); });
  renderWorks();
  })();

  /* ---------- atsiradimas slenkant ---------- */
  reveal($$('main .about > *, main .head-row, main .rail, main .panel .center, main .cover > *, main .works-head, main .process-intro, main .step, main .review, main .review-links, main .sculptor > *, main .faq > h1, main .faq > h2, main .faq details, main .contact > *, main .price-card, main .split > *'));

  /* ---------- pranešimėlis ---------- */
  var toastEl;
  function toast(msg) {
    if (toastEl) toastEl.remove();
    var a = el('button', { type: 'button', 'class': 'link', style: 'color:#f6b42a;margin-left:14px', text: 'Pildyti užklausą' });
    a.addEventListener('click', function () { if (modal.open) modal.close(); toastEl.remove(); goForm(); });
    toastEl = el('div', { role: 'status', style: 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(82px + env(safe-area-inset-bottom));z-index:80;background:#1c1c1a;color:#fff;border-radius:999px;padding:11px 20px;font-size:14px;white-space:nowrap' }, [el('span', { text: msg }), a]);
    (modal.open ? modal : document.body).appendChild(toastEl);
    var mine = toastEl;
    swap(mine, '0 16px');
    setTimeout(function () {
      if (!mine.animate) { mine.remove(); return; }
      mine.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' }).onfinish = function () { mine.remove(); };
    }, 4500);
  }

  /* ---------- darbo laikas ---------- */
  if ($('#open-state')) (function () {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Vilnius', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
    var now = +p.hour + p.minute / 60, h = CFG.darboLaikas[day];
    var open = h && now >= h[0] && now < h[1];
    var n = $('#open-state');
    n.textContent = open ? 'Dabar dirbame, iki ' + h[1] + ':00' : 'Dabar nedirbame, palikite užklausą';
    n.classList.toggle('on', !!open);
  })();

  /* ---------- formos ---------- */
  var phoneOk = function (v) { return /^[+\d][\d\s()-]{6,18}$/.test(v.trim()) && v.replace(/\D/g, '').length >= 8; };
  var opened = Date.now();

  function mark(input, msg) {
    var host = input.closest('.check, .pill') || input;
    var next = host.nextElementSibling;
    if (next && next.classList.contains('err')) next.remove();
    input.removeAttribute('aria-invalid');
    if (msg) {
      input.setAttribute('aria-invalid', 'true');
      host.insertAdjacentElement('afterend', el('p', { 'class': 'err', text: msg }));
    }
  }
  function say(box, ok, msg, extra) {
    box.hidden = false;
    box.className = box.className.replace(/\s(ok|bad)\b/g, '') + (ok ? ' ok' : ' bad');
    box.textContent = msg;
    if (extra) { box.appendChild(document.createTextNode(' ')); box.appendChild(extra); }
  }
  function send(form, data, box, done) {
    var btn = $('[type=submit]', form), label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Siunčiama…';
    data.append('trukme', Math.round((Date.now() - opened) / 1000));
    fetch(CFG.formosAdresas, { method: 'POST', body: data, headers: { 'Accept': 'application/json' } })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error(j.klaida || ''); }); })
      .then(function () { done(); })
      .catch(function (e) {
        var body = [];
        data.forEach(function (v, k) { if (typeof v === 'string' && v && ['website', 'trukme', 'sutikimas'].indexOf(k) === -1) body.push(k + ': ' + v); });
        var mail = el('a', { href: 'mailto:' + CFG.elPastas + '?subject=' + encodeURIComponent('Užklausa iš sculpture.lt') + '&body=' + encodeURIComponent(body.join('\n')), text: 'Siųsti el. paštu' });
        say(box, false, (e.message && !/JSON|fetch|token/i.test(e.message) ? e.message : 'Užklausos išsiųsti nepavyko.') + ' Paskambinkite ' + $('.tel').textContent.trim() + ' arba:', mail);
      })
      .then(function () { btn.disabled = false; btn.textContent = label; });
  }

  var quick = $('#quick');
  if (quick) quick.addEventListener('submit', function (e) {
    e.preventDefault();
    var tel = $('#q-tel'), box = $('.status', quick);
    box.hidden = true;
    if (!phoneOk(tel.value)) { mark(tel, 'Įrašykite telefono numerį, pvz., +370 612 34567.'); tel.focus(); return; }
    mark(tel);
    var d = new FormData(quick);
    d.append('tipas', 'perskambinti');
    send(quick, d, box, function () {
      tel.value = '';
      say(box, true, 'Numerį gavome. Perskambinsime darbo valandomis.');
    });
  });

  var form = $('#form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var box = $('.status', form), name = $('#f-vardas'), tel = $('#f-telefonas'), mail = $('#f-email'), ok = $('#f-sutikimas'), files = $('#f-foto');
    box.hidden = true;
    var size = Array.prototype.reduce.call(files.files, function (s, f) { return s + f.size; }, 0);
    var checks = [
      [name, name.value.trim() ? '' : 'Įrašykite vardą.'],
      [tel, phoneOk(tel.value) ? '' : 'Įrašykite telefono numerį, pvz., +370 612 34567.'],
      [mail, !mail.value || mail.checkValidity() ? '' : 'Patikrinkite el. pašto adresą.'],
      [files, files.files.length > 3 ? 'Pasirinkite ne daugiau kaip 3 failus.' : size > 10 * 1048576 ? 'Failai per dideli: kartu gali būti iki 10 MB.' : ''],
      [ok, ok.checked ? '' : 'Pažymėkite sutikimą, kad galėtume atsakyti.']
    ];
    var first = null;
    checks.forEach(function (c) { mark(c[0], c[1]); if (c[1] && !first) first = c[0]; });
    if (first) { first.focus(); return; }
    var d = new FormData(form);
    d.append('tipas', 'uzklausa');
    d.append('pasirinkta', picked.join('; '));
    send(form, d, box, function () {
      form.reset(); picked = []; service = ''; renderPicked(); syncAdded();
      say(box, true, 'Užklausą gavome. Susisieksime su jumis darbo valandomis.');
    });
  });
})();
