(function () {
  'use strict';
  var TEL = '33765590775';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Porte +18 */
  var porte = $('#porte');
  function dessinerLogos() { $$('.tete .logo-n').forEach(function (l) { l.classList.add('dessine'); }); }
  if (sessionStorage.getItem('naya-majeur') === '1') { porte.hidden = true; dessinerLogos(); }
  else { document.body.classList.add('ferme'); $('.porte .logo-n').classList.add('dessine'); }
  $('#porte-entrer').addEventListener('click', function () {
    sessionStorage.setItem('naya-majeur', '1');
    porte.hidden = true; document.body.classList.remove('ferme'); dessinerLogos();
  });

  /* Menu mobile */
  var burger = $('#burger'), menu = $('#menu');
  burger.addEventListener('click', function () {
    var o = menu.classList.toggle('ouvert'); burger.setAttribute('aria-expanded', o);
  });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { menu.classList.remove('ouvert'); burger.setAttribute('aria-expanded', false); }); });

  /* Teinte (démo) */
  var t = localStorage.getItem('naya-teinte');
  function teinte(v) {
    document.documentElement.setAttribute('data-tema', v);
    $$('.teintes button').forEach(function (b) { b.classList.toggle('actif', b.dataset.t === v); });
    localStorage.setItem('naya-teinte', v);
  }
  if (t) teinte(t);
  $$('.teintes button').forEach(function (b) { b.addEventListener('click', function () { teinte(b.dataset.t); }); });

  /* Révélés au scroll */
  $$('section > *:not(.tableau):not(.craie)').forEach(function (el) { el.classList.add('revele'); });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      if (el.id === 'craie') {
        $$('li', el).forEach(function (li, i) { li.style.transitionDelay = (i * 0.45) + 's'; });
        el.classList.add('ecrit');
      } else if (el.id === 'croix-grande') el.classList.add('vue');
      else el.classList.add('vu');
      io.unobserve(el);
    });
  }, { threshold: 0.18 });
  $$('.revele').forEach(function (el) { io.observe(el); });
  io.observe($('#craie')); io.observe($('#croix-grande'));

  /* Vœux → dossier */
  var cases = $$('.voeu input');
  function voeux() { return cases.filter(function (c) { return c.checked; }).map(function (c) { return c.value; }); }
  function majVoeux() {
    var v = voeux();
    $('#voeux-compte').textContent = v.length ? v.length + (v.length > 1 ? ' vœux cochés.' : ' vœu coché.') : 'Aucun vœu coché pour l\'instant.';
    var j = $('#voeux-joints');
    if (!v.length) { j.innerHTML = 'Aucun vœu coché. <a href="#filieres">Choisir dans les filières</a>'; return; }
    j.innerHTML = '';
    v.forEach(function (x) { var s = document.createElement('span'); s.className = 'puce'; s.textContent = x.replace(/ \(.*\)/, ''); j.appendChild(s); });
  }
  cases.forEach(function (c) { c.addEventListener('change', majVoeux); });

  /* N° de dossier */
  var d = new Date();
  $('#form-num').textContent = 'N° ' + d.getFullYear() + '-' + String(Math.floor(1000 + Math.random() * 9000));

  /* Formulaire */
  var f = $('#formulaire');
  function message() {
    var v = voeux();
    var l = ['Bonjour Madame,', '',
      'Je vous transmets mon dossier de candidature (' + $('#form-num').textContent + ').', '',
      'Prénom ou pseudonyme : ' + $('#f-nom').value.trim(),
      'Âge : ' + $('#f-age').value.trim() + ' ans',
      'Expérience : ' + $('#f-exp').value, '',
      'Présentation : ' + $('#f-pres').value.trim()];
    if (v.length) l.push('', 'Mes vœux : ' + v.join(', '));
    l.push('', 'Ma demande : ' + $('#f-dem').value.trim(), '', 'Mes disponibilités : ' + $('#f-dispo').value.trim(), '', 'Respectueusement.');
    return l.join('\n');
  }
  function valide() {
    var ok = true, err = '';
    ['#f-nom', '#f-age', '#f-pres', '#f-dem', '#f-dispo'].forEach(function (s) {
      var el = $(s), bad = !el.value.trim();
      el.classList.toggle('invalide', bad); if (bad) ok = false;
    });
    if (!ok) err = 'Un dossier incomplet n\'est pas examiné.';
    var age = parseInt($('#f-age').value, 10);
    if (ok && (!(age >= 18))) { ok = false; err = 'Ce site est réservé aux personnes majeures.'; $('#f-age').classList.add('invalide'); }
    if (ok && !$('#f-ok').checked) { ok = false; err = 'Merci de confirmer avoir lu le règlement intérieur.'; }
    $('#form-erreur').textContent = err;
    return ok;
  }
  function tamponner() {
    var tp = $('#tampon-recu'); tp.classList.remove('pose'); void tp.offsetWidth; tp.classList.add('pose');
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault(); if (!valide()) return;
    tamponner();
    var url = 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(message());
    setTimeout(function () { window.open(url, '_blank', 'noopener'); }, 600);
  });
  $('#par-sms').addEventListener('click', function () {
    if (!valide()) return;
    tamponner();
    var sep = /iPhone|iPad|iPod|Mac/.test(navigator.userAgent) ? '&' : '?';
    setTimeout(function () { location.href = 'sms:+' + TEL + sep + 'body=' + encodeURIComponent(message()); }, 600);
  });

  /* Mosaïque : colonnes de même hauteur */
  var mos = $('#mosaique'), liens = $$('#mosaique a');
  function ratio(a) { var i = a.querySelector('img'); return i.naturalWidth ? i.naturalHeight / i.naturalWidth : 1.6; }
  function monter() {
    var n = innerWidth < 560 ? 2 : innerWidth < 900 ? 3 : 4;
    mos.innerHTML = ''; var cols = [], h = [];
    for (var i = 0; i < n; i++) { var c = document.createElement('div'); c.className = 'col'; mos.appendChild(c); cols.push(c); h.push(0); }
    liens.forEach(function (a) {
      var k = h.indexOf(Math.min.apply(null, h)); cols[k].appendChild(a);
      var r = ratio(a); h[k] += r; a.style.flexGrow = r;
    });
  }
  var prets = 0;
  liens.forEach(function (a) {
    var i = a.querySelector('img'); i.loading = 'eager';
    if (i.complete) prets++; else i.addEventListener('load', function () { if (++prets === liens.length) monter(); });
  });
  monter();
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(monter, 150); });

  /* Visionneuse */
  var vis = $('#visionneuse'), vimg = $('img', vis), idx = 0;
  var srcs = liens.map(function (a) { return a.getAttribute('href'); });
  function montre(i) { idx = (i + srcs.length) % srcs.length; vimg.src = srcs[idx]; vimg.alt = liens[idx].querySelector('img').alt; }
  liens.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); montre(i); vis.hidden = false; }); });
  $('.v-fermer', vis).addEventListener('click', function () { vis.hidden = true; });
  $('.v-prec', vis).addEventListener('click', function () { montre(idx - 1); });
  $('.v-suiv', vis).addEventListener('click', function () { montre(idx + 1); });
  vis.addEventListener('click', function (e) { if (e.target === vis) vis.hidden = true; });
  addEventListener('keydown', function (e) {
    if (vis.hidden) return;
    if (e.key === 'Escape') vis.hidden = true;
    if (e.key === 'ArrowLeft') montre(idx - 1);
    if (e.key === 'ArrowRight') montre(idx + 1);
  });
})();
