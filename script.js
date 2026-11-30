/* =============================================================================
   script.js — mesin tampilan portofolio (JavaScript murni, tanpa library)
   Membaca seluruh isi dari content.js (window.SITE_CONTENT) lalu membangun halaman.
   Interaksi: header saat scroll, menu aktif, menu mobile, mode gelap, CV, WhatsApp,
   formulir kontak, animasi (hero, timeline, progress, hitung naik, tema), dan pratinjau langsung dari admin.html.
   Tidak perlu diubah untuk mengganti isi — gunakan admin.html.
   ============================================================================= */
(function () {
  'use strict';

  var C = window.SITE_CONTENT || {};
  var isPreview = /[?&]preview=1/.test(location.search);
  var assets = {}; // hanya dipakai pratinjau admin (file yang baru diunggah)
  var menuOpen = false, observer = null, toastTimer = null, rendered = false, countObs = null, ticking = false, fadeT = null;
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  /* ---------- Helper ---------- */
  function I(n, s, w, c) { return window.mjIcon(n, s, w, c); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function url(u) { u = String(u || '').trim(); return /^(javascript|data|vbscript):/i.test(u) ? '#' : esc(u); }
  function img(p) { p = String(p || '').trim(); return assets[p] ? esc(assets[p]) : (/^(javascript|data|vbscript):/i.test(p) ? '' : esc(p)); }
  function R(i) { return ' data-r style="--i:' + i + '"'; }
  function fmt(v, d) { return v.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function paras(t) {
    return String(t || '').split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean)
      .map(function (p) { return '<p>' + esc(p).replace(/\n/g, '<br />') + '</p>'; }).join('');
  }
  function host(u) {
    try { var x = new URL(u); return (x.hostname.replace(/^www\./, '') + x.pathname).replace(/\/$/, ''); } catch (e) { return u; }
  }
  function byType(t) { return (C.sections || []).filter(function (s) { return s.type === t; })[0]; }
  var PLAT = { linkedin: 'LinkedIn', instagram: 'Instagram', github: 'GitHub', youtube: 'YouTube', facebook: 'Facebook',
    twitter: 'X / Twitter', send: 'Telegram', globe: 'Website', link: 'Tautan' };

  /* ---------- Komponen ---------- */
  function sec(s, cls, inner) {
    return '<section id="' + esc(s.id) + '" class="section' + cls + '"><div class="container">' + inner + '</div></section>';
  }
  function heading(s, n) {
    return '<div class="section-heading"><div><p class="section-index">' + pad(n) + ' / ' + esc(s.eyebrow) + '</p><h2>' +
      esc(s.title) + '</h2></div>' + (s.description ? '<p class="section-description">' + esc(s.description) + '</p>' : '') + '</div>';
  }
  function row(ic, label, value, href) {
    var inner = '<span class="contact-icon">' + I(ic || 'user', 19, 1.8) + '</span><span><small>' + esc(label) + '</small><strong>' +
      esc(value) + '</strong></span>' + (href ? I('arrow-up-right', 17, 2, 'contact-arrow') : '');
    return href ? '<a class="contact-row" href="' + url(href) + '">' + inner + '</a>' : '<div class="contact-row">' + inner + '</div>';
  }
  function link(p) {
    return p.link ? '<a class="card-link" href="' + url(p.link) + '" target="_blank" rel="noopener noreferrer">' +
      esc(p.linkLabel || 'Lihat detail') + ' ' + I('arrow-up-right', 15) + '</a>' : '';
  }
  function linkRow(href, ic, label, value) {
    return '<a href="' + href + '" target="_blank" rel="noopener noreferrer"><span>' + I(ic, 22) + '</span><div><small>' + esc(label) +
      '</small><strong>' + esc(value) + '</strong></div>' + I('arrow-up-right', 19) + '</a>';
  }

  /* ---------- Section ---------- */
  function rAbout(s, n, tone) {
    var rows = s.biodata || [];
    return sec(s, tone, heading(s, n) + (s.text ? '<div class="about-text">' + paras(s.text) + '</div>' : '') +
      (rows.length ? '<div class="biodata-layout"><div class="biodata-title"><span>' + I('user', 21) + '</span><div><small>' +
        esc(s.biodataSub) + '</small><h3>' + esc(s.biodataTitle) + '</h3></div></div><div class="biodata-grid">' +
        rows.map(function (b) { return row(b.icon, b.label, b.value, b.href); }).join('') + '</div></div>' : ''));
  }
  function rTimeline(s, n, tone) {
    var ic = s.icon || 'briefcase';
    return sec(s, tone, heading(s, n) + '<div class="timeline">' + (s.items || []).map(function (it) {
      var i2 = it.icon || ic;
      return '<article class="timeline-item"><div class="timeline-marker"><span></span></div><div class="timeline-period">' + esc(it.period) +
        '</div><div class="timeline-content"><div class="timeline-icon">' + I(i2, i2 === 'briefcase' ? 21 : 22) + '</div><div><h3>' +
        esc(it.title) + '</h3><p>' + esc(it.subtitle) + '</p>' + (it.desc ? '<p class="timeline-desc">' + esc(it.desc) + '</p>' : '') +
        '</div></div></article>';
    }).join('') + '</div>');
  }
  function rProjects(s, n, tone) {
    return sec(s, tone, heading(s, n) + '<div class="cards-grid">' + (s.items || []).map(function (p) {
      var tags = String(p.tags || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean);
      return '<article class="project-card"><div class="project-media">' +
        (p.image ? '<img src="' + img(p.image) + '" alt="' + esc(p.title) + '" loading="lazy" />' : I('folder', 40, 1.6)) +
        '</div><div class="project-body">' + (p.meta ? '<p class="project-meta">' + esc(p.meta) + '</p>' : '') + '<h3>' + esc(p.title) +
        '</h3><p class="project-desc">' + esc(p.desc) + '</p>' +
        (tags.length ? '<ul class="tag-list">' + tags.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
        link(p) + '</div></article>';
    }).join('') + '</div>');
  }
  function rCerts(s, n, tone) {
    return sec(s, tone, heading(s, n) + '<div class="cards-grid three">' + (s.items || []).map(function (c) {
      return '<article class="cert-card">' + (c.image ? '<a class="cert-thumb" href="' + img(c.image) +
        '" target="_blank" rel="noopener noreferrer" aria-label="Buka gambar ' + esc(c.title) + '"><img src="' + img(c.image) +
        '" alt="' + esc(c.title) + '" loading="lazy" /></a>' : '') + '<div class="cert-body"><span class="cert-icon">' + I('award', 22) +
        '</span><div><h3>' + esc(c.title) + '</h3><p>' + esc([c.issuer, c.year].filter(Boolean).join(' · ')) + '</p>' + link(c) +
        '</div></div></article>';
    }).join('') + '</div>');
  }
  function rSkills(s, n) {
    var langs = s.languages || [];
    return sec(s, ' section-navy', heading(s, n) + '<div class="skills-grid">' + (s.skills || []).map(function (k, i) {
      return '<article class="skill-card"><span class="skill-number">' + pad(i + 1) + '</span><div class="skill-check">' +
        I('check', 18, 2.5) + '</div><h3>' + esc(k) + '</h3></article>';
    }).join('') + '</div>' + (langs.length ? '<div class="languages-card" style="--lang-cols:' + langs.length + '"><div class="languages-title">' +
      I('languages', 22) + '<span>' + esc(s.languagesTitle || 'Languages') + '</span></div>' + langs.map(function (l) {
      var p = Math.max(0, Math.min(100, Number(l.percent) || 0));
      return '<div class="language"><div><strong>' + esc(l.name) + '</strong><span>' + esc(l.level) + '</span></div><div class="progress"><span style="width: ' + p + '%"></span></div></div>';
    }).join('') + '</div>' : ''));
  }
  function rCustom(s, n, tone) {
    var cards = s.cards || [];
    return sec(s, tone, heading(s, n) + (s.body ? '<div class="about-text">' + paras(s.body) + '</div>' : '') +
      (cards.length ? '<div class="cards-grid">' + cards.map(function (c) {
        return '<article class="info-card"><h3>' + esc(c.title) + '</h3><p>' + esc(c.text) + '</p>' + link(c) + '</article>';
      }).join('') + '</div>' : ''));
  }
  function rContact(s, n) {
    var f = s.form || {}, soc = (s.socials || []).filter(function (x) { return x.url; }).map(function (x) {
      return linkRow(url(x.url), x.platform || 'globe', x.label || PLAT[x.platform] || 'Tautan', x.display || host(x.url));
    }).join('');
    var links = (s.whatsapp ? '<a href="#" data-wa><span>' + I('message-circle', 22) + '</span><div><small>WhatsApp</small><strong>' +
        esc(s.whatsappLabel || 'Chat via WhatsApp') + '</strong></div>' + I('arrow-up-right', 19) + '</a>' : '') +
      (s.showEmail && s.email ? '<a href="mailto:' + esc(s.email) + '"><span>' + I('mail', 22) + '</span><div><small>Email</small><strong>' +
        esc(s.email) + '</strong></div>' + I('arrow-up-right', 19) + '</a>' : '') +
      (soc || '<div class="contact-disabled"><span>' + I('at-sign', 22) + '</span><div><small>Media sosial</small><strong>Belum ditautkan</strong></div></div>');
    var form = f.enabled === false ? '' : '<form class="contact-form" id="contact-form" novalidate><h3>' + esc(f.title || 'Kirim pesan') + '</h3>' +
      '<div class="field"><label for="cf-name">Nama</label><input id="cf-name" name="name" type="text" autocomplete="name" required /></div>' +
      (f.endpoint ? '<div class="field"><label for="cf-email">Email (agar bisa dibalas)</label><input id="cf-email" name="email" type="email" autocomplete="email" /></div>' : '') +
      '<div class="field"><label for="cf-msg">Pesan</label><textarea id="cf-msg" name="message" rows="4" required></textarea></div>' +
      '<input class="hp" name="_gotcha" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" />' +
      '<button class="button button-primary" type="submit">' + I('send', 18) + ' ' + esc(f.button || 'Kirim pesan') + '</button>' +
      '<p class="form-status" id="form-status" role="status" aria-live="polite"></p></form>';
    return '<section id="' + esc(s.id) + '" class="section contact-section"><div class="container"><div class="contact-panel"><div class="contact-copy">' +
      '<p class="section-index">' + pad(n) + ' / ' + esc(s.eyebrow) + '</p><h2>' + esc(s.headingLine1) + '<br /><span>' + esc(s.headingHighlight) +
      '</span></h2><p class="contact-text">' + esc(s.text) + '</p>' + form + '</div><div class="contact-links">' + links + '</div></div></div></section>';
  }
  function rStats(s, n, tone) {
    return sec(s, tone, heading(s, n) + '<div class="stats-grid">' + (s.items || []).map(function (it) {
      var v = Number(it.value) || 0, dec = (String(it.value).split('.')[1] || '').length;
      var spoken = [it.prefix, fmt(v, dec), it.suffix, it.label].filter(Boolean).join(' ');
      return '<article class="stat-card"><div class="stat-number" role="img" aria-label="' + esc(spoken) + '">' +
        (it.prefix ? '<span class="stat-prefix">' + esc(it.prefix) + '</span>' : '') +
        '<span class="stat-val" data-to="' + v + '" data-dec="' + dec + '">' + fmt(v, dec) + '</span>' +
        (it.suffix ? '<span class="stat-suffix">' + esc(it.suffix) + '</span>' : '') + '</div><p class="stat-label">' + esc(it.label) + '</p></article>';
    }).join('') + '</div>');
  }
  var RENDER = { stats: rStats, about: rAbout, timeline: rTimeline, projects: rProjects, certificates: rCerts, skills: rSkills, contact: rContact, custom: rCustom };

  /* ---------- Hero ---------- */
  function rHero(firstId, contactId) {
    var H = C.hero || {}, S = C.site || {}, cv = C.cv || {}, photo = H.showPhoto && H.photo;
    var brand = S.brandName || '';
    var cvBtn = cv.file
      ? '<a class="button button-primary" href="' + url(cv.file) + '" download>' + I('download', 18) + ' ' + esc(H.primaryButtonLabel) + '</a>'
      : '<button class="button button-primary" type="button" data-cv-missing>' + I('download', 18) + ' ' + esc(H.primaryButtonLabel) + '</button>';
    return '<section id="home" class="hero" data-pattern="' + esc(S.pattern || 'soft') + '"><div class="hero-pattern" aria-hidden="true"><i></i></div><div class="container hero-grid"><div class="hero-copy">' +
      (H.showAvailability !== false && H.availabilityText ? '<div class="availability"' + R(0) + '><span></span> ' + esc(H.availabilityText) + '</div>' : '') +
      '<p class="hero-kicker"' + R(1) + '>' + esc(H.kicker) + '</p><h1' + R(2) + '>' + esc(H.firstName) + ' <span>' + esc(H.lastName) + '</span></h1>' +
      '<p class="hero-role"' + R(3) + '>' + esc(H.roleLine1) + (H.roleLine2 ? '<br />' + esc(H.roleLine2) : '') + '</p><p class="hero-intro"' + R(4) + '>' + esc(H.intro) + '</p>' +
      '<div class="hero-actions"' + R(5) + '>' + cvBtn + (contactId ? '<a class="button button-secondary" href="#' + esc(contactId) + '">' + esc(H.secondaryButtonLabel) +
        ' ' + I('arrow-up-right', 18) + '</a>' : '') + '</div>' +
      (firstId ? '<a class="scroll-cue"' + R(6) + ' href="#' + esc(firstId) + '"><span>' + I('arrow-down', 17) + '</span> ' + esc(H.scrollLabel) + '</a>' : '') +
      '</div><div class="portrait-wrap"' + R(3) + ' aria-label="' + esc(photo ? (H.photoAlt || brand) : brand + ' profile') + '">' +
      '<div class="portrait-accent portrait-accent-one"></div><div class="portrait-accent portrait-accent-two"></div><div class="portrait-card">' +
      '<div class="portrait-grid"></div>' + (photo ? '<img class="portrait-photo" src="' + img(H.photo) + '" alt="' + esc(H.photoAlt || brand) + '" />'
        : '<div class="monogram">' + esc(S.initials) + '</div>') +
      (H.location ? '<div class="portrait-caption"><span>' + esc(H.locationLabel) + '</span><strong>' + I('map-pin', 16) + ' ' + esc(H.location) + '</strong></div>' : '') +
      '</div>' + (H.badgeValue ? '<div class="profile-badge"><span>' + I('sparkles', 19) + '</span><div><small>' + esc(H.badgeLabel) + '</small><strong>' +
        esc(H.badgeValue) + '</strong></div></div>' : '') + '</div></div></section>';
  }

  /* ---------- Render halaman ---------- */
  function setMeta(sel, attr, val) {
    if (!val) return;
    var el = document.querySelector(sel);
    if (!el) { el = document.createElement('meta'); el.setAttribute(attr[0], attr[1]); document.head.appendChild(el); }
    el.setAttribute('content', val);
  }

  function render() {
    var S = C.site || {}, N = C.nav || {}, secs = (C.sections || []).filter(function (s) { return s.enabled !== false; });
    document.documentElement.lang = S.lang || 'id';
    if (S.title) document.title = S.title;
    setMeta('meta[name="description"]', ['name', 'description'], S.description);
    setMeta('meta[property="og:title"]', ['property', 'og:title'], S.title);
    setMeta('meta[property="og:description"]', ['property', 'og:description'], S.description);
    var fav = document.querySelector('link[rel="icon"]'); if (fav && S.favicon) fav.setAttribute('href', S.favicon);

    var contact = secs.filter(function (s) { return s.type === 'contact'; })[0];
    var flip = false;
    var body = secs.map(function (s, i) {
      var tone = '';
      if (s.type !== 'skills' && s.type !== 'contact') {
        var white = s.tone === 'white' || ((s.tone || 'auto') === 'auto' && flip);
        tone = white ? ' section-white' : ''; flip = !white;
      }
      return (RENDER[s.type] || rCustom)(s, i + 1, tone);
    }).join('');
    document.getElementById('main').innerHTML = rHero(secs[0] && secs[0].id, contact && contact.id) + body;

    var navItems = secs.filter(function (s) { return s.navLabel; });
    var brand = esc(S.brandName), ini = esc(S.initials);
    var cta = contact ? '#' + esc(contact.id) : '';
    document.getElementById('site-header').innerHTML =
      '<div class="container nav-wrap"><a class="brand" href="#home" aria-label="' + brand + ' home"><span>' + ini + '</span><strong>' + brand + '</strong></a>' +
      '<nav class="desktop-nav" aria-label="Main navigation">' + navItems.map(function (s) { return '<a href="#' + esc(s.id) + '" data-nav>' + esc(s.navLabel) + '</a>'; }).join('') + '</nav>' +
      '<div class="nav-actions"><button class="theme-toggle" id="theme-toggle" type="button" aria-label="Ganti tema terang/gelap">' + I('moon', 19, 1.8, 'icon-moon') + I('sun', 19, 1.8, 'icon-sun') + '</button>' +
      (cta ? '<a class="nav-cta" href="' + cta + '">' + esc(N.ctaLabel) + ' ' + I('arrow-up-right', 16) + '</a>' : '') +
      '<button class="menu-button" id="menu-button" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="Toggle navigation">' + I('menu', 22, 2, 'icon-open') + I('x', 22, 2, 'icon-close') + '</button></div></div>' +
      '<nav class="mobile-nav" id="mobile-nav" aria-label="Mobile navigation" hidden>' + navItems.map(function (s) {
        return '<a href="#' + esc(s.id) + '" data-nav>' + esc(s.navLabel) + I('chevron-right', 17) + '</a>'; }).join('') +
      (cta ? '<a class="mobile-contact-cta" href="' + cta + '">' + esc(N.mobileCtaLabel) + ' ' + I('arrow-up-right', 17) + '</a>' : '') + '</nav>';
    setMenu(false);

    document.getElementById('site-footer').innerHTML = '<div class="container footer-inner"><div class="brand footer-brand"><span>' + ini +
      '</span><strong>' + brand + '</strong></div><p>' + esc(S.footerText) + '</p><a href="#home">Back to top ' + I('arrow-up-right', 15) + '</a></div>';

    observe(secs.map(function (s) { return s.id; }));
    onScroll();
    applyFx(!rendered);
    if (!isPreview || !rendered) setupCount();
    rendered = true;
    updateFx();
  }

  /* ---------- Animasi (diatur dari admin: Tampilan & Animasi) ---------- */
  function fxFlag(k) { var f = C.fx || {}; return f.enabled !== false && f[k] !== false && !reduce.matches; }
  function applyFx(first) {
    var h = document.documentElement;
    h.setAttribute('data-palette', (C.site || {}).palette || 'blue');
    h.classList.toggle('fx-intro', !!first && fxFlag('intro'));
    h.classList.toggle('fx-timeline', fxFlag('timeline'));
    h.classList.toggle('fx-progress', fxFlag('progress'));
    h.classList.toggle('fx-theme', fxFlag('themeFade'));
    if (first && fxFlag('intro')) window.setTimeout(function () { h.classList.remove('fx-intro'); }, 3000);
  }
  function updateFx() {
    var bar = document.getElementById('scroll-progress');
    if (bar && fxFlag('progress')) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty('--p', max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    }
    if (!fxFlag('timeline')) return;
    var anchor = window.innerHeight * 0.62;
    document.querySelectorAll('.timeline-item').forEach(function (it) {
      var r = it.getBoundingClientRect();
      it.style.setProperty('--f', Math.min(1, Math.max(0, (anchor - r.top) / r.height)));
      it.classList.toggle('reached', anchor > r.top + r.height / 2);
    });
  }
  function onFxScroll() {
    if (ticking) return; ticking = true;
    window.requestAnimationFrame(function () { ticking = false; updateFx(); });
  }
  function setupCount() {
    if (countObs) countObs.disconnect();
    var els = document.querySelectorAll('.stat-val');
    if (!els.length || !('IntersectionObserver' in window) || !fxFlag('countup')) return;
    countObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { countObs.unobserve(e.target); count(e.target); } });
    }, { threshold: 0.5 });
    els.forEach(function (el) { countObs.observe(el); });
  }
  function count(el) {
    var to = parseFloat(el.getAttribute('data-to')), d = parseInt(el.getAttribute('data-dec'), 10) || 0, t0 = null;
    if (isNaN(to)) return; el.textContent = fmt(0, d);
    (function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / 1400);
      el.textContent = fmt(to * (1 - Math.pow(1 - p, 3)), d);
      if (p < 1) window.requestAnimationFrame(step);
    })(performance.now());
  }

  /* ---------- Interaksi ---------- */
  function onScroll() {
    var h = document.getElementById('site-header'); if (h) h.classList.toggle('is-scrolled', window.scrollY > 20);
  }
  function setActive(id) {
    document.querySelectorAll('a[data-nav]').forEach(function (a) {
      var on = a.getAttribute('href').slice(1) === id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }
  function observe(ids) {
    if (observer) observer.disconnect();
    if (!('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver(function (entries) {
      var v = entries.filter(function (e) { return e.isIntersecting; })
        .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; })[0];
      if (v && v.target.id) setActive(v.target.id);
    }, { rootMargin: '-24% 0px -58%', threshold: [0, 0.15, 0.35] });
    ['home'].concat(ids).forEach(function (id) { var el = document.getElementById(id); if (el) observer.observe(el); });
  }
  function setMenu(open) {
    menuOpen = open;
    var nav = document.getElementById('mobile-nav'), btn = document.getElementById('menu-button');
    if (!nav || !btn) return;
    nav.toggleAttribute('hidden', !open);
    btn.querySelector('.icon-open').toggleAttribute('hidden', open);
    btn.querySelector('.icon-close').toggleAttribute('hidden', !open);
    btn.setAttribute('aria-expanded', String(open));
  }
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', t === 'dark' ? '#0B1220' : '#F8FAFC');
  }
  function toggleTheme() {
    var h = document.documentElement, t = h.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (h.classList.contains('fx-theme')) {
      h.classList.add('theme-fade'); window.clearTimeout(fadeT);
      fadeT = window.setTimeout(function () { h.classList.remove('theme-fade'); }, 700);
    }
    applyTheme(t); try { localStorage.setItem('mj-theme', t); } catch (e) {}
  }
  function showToast(title, text) {
    var t = document.getElementById('toast');
    t.innerHTML = '<span>' + I('download', 17) + '</span><div><strong>' + esc(title) + '</strong><small>' + esc(text) + '</small></div>';
    t.classList.add('show'); window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { t.classList.remove('show'); }, 3000);
  }
  function openWa(text) {
    var s = byType('contact') || {}, num = String(s.whatsapp || '').replace(/\D/g, '');
    if (!num) return;
    if (num.charAt(0) === '0') num = '62' + num.slice(1);
    window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(text || s.whatsappMessage || ''), '_blank', 'noopener');
  }
  function submitForm(form) {
    var s = byType('contact') || {}, f = s.form || {}, data = new FormData(form), st = document.getElementById('form-status');
    function say(m, c) { st.textContent = m; st.className = 'form-status ' + c; }
    if (data.get('_gotcha')) return; // jebakan spam
    var name = String(data.get('name') || '').trim(), msg = String(data.get('message') || '').trim();
    if (!name || !msg) { say('Mohon isi nama dan pesan.', 'err'); return; }
    if (f.endpoint) {
      data.delete('_gotcha'); if (f.accessKey) data.append('access_key', f.accessKey);
      say('Mengirim…', 'ok');
      fetch(f.endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); say('Terima kasih! Pesan Anda sudah terkirim.', 'ok'); })
        .catch(function () { say('Gagal mengirim. Coba lagi atau hubungi lewat WhatsApp.', 'err'); });
    } else if (s.whatsapp) {
      openWa('Halo, saya ' + name + '. ' + msg); say('Membuka WhatsApp…', 'ok');
    } else { say('Formulir belum dikonfigurasi.', 'err'); }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('scroll', onFxScroll, { passive: true });
  window.addEventListener('resize', onFxScroll);
  if (reduce.addEventListener) reduce.addEventListener('change', function () { applyFx(false); updateFx(); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    if (t.closest('#menu-button')) { setMenu(!menuOpen); return; }
    if (t.closest('#mobile-nav a')) { setMenu(false); return; }
    if (t.closest('#theme-toggle')) { toggleTheme(); return; }
    if (t.closest('[data-cv-missing]')) { var c = C.cv || {}; showToast(c.missingTitle || 'CV belum tersedia', c.missingText || ''); return; }
    if (t.closest('[data-wa]')) { e.preventDefault(); openWa(''); }
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'contact-form') { e.preventDefault(); submitForm(e.target); }
  });

  /* ---------- Pratinjau langsung dari admin.html (hanya dengan ?preview=1 di dalam iframe) ---------- */
  if (isPreview && window.parent !== window) {
    window.addEventListener('message', function (e) {
      var d = e.data || {};
      if (d.type === 'mj-preview') { C = d.content || C; assets = d.assets || assets; render(); }
      if (d.type === 'mj-scroll') { var el = document.getElementById(d.id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
    window.parent.postMessage({ type: 'mj-ready' }, '*');
  }

  render();
})();
