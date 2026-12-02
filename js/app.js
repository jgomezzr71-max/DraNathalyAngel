/* =========================================================================
   Dra. Nathaly Ángel · interacciones v5 (JS vanilla, sin librerías)
   ========================================================================= */
(function () {
  'use strict';
  var S = window.SITIO || {};
  var d = document, b = d.body, html = d.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* ---------- analítica con consentimiento ---------- */
  var consent = null;
  try { consent = localStorage.getItem('na-cookies'); } catch (e) {}
  function track(evento, datos) {
    if (consent !== 'si') return;
    if (window.plausible) window.plausible(evento, { props: datos || {} });
    else if (window.gtag) window.gtag('event', evento, datos || {});
  }
  function cargarAnalitica() {
    var a = S.analitica || {};
    if (!a.id) return; // PENDIENTE: ID de analítica
    var s = d.createElement('script'); s.defer = true;
    if (a.tipo === 'plausible') { s.dataset.domain = a.id; s.src = 'https://plausible.io/js/script.js'; }
    else { s.src = 'https://www.googletagmanager.com/gtag/js?id=' + a.id; window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); }; window.gtag('js', new Date()); window.gtag('config', a.id); }
    d.head.appendChild(s);
  }
  var cookies = $('#cookies');
  if (consent === 'si') cargarAnalitica();
  if (!consent && cookies) cookies.hidden = false;
  $$('[data-cookies]').forEach(function (bt) {
    bt.addEventListener('click', function () {
      consent = bt.dataset.cookies; try { localStorage.setItem('na-cookies', consent); } catch (e) {}
      cookies.hidden = true; if (consent === 'si') cargarAnalitica();
    });
  });
  var abrirCookies = $('#abrirCookies');
  if (abrirCookies) abrirCookies.addEventListener('click', function () { cookies.hidden = false; $('[data-cookies]', cookies).focus(); });

  /* ---------- toast ---------- */
  var toastEl = $('#toast'), toastT;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('ver'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('ver'); }, 4200); }

  /* ---------- WhatsApp con contexto ---------- */
  function mensajeBase(motivo, franja) {
    var m = 'Hola, vengo de la página web y quiero agendar una valoración.';
    if (motivo) m += ' Motivo: ' + motivo + '.';
    if (franja) m += ' Me queda mejor: ' + franja + '.';
    return m;
  }
  function abrirWhatsApp(texto, origen) {
    track('click_whatsapp', { seccion: origen });
    if (S.whatsappNumero) { window.open('https://wa.me/' + S.whatsappNumero + '?text=' + encodeURIComponent(texto), '_blank', 'noopener'); return; }
    var abrir = function () { window.open(S.whatsappEnlace || 'https://wa.link/3v43na', '_blank', 'noopener'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(function () { toast('Copiamos tu mensaje. Pégalo en el chat de WhatsApp que se abrió.'); }, function () {}).finally(abrir);
    } else abrir();
  }
  $$('[data-wa]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      abrirWhatsApp(mensajeBase(a.dataset.motivo || null), a.dataset.wa);
    });
  });
  $$('[data-evento]').forEach(function (a) { a.addEventListener('click', function () { track(a.dataset.evento); }); });

  /* ---------- longitud de las líneas de luz ---------- */
  $$('.luz path.dibuja').forEach(function (p) { try { p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 10); } catch (e) {} });

  /* ---------- intro · piso 13 ---------- */
  var intro = $('#intro'), visto = false;
  try { visto = sessionStorage.getItem('na-intro') === '1'; } catch (e) {}
  function listo() { b.classList.add('listo'); var h = $('#luzHero'); if (h) h.classList.add('on');
    setTimeout(function () { var t = $('.hero h1'); if (t) t.classList.add('libre'); }, reduce ? 0 : 1150); }
  function entrar() {
    if (!intro || intro.classList.contains('fuera')) return;
    intro.classList.add('fuera'); b.classList.remove('bloq');
    setTimeout(listo, 180);
    setTimeout(function () { if (intro) { intro.remove(); intro = null; } }, 1200);
    try { sessionStorage.setItem('na-intro', '1'); } catch (e) {}
  }
  if (visto || reduce || !intro) { if (intro) intro.remove(); intro = null; requestAnimationFrame(function () { requestAnimationFrame(listo); }); }
  else {
    intro.hidden = false; b.classList.add('bloq');
    var n = $('#pisoN'), k = 1;
    requestAnimationFrame(function () { intro.classList.add('on'); });
    var t = setInterval(function () { k++; n.textContent = (k < 10 ? '0' : '') + k; if (k >= 13) { clearInterval(t); intro.classList.add('llego'); setTimeout(entrar, 650); } }, 70);
    intro.addEventListener('click', function () { clearInterval(t); entrar(); });
    addEventListener('keydown', function () { clearInterval(t); entrar(); }, { once: true });
  }

  /* ---------- navegación ---------- */
  var nav = $('#nav'), waF = $('#waFlota'), hero = $('#inicio');
  var ultimaY = scrollY, ticking = false;
  function onScroll() {
    var y = scrollY, dy = y - ultimaY;
    nav.classList.toggle('compacta', y > 80);
    var foco = nav.contains(d.activeElement);
    if (y > 400 && dy > 12 && !foco && !b.classList.contains('bloq')) nav.classList.add('oculta');
    else if (dy < -4 || y < 400) nav.classList.remove('oculta');
    ultimaY = y;
    if (waF) waF.classList.toggle('ver', y > hero.offsetHeight * .75);
    var maxY = html.scrollHeight - innerHeight; nav.style.setProperty('--prog', maxY > 0 ? (y / maxY).toFixed(4) : 0);
    proceso(); salasParallax(); muroScroll();
    ticking = false;
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  var links = $$('.nav__menu a, .subnav a'), ind = $('.nav__ind'), menuNav = $('.nav__principal'), actual = null;
  function moverInd() {
    if (!ind) return;
    var a = actual && $('.nav__menu a[href="#' + actual + '"]');
    if (!a || !a.offsetParent) { ind.style.setProperty('--io', 0); return; }
    var r = a.getBoundingClientRect(), base = menuNav.getBoundingClientRect();
    ind.style.setProperty('--ix', (r.left - base.left + 12) + 'px');
    ind.style.setProperty('--iw', ((r.width - 24) / 100).toFixed(3));
    ind.style.setProperty('--io', 1);
  }
  function activar(id) {
    actual = id;
    links.forEach(function (a) { var on = a.getAttribute('href') === '#' + id; a.classList.toggle('act', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    moverInd();
    var chip = $('.subnav a.act'); if (chip && chip.scrollIntoView && chip.parentNode.scrollWidth > chip.parentNode.clientWidth) chip.parentNode.scrollTo({ left: chip.offsetLeft - 8, behavior: 'smooth' });
  }
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) activar(e.target.id === 'inicio' ? null : e.target.id); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  addEventListener('resize', moverInd);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(moverInd);
  spy.observe(hero);
  ['dra-nathaly', 'servicios', 'resultados', 'testimonios', 'ubicacion', 'contacto'].forEach(function (id) { var s = d.getElementById(id); if (s) spy.observe(s); });

  /* menú móvil a pantalla completa con foco atrapado */
  var tog = $('#navToggle'), panel = $('#panelMenu');
  function menu(abrir) {
    tog.setAttribute('aria-expanded', abrir); tog.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
    if (abrir) { panel.hidden = false; requestAnimationFrame(function () { panel.classList.add('abierto'); }); b.classList.add('bloq'); nav.classList.remove('oculta'); setTimeout(function () { $('a', panel).focus(); }, 80); }
    else { panel.classList.remove('abierto'); b.classList.remove('bloq'); setTimeout(function () { if (!panel.classList.contains('abierto')) panel.hidden = true; }, 260); }
  }
  tog.addEventListener('click', function () { menu(tog.getAttribute('aria-expanded') !== 'true'); });
  $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && tog.getAttribute('aria-expanded') === 'true') { menu(false); tog.focus(); }
    if (e.key === 'Tab' && tog.getAttribute('aria-expanded') === 'true') {
      var f = [tog].concat($$('a', panel)), i = f.indexOf(d.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- reveals (una vez) ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
  }, { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  $$('.rv, #luzCierre').forEach(function (el) { io.observe(el); });
  $$('.brilla').forEach(function (el) {
    if (reduce) { el.classList.add('hecho'); return; }
    el.addEventListener('animationend', function () { el.classList.add('hecho'); });
  });
  // red de seguridad: si la palabra ya se reveló y por cualquier razón no terminó, queda sólida
  setInterval(function () { $$('.rv.on .brilla:not(.hecho), .rv.on.brilla:not(.hecho)').forEach(function (el) { if (!el._t) el._t = Date.now(); else if (Date.now() - el._t > 2600) el.classList.add('hecho'); }); }, 700);

  /* ---------- luz que sigue al cursor, relieve y paralaje mínimo ---------- */
  function seguir(el, cb) {
    var raf = 0, ev = null;
    el.addEventListener('pointermove', function (e) { ev = e; if (!raf) raf = requestAnimationFrame(function () { raf = 0; cb(ev, el.getBoundingClientRect()); }); });
    el.addEventListener('pointerleave', function () { cb(null); });
  }
  if (fino && !reduce) {
    var flotas = $$('[data-paralaje]', hero);
    seguir(hero, function (e, r) {
      if (!e) { flotas.forEach(function (f) { f.style.setProperty('--px', '0px'); f.style.setProperty('--py', '0px'); }); return; }
      hero.style.setProperty('--mx', (e.clientX - r.left) + 'px'); hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
      var cx = (e.clientX - r.left) / r.width - .5, cy = (e.clientY - r.top) / r.height - .5;
      flotas.forEach(function (f) { var k = +f.dataset.paralaje; f.style.setProperty('--px', (cx * k).toFixed(1) + 'px'); f.style.setProperty('--py', (cy * k).toFixed(1) + 'px'); });
    });
    var muro = $('#muro'), capas = $$('.muro__capa', muro);
    seguir(muro, function (e, r) {
      if (!e) { muro.classList.remove('siguiendo'); muro.style.removeProperty('--sx'); muro.style.removeProperty('--sy');
        capas.forEach(function (c) { c.style.setProperty('--px2', '0px'); c.style.setProperty('--py2', '0px'); pintarCapa(c); }); return; }
      muro.classList.add('siguiendo');
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      muro.style.setProperty('--px', (x * 100) + '%'); muro.style.setProperty('--py', (y * 100) + '%');
      // la luz está donde está el cursor: la sombra cae hacia el lado contrario
      muro.style.setProperty('--sx', ((.5 - x) * 18).toFixed(1) + 'px'); muro.style.setProperty('--sy', (4 + (.5 - y) * 14).toFixed(1) + 'px');
      capas.forEach(function (c) { var k = +c.dataset.capa; c.style.setProperty('--px2', ((x - .5) * 14 * k).toFixed(1) + 'px'); c.style.setProperty('--py2', ((y - .5) * 10 * k).toFixed(1) + 'px'); pintarCapa(c); });
    });
    var ret = $('.retrato');
    if (ret) seguir(ret, function (e, r) { var f = $('.flota', ret); if (!e) { f.style.setProperty('--px', '0px'); f.style.setProperty('--py', '0px'); return; }
      f.style.setProperty('--px', (((e.clientX - r.left) / r.width - .5) * 10).toFixed(1) + 'px'); f.style.setProperty('--py', (((e.clientY - r.top) / r.height - .5) * 10).toFixed(1) + 'px'); });
  }

  /* ---------- destello de luz al presionar ---------- */
  if (!reduce) d.addEventListener('pointerdown', function (e) {
    var el = e.target.closest('.btn, .flecha, .chips span, .casos button, .subnav a'); if (!el) return;
    var r = el.getBoundingClientRect(), c = d.createElement('span'); c.className = 'chispa';
    c.style.left = (e.clientX - r.left) + 'px'; c.style.top = (e.clientY - r.top) + 'px';
    el.appendChild(c); setTimeout(function () { c.remove(); }, 700);
  });
  /* ---------- luz cálida que sigue al puntero en tarjetas ---------- */
  if (fino && !reduce) {
    $$('.spot').forEach(function (el) { seguir(el, function (e, r) { if (!e) return; el.style.setProperty('--lx', (e.clientX - r.left) + 'px'); el.style.setProperty('--ly', (e.clientY - r.top) + 'px'); }); });
    $$('.oscura').forEach(function (el) { seguir(el, function (e, r) { if (!e) return; el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); }); });
  }

  /* ---------- selector "¿Qué te gustaría resolver?" ---------- */
  var objs = S.objetivos || [], foto = $('#escenaFoto'), ui = $('#escenaUI'), escena = $('#escena');
  var tabsObj = $$('.objetivos [role="tab"]');
  function pic(base, w, h, alt, pos, cls) {
    return '<picture><source type="image/avif" srcset="' + base + '.avif"><img class="' + (cls || '') + '" src="' + base + '.jpg" width="' + w + '" height="' + h + '" alt="' + alt + '" style="object-position:' + pos + '" loading="lazy"></picture>';
  }
  function pend(v) { return v ? v : '<span class="pend">PENDIENTE</span>'; }
  function verObjetivo(i, foco) {
    var o = objs[i]; if (!o) return;
    tabsObj.forEach(function (t, j) { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
    escena.setAttribute('aria-labelledby', 'obj-' + i);
    if (foco) tabsObj[i].focus();
    // foto en crossfade
    var viejo = $$('img', foto);
    foto.insertAdjacentHTML('beforeend', pic(o.foto, o.w, o.h, o.alt, o.pos, ''));
    var nuevo = $$('img', foto).pop();
    var mostrar = function () { requestAnimationFrame(function () { nuevo.classList.add('on'); viejo.forEach(function (v) { v.classList.remove('on'); }); }); };
    if (nuevo.complete) mostrar(); else nuevo.addEventListener('load', mostrar, { once: true });
    setTimeout(function () { viejo.forEach(function (v) { var p = v.closest('picture'); if (p) p.remove(); }); }, 900);
    // tarjetas de interfaz escalonadas
    ui.classList.remove('on');
    ui.innerHTML =
      '<div class="tui" style="--d:0ms"><span class="tui__chip"><i></i>' + o.etiqueta + '</span><h3>' + o.tratamiento + '</h3><p>' + o.linea + '</p></div>' +
      '<dl class="tui tui--datos" style="--d:70ms"><div><dt>Citas aprox.</dt><dd>' + pend(o.citas) + '</dd></div><div><dt>Duración aprox.</dt><dd>' + pend(o.duracion) + '</dd></div></dl>' +
      '<div class="tui tui--cta" style="--d:130ms"><span>¿Te pasa esto?</span><a class="btn btn--sm" href="' + (S.whatsappEnlace || '#contacto') + '" data-motivo="' + o.motivo + '">Quiero una valoración para esto</a></div>';
    $('a', ui).addEventListener('click', function (e) { e.preventDefault(); abrirWhatsApp(mensajeBase(o.motivo), 'servicios'); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { ui.classList.add('on'); }); });
    track('select_servicio', { objetivo: o.motivo });
  }
  tabsObj.forEach(function (t, i) {
    t.addEventListener('click', function () { if (t.getAttribute('aria-selected') !== 'true') verObjetivo(i); });
    t.addEventListener('pointerenter', function () { var o = objs[i]; if (o && !o._pre) { o._pre = new Image(); o._pre.src = o.foto + '.jpg'; } }, { once: true });
    t.addEventListener('keydown', function (e) {
      var j = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabsObj.length - 1 : null;
      if (j === null) return; e.preventDefault(); verObjetivo((j + tabsObj.length) % tabsObj.length, true);
    });
  });
  if (objs.length) verObjetivo(0);

  /* ---------- comparadores antes / después ---------- */
  function comparador(cmp) {
    var input = $('input', cmp), drag = false, rect, usado = false;
    function set(v) { v = Math.max(0, Math.min(100, +v)); cmp.style.setProperty('--pos', v + '%'); input.value = Math.round(v); input.setAttribute('aria-valuetext', 'Mostrando ' + Math.round(100 - v) + ' % del después'); }
    function mover(e) { set((e.clientX - rect.left) / rect.width * 100); }
    function marca() { cmp.classList.add('tocado'); if (!usado) { usado = true; track('uso_comparador', { id: cmp.id || 'estrella' }); } }
    input.addEventListener('input', function () { cmp._toque = true; marca(); set(input.value); });
    input.addEventListener('keydown', function (e) {
      var v = +input.value, step = e.shiftKey ? 10 : 2;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); set(v - step); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); set(v + step); }
      else if (e.key === 'Home') { e.preventDefault(); set(0); } else if (e.key === 'End') { e.preventDefault(); set(100); }
      cmp._toque = true; marca();
    });
    cmp.addEventListener('pointerdown', function (e) { if (e.isPrimary === false) return; drag = true; cmp._toque = true; marca(); rect = cmp.getBoundingClientRect(); mover(e); try { cmp.setPointerCapture(e.pointerId); } catch (x) {} });
    cmp.addEventListener('pointermove', function (e) { if (drag) mover(e); });
    cmp.addEventListener('pointerup', function () { drag = false; });
    cmp.addEventListener('pointercancel', function () { drag = false; });
    cmp._set = set; set(50);
    // pista: 50 → 28 → 72 → 50 la primera vez que se ve
    if (cmp.hasAttribute('data-pista-auto') && !reduce) {
      new IntersectionObserver(function (es, o) { es.forEach(function (e) { if (!e.isIntersecting) return; o.disconnect();
        var pasos = [28, 72, 50], k = 0;
        (function sig() { if (k >= pasos.length || cmp._toque) return; animar(cmp, +input.value, pasos[k++], sig); })();
      }); }, { threshold: .6 }).observe(cmp);
    }
  }
  function animar(cmp, de, a, cb) {
    var t0 = null, dur = 750;
    function f(t) { if (cmp._toque) return; if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; cmp._set(de + (a - de) * e); if (p < 1) requestAnimationFrame(f); else setTimeout(cb, 160); }
    requestAnimationFrame(f);
  }
  $$('[data-cmp]').forEach(comparador);

  /* casos de Resultados */
  var casos = S.casos || [], cmpRes = $('#cmpRes'), tabsCaso = $$('.casos [role="tab"]'), casoAct = 0;
  function verCaso(i, foco) {
    i = (i + casos.length) % casos.length; if (i === casoAct && !foco) return; casoAct = i;
    var c = casos[i];
    tabsCaso.forEach(function (t, j) { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
    if (foco) tabsCaso[i].focus();
    cmpRes.classList.add('cambia');
    setTimeout(function () {
      ['antes', 'despues'].forEach(function (s) {
        var img = $('.cmp__' + (s === 'antes' ? 'antes' : 'desp'), cmpRes), src = $('source', img.parentNode), base = 'img/' + c.base + '-' + s;
        src.srcset = base + '-640.avif 640w, ' + base + '-1180.avif ' + c.w + 'w';
        img.src = base + '-640.jpg'; img.alt = 'Caso 0' + (i + 1) + ' ' + (s === 'antes' ? 'antes' : 'después') + ' del tratamiento';
      });
      $('input', cmpRes).setAttribute('aria-label', 'Comparar antes y después del caso 0' + (i + 1));
      $('#casoTitulo').innerHTML = '<b>Caso 0' + (i + 1) + '</b> · ' + c.nombre + (c.pendiente ? ' <span class="pend">' + c.pendiente + '</span>' : '');
      $('[data-h="nombre"]').innerHTML = c.nombre + (c.pendiente ? ' <span class="pend">' + c.pendiente + '</span>' : '');
      cmpRes._set(50); cmpRes.classList.remove('cambia');
    }, 180);
  }
  tabsCaso.forEach(function (t, i) {
    t.addEventListener('click', function () { verCaso(i); });
    t.addEventListener('keydown', function (e) { var j = /Arrow(Right|Down)/.test(e.key) ? i + 1 : /Arrow(Left|Up)/.test(e.key) ? i - 1 : null; if (j === null) return; e.preventDefault(); verCaso(j, true); });
  });
  var cp = $('[data-caso-prev]'), cn = $('[data-caso-next]');
  if (cp) cp.addEventListener('click', function () { verCaso(casoAct - 1); });
  if (cn) cn.addEventListener('click', function () { verCaso(casoAct + 1); });

  /* ---------- carruseles arrastrables ---------- */
  $$('[data-carrusel]').forEach(function (c) {
    var pista = $('[data-pista]', c), prev = $('[data-prev]', c), next = $('[data-next]', c), barra = $('[data-progreso]', c);
    if (!pista) return;
    function paso() { var it = pista.children[0]; return it ? it.getBoundingClientRect().width + 18 : 300; }
    function estado() {
      var max = pista.scrollWidth - pista.clientWidth, p = max > 0 ? pista.scrollLeft / max : 1;
      if (barra) barra.style.setProperty('--p', Math.max(.08, p).toFixed(3));
      if (prev) prev.disabled = pista.scrollLeft < 4; if (next) next.disabled = pista.scrollLeft > max - 4;
    }
    if (prev) prev.addEventListener('click', function () { pista.scrollBy({ left: -paso(), behavior: reduce ? 'auto' : 'smooth' }); });
    if (next) next.addEventListener('click', function () { pista.scrollBy({ left: paso(), behavior: reduce ? 'auto' : 'smooth' }); });
    pista.addEventListener('scroll', function () { requestAnimationFrame(estado); salasParallax(); }, { passive: true });
    pista.addEventListener('keydown', function (e) {
      if (e.target !== pista) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); pista.scrollBy({ left: paso(), behavior: 'smooth' }); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); pista.scrollBy({ left: -paso(), behavior: 'smooth' }); }
    });
    // arrastre con mouse (el táctil usa el scroll nativo)
    var x0 = 0, s0 = 0, arr = false, movio = false;
    pista.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; arr = true; movio = false; x0 = e.clientX; s0 = pista.scrollLeft; });
    addEventListener('pointermove', function (e) { if (!arr) return; var dx = e.clientX - x0; if (Math.abs(dx) > 4) { movio = true; pista.classList.add('arrastrando'); } pista.scrollLeft = s0 - dx; });
    addEventListener('pointerup', function () { if (!arr) return; arr = false; pista.classList.remove('arrastrando');
      if (movio) { var it = paso(), destino = Math.round(pista.scrollLeft / it) * it; pista.scrollTo({ left: destino, behavior: 'smooth' }); } });
    pista.addEventListener('click', function (e) { if (movio) { e.preventDefault(); e.stopPropagation(); movio = false; } }, true);
    addEventListener('resize', estado); estado();
  });

  /* paralaje interno de las fotos del consultorio */
  var salas = $$('[data-paralaje-pista] .sala__marco img');
  function salasParallax() {
    if (reduce || !salas.length) return;
    var vw = innerWidth;
    salas.forEach(function (img) { var r = img.parentNode.getBoundingClientRect(); if (r.right < 0 || r.left > vw) return;
      var c = (r.left + r.width / 2) / vw - .5; img.style.setProperty('--par', (c * -28).toFixed(1) + 'px'); });
  }

  /* ---------- proceso: la línea de luz avanza con el scroll ---------- */
  var pasos = $('#pasos'), luzP = pasos ? $('.pasos__luz i', pasos) : null, nodos = $$('.paso', pasos);
  function proceso() {
    if (!pasos) return;
    var r = pasos.getBoundingClientRect(), vh = innerHeight;
    var p = reduce ? 1 : Math.max(0, Math.min(1, (vh * .78 - r.top) / (r.height + vh * .2)));
    if (luzP) luzP.style.setProperty('--p', p.toFixed(3));
    nodos.forEach(function (nd, i) { nd.classList.toggle('on', p >= i / Math.max(1, nodos.length - 1) - .02); });
  }

  /* ---------- muro: se enciende al entrar, profundidad con el scroll, interruptor ---------- */
  var muroEl = $('#muro');
  if (muroEl) {
    new IntersectionObserver(function (es, o) { es.forEach(function (e) { if (e.isIntersecting) { muroEl.classList.add('encendido'); o.disconnect(); } }); }, { threshold: .4 }).observe(muroEl);
    var sw = $('#interruptor'), swTxt = $('[data-txt]', sw);
    sw.addEventListener('click', function () {
      var off = !muroEl.classList.contains('apagado');
      muroEl.classList.toggle('apagado', off); sw.setAttribute('aria-pressed', off);
      swTxt.textContent = off ? 'Encender la luz' : 'Apagar la luz';
      track('interruptor_muro', { estado: off ? 'apagado' : 'encendido' });
    });
  }
  /* cada capa del muro suma el desplazamiento del scroll y el del cursor */
  function pintarCapa(c) {
    var sx = parseFloat(c.style.getPropertyValue('--px2')) || 0, sy = parseFloat(c.style.getPropertyValue('--py2')) || 0, sc = parseFloat(c.style.getPropertyValue('--sc')) || 0;
    c.style.setProperty('--dx', sx + 'px'); c.style.setProperty('--dy', (sy + sc) + 'px');
  }
  var capasMuro = muroEl ? $$('.muro__capa', muroEl) : [];
  function muroScroll() {
    if (reduce || !muroEl) return;
    var r = muroEl.getBoundingClientRect(), vh = innerHeight; if (r.bottom < 0 || r.top > vh) return;
    var p = (r.top + r.height / 2 - vh / 2) / vh; // -1..1 alrededor del centro de la pantalla
    capasMuro.forEach(function (c) { c.style.setProperty('--sc', (p * 40 * +c.dataset.capa).toFixed(1)); pintarCapa(c); });
  }

  /* ---------- acordeón con altura animada ---------- */
  $$('.acordeon details').forEach(function (det) {
    var sum = $('summary', det), resp = $('.resp', det);
    if (det.open) det.classList.add('abierto');
    sum.addEventListener('click', function (e) {
      e.preventDefault();
      if (det.open) {
        det.classList.remove('abierto');
        var fin = function () { if (!det.classList.contains('abierto')) det.open = false; };
        if (reduce) fin(); else setTimeout(fin, 460);
      } else {
        det.open = true;
        requestAnimationFrame(function () { requestAnimationFrame(function () { det.classList.add('abierto'); }); });
      }
    });
  });

  /* ---------- horario y estado en vivo (America/Bogota) ---------- */
  var H = S.horario || {};
  function fmt(x) { var h = Math.floor(x), m = Math.round((x - h) * 60), s = h >= 12 ? 'p. m.' : 'a. m.', hh = h > 12 ? h - 12 : h; return hh + ':' + (m < 10 ? '0' : '') + m + ' ' + s; }
  try {
    var pr = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Bogota', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    var gp = function (t) { for (var i = 0; i < pr.length; i++) if (pr[i].type === t) return pr[i].value; };
    var dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(gp('weekday')), ahora = (+gp('hour') % 24) + (+gp('minute')) / 60;
    var hoy = H[dia], abierto = !!hoy && ahora >= hoy[0] && ahora < hoy[1], msg;
    if (abierto) msg = '<b>Abierto ahora</b> · hasta las ' + fmt(hoy[1]);
    else {
      var nom = ['el domingo', 'el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado'];
      for (var k2 = 0; k2 < 8 && !msg; k2++) { var dd = (dia + k2) % 7, h2 = H[dd]; if (h2 && (k2 > 0 || ahora < h2[0])) msg = '<b>Cerrado</b> · abrimos ' + (k2 === 0 ? 'hoy' : k2 === 1 ? 'mañana' : nom[dd]) + ' a las ' + fmt(h2[0]); }
    }
    $$('[data-estado]').forEach(function (el) { el.classList.toggle('abierto', abierto); });
    $$('[data-estado-txt]').forEach(function (el) { el.innerHTML = msg; });
    $$('#horario tr').forEach(function (tr) { if (+tr.dataset.d === dia) { tr.classList.add('hoy'); tr.setAttribute('aria-current', 'date'); } });
  } catch (e) {}

  /* ---------- copiar dirección ---------- */
  var cop = $('#copiarDir');
  if (cop) cop.addEventListener('click', function () {
    var txt = cop.dataset.texto, lbl = $('span', cop), ok = function () { cop.classList.add('hecho'); lbl.textContent = 'Dirección copiada'; setTimeout(function () { cop.classList.remove('hecho'); lbl.textContent = 'Copiar dirección'; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, function () { toast(txt); }); else toast(txt);
  });

  /* ---------- mapa: carga perezosa ---------- */
  var ifr = $('.mapa iframe');
  if (ifr) new IntersectionObserver(function (es, o) { es.forEach(function (e) { if (e.isIntersecting) { ifr.src = ifr.dataset.src; o.disconnect(); } }); }, { rootMargin: '400px' }).observe(ifr);

  /* ---------- contacto: el mensaje se escribe en vivo ---------- */
  var form = $('#form'), burb = $('#burbujaTxt'), estadoF = $('#formEstado');
  function textoForm() {
    var f = new FormData(form), nombre = (f.get('nombre') || '').trim(), ciudad = (f.get('ciudad') || '').trim(), motivo = f.get('motivo'), franja = f.get('franja'), msj = (f.get('mensaje') || '').trim();
    var t = 'Hola' + (nombre ? ', soy ' + nombre : '') + (ciudad ? ' y te escribo desde ' + ciudad : '') + '. Vengo de la página web y quiero agendar una valoración.';
    if (motivo) t += '\nMotivo: ' + motivo + '.';
    if (franja) t += '\nMe queda mejor: ' + franja + '.';
    if (msj) t += '\n' + msj;
    t += '\nPuedo enviarte fotos de mi sonrisa por aquí.';
    return t;
  }
  var objetivo = '', mostrado = '', escribe = 0;
  function tipear() {
    if (reduce) { burb.textContent = objetivo; mostrado = objetivo; return; }
    cancelAnimationFrame(escribe);
    // conserva el prefijo común y escribe el resto
    var i = 0; while (i < mostrado.length && i < objetivo.length && mostrado[i] === objetivo[i]) i++;
    mostrado = mostrado.slice(0, i);
    (function paso() {
      if (mostrado.length < objetivo.length) { mostrado = objetivo.slice(0, mostrado.length + 2); burb.textContent = mostrado; escribe = requestAnimationFrame(paso); }
    })();
    burb.textContent = mostrado;
  }
  function actualizar() { objetivo = textoForm(); tipear(); }
  if (form) {
    form.addEventListener('input', actualizar); form.addEventListener('change', actualizar);
    new IntersectionObserver(function (es, o) { es.forEach(function (e) { if (e.isIntersecting) { actualizar(); o.disconnect(); } }); }, { threshold: .3 }).observe(form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var errores = [], nombre = $('#f-nombre'), motivo = $('#f-motivo');
      [[nombre, 'Escribe tu nombre para saludarte bien.'], [motivo, 'Elige el motivo de tu consulta.']].forEach(function (par) {
        var el = par[0], err = d.getElementById(el.getAttribute('aria-describedby'));
        var ok = el.value.trim() !== ''; el.setAttribute('aria-invalid', !ok); err.textContent = ok ? '' : par[1]; if (!ok) errores.push(el);
      });
      if (errores.length) { estadoF.textContent = errores.length === 1 ? 'Falta un dato.' : 'Faltan ' + errores.length + ' datos.'; errores[0].focus(); return; }
      estadoF.textContent = S.whatsappNumero ? 'Abriendo WhatsApp con tu mensaje…' : 'Copiamos tu mensaje y abrimos WhatsApp: solo pégalo y envíalo.';
      track('envio_contacto', { motivo: motivo.value });
      abrirWhatsApp(textoForm(), 'contacto');
    });
    $$('input, select, textarea', form).forEach(function (el) { el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true' && el.value.trim()) { el.setAttribute('aria-invalid', 'false'); d.getElementById(el.getAttribute('aria-describedby')).textContent = ''; } }); });
  }

  /* ---------- detalle oculto: el monograma del pie se enciende al llegar al final ---------- */
  var monoPie = $('#monoPie');
  if (monoPie) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { monoPie.classList.add('enciende'); setTimeout(function () { monoPie.classList.remove('enciende'); }, 1400); } }); }, { threshold: 1 }).observe($('.pie__legal'));

  var anio = $('#anio'); if (anio) anio.textContent = new Date().getFullYear();
  onScroll();
})();
