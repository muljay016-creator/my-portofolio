/* =============================================================================
   admin.js — logika panel admin
   - Formulir dibuat otomatis dari "skema" di bawah (SITE, HERO, CV, EXTRA).
     Untuk menambah kolom baru cukup tambahkan satu baris skema + tampilkan di script.js.
   - Draf tersimpan otomatis di browser (localStorage) dan tampil langsung di pratinjau.
   - "Terbitkan" menulis content.js ke GitHub lewat API (butuh token Anda sendiri).
   ============================================================================= */
(function () {
  'use strict';

  var KD = 'mj-admin-draft', KG = 'mj-admin-gh';
  var $ = function (id) { return document.getElementById(id); };
  var I = function (n, s) { return window.mjIcon(n, s || 16, 2); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  function getp(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function setp(o, p, v) {
    var k = p.split('.'), l = k.pop(), t = k.reduce(function (a, x) { return a[x] == null ? (a[x] = {}) : a[x]; }, o); t[l] = v;
  }

  var BASE = clone(window.SITE_CONTENT || { sections: [] });   // versi yang sedang tayang
  // Setelah "Terbitkan", situs butuh 1–2 menit untuk deploy. Selama itu content.js lama masih dimuat,
  // jadi hasil terbitan terakhir (maks. 30 menit) dipakai sebagai acuan agar edit tidak "hilang".
  try {
    var pub = JSON.parse(localStorage.getItem('mj-admin-pub') || 'null');
    if (pub) {
      if (JSON.stringify(pub.c) === JSON.stringify(BASE) || Date.now() - pub.t > 30 * 60000) localStorage.removeItem('mj-admin-pub');
      else BASE = clone(pub.c);
    }
  } catch (e) {}
  var C = null, hadDraft = false;
  try { var d = localStorage.getItem(KD); if (d) { C = JSON.parse(d); hadDraft = true; } } catch (e) {}
  if (!C) C = clone(BASE);
  C.sections = C.sections || [];
  var assets = {}, tab = 'site', openSet = new WeakSet(), uid = 0;

  /* ---------- Skema formulir ---------- */
  var OPT_ICON = [['user', 'Orang'], ['map-pin', 'Lokasi'], ['phone', 'Telepon'], ['mail', 'Email'], ['briefcase', 'Pekerjaan'],
    ['graduation-cap', 'Pendidikan'], ['languages', 'Bahasa'], ['globe', 'Web'], ['book-open', 'Buku'], ['award', 'Penghargaan'],
    ['calendar', 'Kalender'], ['star', 'Bintang'], ['message-circle', 'Pesan']];
  var OPT_PLAT = [['linkedin', 'LinkedIn'], ['instagram', 'Instagram'], ['github', 'GitHub'], ['youtube', 'YouTube'], ['facebook', 'Facebook'],
    ['twitter', 'X / Twitter'], ['send', 'Telegram'], ['globe', 'Website'], ['link', 'Tautan lain']];
  var PAL = [['blue', 'Biru', '#3867f0', '#101828'], ['emerald', 'Hijau Zamrud + Emas', '#0b7a5a', '#c9a227'], ['navygold', 'Navy + Emas', '#1f3a6e', '#c9a227'], ['purple', 'Ungu', '#7c3aed', '#1a1033']];
  var OPT_TONE = [['auto', 'Otomatis (selang-seling)'], ['plain', 'Abu muda'], ['white', 'Putih']];
  function F(t, k, l, o) { return Object.assign({ t: t, k: k, l: l }, o || {}); }
  var T = F.bind(null, 'text'), A = F.bind(null, 'area'), B = F.bind(null, 'bool'), N = F.bind(null, 'num'),
    ST = F.bind(null, 'strs'), IMG = function (k, l, o) { return F('file', k, l, Object.assign({ kind: 'img' }, o)); },
    PDF = function (k, l, o) { return F('file', k, l, Object.assign({ kind: 'pdf' }, o)); },
    S = function (k, l, opts, o) { return F('select', k, l, Object.assign({ opts: opts }, o)); },
    L = function (k, l, fields, o) { return F('list', k, l, Object.assign({ fields: fields }, o)); };

  var SITE = [
    T('site.title', 'Judul situs (tab browser & Google)'),
    A('site.description', 'Deskripsi situs', { rows: 3, help: 'Muncul di hasil pencarian dan pratinjau link.' }),
    T('site.brandName', 'Nama brand (header & footer)'), T('site.initials', 'Inisial / monogram'),
    S('site.defaultTheme', 'Tema awal', [['auto', 'Ikuti perangkat pengunjung'], ['light', 'Selalu terang'], ['dark', 'Selalu gelap']],
      { help: 'Pengunjung tetap bisa mengganti tema lewat tombol di header.' }),
    T('site.footerText', 'Teks footer'), T('nav.ctaLabel', 'Tombol menu (desktop)'), T('nav.mobileCtaLabel', 'Tombol menu (mobile)')
  ];
  var HERO = [
    B('hero.showAvailability', 'Tampilkan status ketersediaan'), T('hero.availabilityText', 'Teks status'),
    T('hero.kicker', 'Sapaan'), T('hero.firstName', 'Nama depan'), T('hero.lastName', 'Nama belakang (tampil biru)'),
    T('hero.roleLine1', 'Jabatan — baris 1'), T('hero.roleLine2', 'Jabatan — baris 2'), A('hero.intro', 'Kalimat perkenalan', { rows: 3 }),
    T('hero.primaryButtonLabel', 'Label tombol CV'), T('hero.secondaryButtonLabel', 'Label tombol kontak'), T('hero.scrollLabel', 'Teks "scroll"'),
    T('hero.locationLabel', 'Label lokasi'), T('hero.location', 'Lokasi'), T('hero.badgeLabel', 'Label lencana'),
    T('hero.badgeValue', 'Isi lencana (kosongkan untuk menyembunyikan)'),
    B('hero.showPhoto', 'Tampilkan foto profil (nonaktif = monogram huruf)'),
    IMG('hero.photo', 'Foto profil', { help: 'Rasio sekitar 4:5 paling pas. Foto otomatis diperkecil.' }), T('hero.photoAlt', 'Teks alternatif foto')
  ];
  var LOOK1 = [
    F('palette', 'site.palette', 'Preset warna (satu klik)'),
    S('site.pattern', 'Pola arabesque di latar hero', [['off', 'Mati'], ['soft', 'Halus (disarankan)'], ['medium', 'Sedang']], { help: 'Pola geometris Islami yang sangat tipis; warnanya mengikuti preset warna.' })
  ];
  var LOOK2 = [
    B('fx.enabled', 'Aktifkan animasi', { def: true }),
    B('fx.intro', 'Urutan masuk di hero (nama → jabatan → tombol)', { def: true }),
    B('fx.timeline', 'Garis timeline "tergambar" mengikuti scroll', { def: true }),
    B('fx.progress', 'Progress bar tipis di atas halaman', { def: true }),
    B('fx.countup', 'Hitung naik angka pada statistik', { def: true }),
    B('fx.themeFade', 'Transisi halus saat ganti tema terang/gelap', { def: true })
  ];
  var CV = [
    PDF('cv.file', 'File CV (PDF)', { help: 'Kosong = tombol "Download CV" hanya menampilkan notifikasi. Isi untuk mengaktifkan unduhan.' }),
    T('cv.missingTitle', 'Judul notifikasi (jika CV kosong)'), T('cv.missingText', 'Isi notifikasi')
  ];
  var ITEM_LINK = [T('link', 'Tautan (opsional)'), T('linkLabel', 'Teks tautan')];
  var EXTRA = {
    about: [
      A('text', 'Paragraf "Tentang Saya"', { rows: 7, help: 'Pisahkan paragraf dengan satu baris kosong.' }),
      T('biodataTitle', 'Judul kartu biodata'), T('biodataSub', 'Sub-judul kartu'),
      L('biodata', 'Baris biodata', [S('icon', 'Ikon', OPT_ICON), T('label', 'Label'), T('value', 'Isi'), T('href', 'Tautan (opsional)')],
        { title: 'label', blank: { icon: 'user', label: 'Label', value: 'Isi', href: '' } })
    ],
    stats: [L('items', 'Angka statistik', [N('value', 'Angka (mis. 18 atau 4.5)'), T('prefix', 'Awalan (opsional, mis. Rp)'), T('suffix', 'Akhiran (mis. Juz, + tahun)'), T('label', 'Keterangan')],
      { title: 'label', blank: { value: 10, prefix: '', suffix: '', label: 'Keterangan' } })],
    timeline: [
      S('icon', 'Ikon bawaan', OPT_ICON),
      L('items', 'Daftar entri', [T('period', 'Periode (mis. 2024–Sekarang)'), T('title', 'Judul / jabatan'), T('subtitle', 'Lembaga'),
        A('desc', 'Deskripsi / capaian (opsional)', { rows: 3 })], { title: 'title', blank: { period: '', title: 'Judul baru', subtitle: '', desc: '' } })
    ],
    projects: [L('items', 'Proyek', [T('title', 'Judul proyek'), T('meta', 'Info singkat (mis. 2025 · Peran Anda)'), A('desc', 'Deskripsi', { rows: 4 }),
      T('tags', 'Tag (pisahkan dengan koma)'), IMG('image', 'Gambar (opsional)')].concat(ITEM_LINK),
      { title: 'title', blank: { title: 'Proyek baru', meta: '', desc: '', tags: '', image: '', link: '', linkLabel: 'Lihat detail' } })],
    certificates: [L('items', 'Sertifikat', [T('title', 'Nama sertifikat'), T('issuer', 'Penerbit'), T('year', 'Tahun'),
      IMG('image', 'Gambar sertifikat (opsional)')].concat(ITEM_LINK),
      { title: 'title', blank: { title: 'Sertifikat baru', issuer: '', year: '', image: '', link: '', linkLabel: 'Lihat sertifikat' } })],
    skills: [
      ST('skills', 'Daftar skill (satu per baris)', { rows: 9 }), T('languagesTitle', 'Judul kartu bahasa'),
      L('languages', 'Bahasa', [T('name', 'Bahasa'), T('level', 'Level'), N('percent', 'Lebar bar (0–100)')],
        { title: 'name', blank: { name: 'Bahasa', level: 'Intermediate', percent: 50 } })
    ],
    contact: [
      T('headingLine1', 'Judul — baris 1'), T('headingHighlight', 'Judul — baris 2 (tampil biru)'), A('text', 'Kalimat pembuka', { rows: 2 }),
      T('whatsapp', 'Nomor WhatsApp', { help: 'Format 62812xxxxxxx (tanpa + dan tanpa 0 di depan). Nomor TIDAK ditampilkan di halaman, hanya dipakai saat tombol diklik.' }),
      T('whatsappLabel', 'Teks tombol WhatsApp'), A('whatsappMessage', 'Pesan awal WhatsApp', { rows: 2 }),
      B('showEmail', 'Tampilkan tombol email (tidak disarankan: rawan spam)'), T('email', 'Alamat email'),
      L('socials', 'Media sosial', [S('platform', 'Platform', OPT_PLAT), T('label', 'Label (opsional)'), T('url', 'URL profil'),
        T('display', 'Teks tampilan (opsional)')], { title: 'url', blank: { platform: 'linkedin', label: '', url: '', display: '' } }),
      B('form.enabled', 'Tampilkan formulir kontak'), T('form.title', 'Judul formulir'), T('form.button', 'Teks tombol kirim'),
      T('form.endpoint', 'Endpoint formulir (opsional)', { help: 'Mis. https://formspree.io/f/xxxx. Kosong = pesan dikirim lewat WhatsApp.' }),
      T('form.accessKey', 'Access key Web3Forms (opsional)')
    ],
    custom: [
      A('body', 'Teks (pisahkan paragraf dengan baris kosong)', { rows: 6 }),
      L('cards', 'Kartu (opsional)', [T('title', 'Judul'), A('text', 'Isi', { rows: 3 })].concat(ITEM_LINK),
        { title: 'title', blank: { title: 'Kartu baru', text: '', link: '', linkLabel: 'Lihat detail' } })
    ]
  };
  function common(type) {
    var a = [B('enabled', 'Tampilkan section ini'), T('navLabel', 'Label di menu navigasi', { help: 'Kosongkan jika tidak ingin muncul di menu.' }),
      T('eyebrow', 'Label kecil (mis. PROFILE)')];
    if (type !== 'contact') a.push(T('title', 'Judul'), A('description', 'Deskripsi singkat', { rows: 2 }));
    if (type !== 'skills' && type !== 'contact') a.push(S('tone', 'Warna latar', OPT_TONE));
    return a;
  }
  var TYPE_LABEL = { about: 'Tentang', timeline: 'Linimasa', projects: 'Proyek', certificates: 'Sertifikat', stats: 'Statistik', skills: 'Skill', contact: 'Kontak', custom: 'Teks & kartu' };
  var NEWSEC = {
    stats: { navLabel: '', eyebrow: 'HIGHLIGHTS', title: 'Highlights', description: '', tone: 'auto', items: [{ value: 10, prefix: '', suffix: '', label: 'Keterangan' }] },
    timeline: { navLabel: 'Organisasi', icon: 'briefcase', eyebrow: 'ACTIVITY', title: 'Organisasi', description: '', tone: 'auto', items: [{ period: '2024', title: 'Judul', subtitle: 'Lembaga', desc: '' }] },
    projects: { navLabel: 'Projects', eyebrow: 'WORK', title: 'Projects', description: '', tone: 'auto', items: [] },
    certificates: { navLabel: 'Certificates', eyebrow: 'ACHIEVEMENTS', title: 'Certificates', description: '', tone: 'auto', items: [] },
    skills: { navLabel: '', eyebrow: 'EXPERTISE', title: 'Skills', description: '', skills: ['Skill 1'], languagesTitle: 'Languages', languages: [] },
    custom: { navLabel: 'Info', eyebrow: 'INFO', title: 'Judul Section', description: '', tone: 'auto', body: 'Tulis teks Anda di sini.', cards: [] }
  };

  /* ---------- Util UI ---------- */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  var snackT;
  function snack(m, err) {
    var s = $('snack'); s.textContent = m; s.className = 'show' + (err ? ' err' : '');
    clearTimeout(snackT); snackT = setTimeout(function () { s.className = ''; }, err ? 7000 : 4000);
  }
  function dirty() { return JSON.stringify(C) !== JSON.stringify(BASE); }
  function status() {
    var s = $('status');
    if (dirty()) { s.textContent = 'Ada perubahan belum diterbitkan'; s.className = 'chip dirty'; }
    else { s.textContent = 'Sama dengan situs yang tayang'; s.className = 'chip ok'; }
  }
  function save() {
    try { if (dirty()) localStorage.setItem(KD, JSON.stringify(C)); else localStorage.removeItem(KD); } catch (e) {}
  }
  function changed(structural) {
    save(); status(); renderTabs(); schedulePreview();
    if (structural) renderEditor();
  }

  /* ---------- Render field ---------- */
  function renderField(f, obj, onc) {
    var v = getp(obj, f.k), id = 'f' + (++uid), w;
    if (f.t === 'bool') {
      w = el('label', 'switch'); var cb = el('input'); cb.type = 'checkbox'; cb.checked = v == null ? !!f.def : !!v; var sp = el('span'); sp.textContent = f.l;
      cb.onchange = function () { setp(obj, f.k, cb.checked); onc(false); }; w.appendChild(cb); w.appendChild(sp); return w;
    }
    if (f.t === 'list') return renderList(f, obj, onc);
    if (f.t === 'palette') {
      w = el('div', 'fld'); w.appendChild(el('span', 'lbl')).textContent = f.l; var g = el('div', 'pal-grid');
      PAL.forEach(function (p) {
        var b = el('button', 'pal' + ((v || 'blue') === p[0] ? ' on' : ''), '<i style="background:linear-gradient(135deg,' + p[2] + ' 50%,' + p[3] + ' 50%)"></i><span></span>');
        b.type = 'button'; b.lastChild.textContent = p[1];
        b.onclick = function () { setp(obj, f.k, p[0]); [].forEach.call(g.children, function (x) { x.classList.remove('on'); }); b.classList.add('on'); onc(false); };
        g.appendChild(b);
      }); w.appendChild(g); return w;
    }
    w = el('div', 'fld'); var lab = el('label'); lab.textContent = f.l; lab.htmlFor = id; w.appendChild(lab);
    var inp;
    if (f.t === 'area' || f.t === 'strs') {
      inp = el('textarea'); inp.rows = f.rows || 4; inp.value = f.t === 'strs' ? (v || []).join('\n') : (v == null ? '' : v);
      inp.oninput = function () {
        setp(obj, f.k, f.t === 'strs' ? inp.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean) : inp.value); onc(false);
      };
    } else if (f.t === 'select') {
      inp = el('select'); f.opts.forEach(function (o) { var op = el('option'); op.value = o[0]; op.textContent = o[1]; inp.appendChild(op); });
      inp.value = v == null ? f.opts[0][0] : v; inp.onchange = function () { setp(obj, f.k, inp.value); onc(false); };
    } else if (f.t === 'file') {
      var bar = el('div', 'filebar'); inp = el('input'); inp.type = 'text'; inp.value = v || ''; inp.placeholder = f.kind === 'pdf' ? 'assets/CV-Nama.pdf' : 'assets/gambar.jpg';
      var fi = el('input'); fi.type = 'file'; fi.accept = f.kind === 'pdf' ? 'application/pdf' : 'image/*';
      var up = el('button', 'btn', I('upload', 15) + ' Unggah'); up.type = 'button'; up.onclick = function () { fi.click(); };
      var th = f.kind === 'img' ? el('img', 'thumb') : null;
      var showThumb = function () { if (!th) return; var p = inp.value.trim(); th.style.display = p ? 'block' : 'none'; th.src = assets[p] || p; };
      if (th) { th.alt = ''; th.onerror = function () { th.style.display = 'none'; }; }
      inp.oninput = function () { setp(obj, f.k, inp.value.trim()); showThumb(); onc(false); };
      fi.onchange = function () {
        if (!fi.files[0]) return; up.disabled = true;
        upload(fi.files[0], f.kind).then(function (p) { inp.value = p; setp(obj, f.k, p); showThumb(); onc(false); })
          .catch(function (e) { snack(e.message, true); }).then(function () { up.disabled = false; fi.value = ''; });
      };
      bar.appendChild(inp); bar.appendChild(up); bar.appendChild(fi); w.appendChild(bar); if (th) { w.appendChild(th); showThumb(); }
      if (f.help) w.appendChild(el('p', 'help', f.help)); return w;
    } else {
      inp = el('input'); inp.type = f.t === 'num' ? 'number' : 'text'; inp.value = v == null ? '' : v;
      inp.oninput = function () { setp(obj, f.k, f.t === 'num' ? Number(inp.value) : inp.value); onc(false); };
    }
    inp.id = id; w.appendChild(inp); if (f.help) w.appendChild(el('p', 'help', f.help)); return w;
  }

  function renderList(f, obj, onc) {
    var arr = getp(obj, f.k); if (!Array.isArray(arr)) { arr = []; setp(obj, f.k, arr); }
    var box = el('div', 'fld'); box.appendChild(el('span', 'lbl')).textContent = f.l;
    arr.forEach(function (it, idx) {
      var dt = el('details', 'item'); dt.open = openSet.has(it);
      dt.addEventListener('toggle', function () { if (dt.open) openSet.add(it); else openSet.delete(it); });
      var sm = el('summary'), ti = el('span', 't'); sm.appendChild(ti);
      var label = function () { ti.textContent = (f.title && it[f.title]) || ('Item ' + (idx + 1)); }; label();
      function btn(icon, title, cls, fn) {
        var b = el('button', 'ibtn ' + (cls || ''), I(icon, 15)); b.type = 'button'; b.title = title; b.setAttribute('aria-label', title);
        b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); fn(); }; sm.appendChild(b);
      }
      var move = function (to) { var x = arr.splice(idx, 1)[0]; arr.splice(to, 0, x); openSet.add(x); onc(true); };
      if (idx > 0) btn('arrow-up', 'Naikkan', '', function () { move(idx - 1); });
      if (idx < arr.length - 1) btn('arrow-down', 'Turunkan', '', function () { move(idx + 1); });
      btn('trash', 'Hapus', 'danger', function () { if (confirm('Hapus item ini?')) { arr.splice(idx, 1); onc(true); } });
      var body = el('div', 'body');
      f.fields.forEach(function (sf) { body.appendChild(renderField(sf, it, function (s) { label(); onc(s); })); });
      dt.appendChild(sm); dt.appendChild(body); box.appendChild(dt);
    });
    var add = el('button', 'btn sm', I('plus', 14) + ' Tambah'); add.type = 'button';
    add.onclick = function () { var n = clone(f.blank || {}); arr.push(n); openSet.add(n); onc(true); };
    box.appendChild(add); return box;
  }

  /* ---------- Tab & editor ---------- */
  function secById(id) { return C.sections.filter(function (s) { return s.id === id; })[0]; }
  function renderTabs() {
    var nav = $('tabs'); nav.innerHTML = '';
    function add(id, icon, label, off) {
      var b = el('button', 'tab' + (tab === id ? ' on' : '') + (off ? ' off' : ''), I(icon, 17) + '<span></span>'); b.type = 'button';
      b.lastChild.textContent = label; b.onclick = function () { go(id); }; nav.appendChild(b);
    }
    add('site', 'settings', 'Situs & Menu'); add('hero', 'sparkles', 'Beranda (Hero)'); add('look', 'star', 'Tampilan & Animasi'); add('cv', 'file-text', 'CV'); add('layout', 'layers', 'Susunan Halaman');
    nav.appendChild(el('div', 'sep', 'Section'));
    C.sections.forEach(function (s) {
      add('sec:' + s.id, { about: 'user', timeline: 'briefcase', projects: 'folder', certificates: 'award', stats: 'star', skills: 'check', contact: 'message-circle', custom: 'file-text' }[s.type] || 'file-text',
        s.title || s.navLabel || s.headingLine1 || TYPE_LABEL[s.type], s.enabled === false);
    });
  }
  function go(id) {
    tab = id; renderTabs(); renderEditor();
    var sid = id === 'hero' ? 'home' : (id.indexOf('sec:') === 0 ? id.slice(4) : null);
    if (sid) try { $('frame').contentWindow.postMessage({ type: 'mj-scroll', id: sid }, '*'); } catch (e) {}
  }
  function pageHead(ed, title, lead) { ed.appendChild(el('h1')).textContent = title; ed.appendChild(el('p', 'lead')).textContent = lead; }
  function card(fields, obj) {
    var c = el('div', 'card'); fields.forEach(function (f) { c.appendChild(renderField(f, obj, changed)); }); return c;
  }

  function renderLayout(ed) {
    pageHead(ed, 'Susunan Halaman', 'Atur urutan, tampilkan/sembunyikan, tambah, atau hapus section. Bagian Hero selalu di paling atas. Nomor "01 / 02 …" dibuat otomatis.');
    var c = el('div', 'card');
    C.sections.forEach(function (s, i) {
      var r = el('div', 'sec-row'), cb = el('input'); cb.type = 'checkbox'; cb.checked = s.enabled !== false; cb.title = 'Tampilkan'; cb.setAttribute('aria-label', 'Tampilkan ' + (s.title || s.type));
      cb.onchange = function () { s.enabled = cb.checked; changed(true); };
      var nm = el('div', 'nm'); nm.textContent = s.title || s.headingLine1 || TYPE_LABEL[s.type]; nm.appendChild(el('small')).textContent = TYPE_LABEL[s.type] || s.type;
      r.appendChild(cb); r.appendChild(nm);
      function ib(icon, t, cls, fn) { var b = el('button', 'ibtn ' + (cls || ''), I(icon, 15)); b.type = 'button'; b.title = t; b.setAttribute('aria-label', t); b.onclick = fn; r.appendChild(b); }
      if (i > 0) ib('arrow-up', 'Naikkan', '', function () { C.sections.splice(i - 1, 0, C.sections.splice(i, 1)[0]); changed(true); });
      if (i < C.sections.length - 1) ib('arrow-down', 'Turunkan', '', function () { C.sections.splice(i + 1, 0, C.sections.splice(i, 1)[0]); changed(true); });
      ib('file-text', 'Edit isi', '', function () { go('sec:' + s.id); });
      if (s.type !== 'about' && s.type !== 'contact') ib('trash', 'Hapus section', 'danger', function () {
        if (confirm('Hapus section "' + (s.title || s.type) + '" beserta isinya?')) { C.sections.splice(i, 1); changed(true); }
      });
      c.appendChild(r);
    });
    ed.appendChild(c);
    var add = el('div', 'card'); add.appendChild(el('span', 'lbl')).textContent = 'Tambah section baru';
    var row = el('div', 'add-row');
    Object.keys(NEWSEC).forEach(function (t) {
      var b = el('button', 'btn sm', I('plus', 14) + ' ' + TYPE_LABEL[t]); b.type = 'button';
      b.onclick = function () {
        var s = clone(NEWSEC[t]); s.type = t; s.enabled = true; s.id = 's-' + Math.random().toString(36).slice(2, 7);
        var at = C.sections.map(function (x) { return x.type; }).indexOf('contact'); if (at < 0) at = C.sections.length;
        C.sections.splice(at, 0, s); tab = 'sec:' + s.id; changed(true);
      };
      row.appendChild(b);
    });
    add.appendChild(row); ed.appendChild(add);
    var dr = el('div', 'card'); dr.appendChild(el('span', 'lbl')).textContent = 'Draf';
    dr.appendChild(el('p', 'help', 'Perubahan disimpan otomatis sebagai draf di browser ini. Buang draf untuk kembali ke isi content.js yang sedang tayang.'));
    var rs = el('button', 'btn sm danger', I('trash', 14) + ' Buang draf'); rs.type = 'button'; rs.style.marginTop = '10px';
    rs.onclick = function () { if (confirm('Buang semua perubahan yang belum diterbitkan?')) { C = clone(BASE); tab = 'layout'; changed(true); } };
    dr.appendChild(rs); ed.appendChild(dr);
  }

  function renderEditor() {
    var ed = $('editor'), top = ed.scrollTop; ed.innerHTML = '';
    if (tab === 'site') { pageHead(ed, 'Situs & Menu', 'Identitas situs, tema, footer, dan label tombol menu.'); ed.appendChild(card(SITE, C)); }
    else if (tab === 'hero') { pageHead(ed, 'Beranda (Hero)', 'Bagian pertama yang dilihat pengunjung.'); ed.appendChild(card(HERO, C)); }
    else if (tab === 'look') {
      pageHead(ed, 'Tampilan & Animasi', 'Warna, pola latar, dan animasi. Perubahan langsung terlihat di pratinjau.');
      ed.appendChild(card(LOOK1, C)); ed.appendChild(card(LOOK2, C));
      ed.appendChild(el('p', 'help', 'Semua animasi otomatis mati bagi pengunjung yang mengaktifkan pengaturan "reduce motion" di perangkatnya. Pratinjau di panel ini mengikuti pengaturan perangkat Anda sendiri.'));
    }
    else if (tab === 'cv') { pageHead(ed, 'CV', 'Tombol "Download CV" di Beranda.'); ed.appendChild(card(CV, C)); }
    else if (tab === 'layout') renderLayout(ed);
    else {
      var s = secById(tab.slice(4));
      if (!s) { tab = 'layout'; return renderEditor(); }
      pageHead(ed, s.title || TYPE_LABEL[s.type], 'Jenis section: ' + (TYPE_LABEL[s.type] || s.type));
      ed.appendChild(card(common(s.type), s)); ed.appendChild(card(EXTRA[s.type] || EXTRA.custom, s));
    }
    ed.scrollTop = top;
  }

  /* ---------- Pratinjau ---------- */
  var frame = $('frame'), ready = false, pt, DEV = [['smartphone', 'HP', 390], ['tablet', 'Tablet', 820], ['monitor', 'Desktop', 1280]], dev = DEV[2];
  function pushPreview() {
    if (ready) try { frame.contentWindow.postMessage({ type: 'mj-preview', content: C, assets: assets }, '*'); } catch (e) {}
  }
  function schedulePreview() { clearTimeout(pt); pt = setTimeout(pushPreview, 120); }
  function fit() {
    var st = $('pv-stage'), sc = Math.min(1, st.clientWidth / dev[2]);
    frame.style.width = dev[2] + 'px'; frame.style.height = (st.clientHeight / sc) + 'px'; frame.style.transform = 'scale(' + sc + ')';
    frame.style.left = Math.max(0, (st.clientWidth - dev[2] * sc) / 2) + 'px';
  }
  window.addEventListener('message', function (e) {
    if (e.source === frame.contentWindow && e.data && e.data.type === 'mj-ready') { ready = true; pushPreview(); }
  });
  frame.addEventListener('load', function () { ready = true; pushPreview(); });
  window.addEventListener('resize', fit);
  DEV.forEach(function (d) {
    var b = el('button', d === dev ? 'on' : '', I(d[0], 15) + ' ' + d[1]); b.type = 'button';
    b.onclick = function () { dev = d; [].forEach.call($('devices').children, function (x) { x.className = ''; }); b.className = 'on'; fit(); };
    $('devices').appendChild(b);
  });

  /* ---------- Ekspor, unggah & GitHub ---------- */
  function toJs() {
    return '/* content.js — diterbitkan dari admin.html pada ' + new Date().toLocaleString('id-ID') + '.\n   Boleh diedit manual, tetapi lebih aman lewat admin.html. */\nwindow.SITE_CONTENT = ' + JSON.stringify(C, null, 2) + ';\n';
  }
  function b64(bytes) {
    var s = '', c = 0x8000; for (var i = 0; i < bytes.length; i += c) s += String.fromCharCode.apply(null, bytes.subarray(i, i + c)); return btoa(s);
  }
  function download(name, blob) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); }
  function gh() { try { return JSON.parse(localStorage.getItem(KG) || sessionStorage.getItem(KG) || 'null'); } catch (e) { return null; } }
  function api(path, opt) {
    var g = gh();
    return fetch('https://api.github.com/repos/' + g.owner + '/' + g.repo + path, Object.assign({ headers: { Authorization: 'Bearer ' + g.token, Accept: 'application/vnd.github+json' } }, opt));
  }
  async function putFile(path, content64, msg) {
    var g = gh(), enc = path.split('/').map(encodeURIComponent).join('/'), sha, r = await api('/contents/' + enc + '?ref=' + encodeURIComponent(g.branch));
    if (r.ok) sha = (await r.json()).sha; else if (r.status !== 404) throw new Error('GitHub ' + r.status + (r.status === 401 ? ' (token salah/kedaluwarsa)' : r.status === 403 || r.status === 404 ? ' (cek izin token)' : ''));
    var body = { message: msg, content: content64, branch: g.branch }; if (sha) body.sha = sha;
    r = await api('/contents/' + enc, { method: 'PUT', body: JSON.stringify(body) });
    if (!r.ok) { var j = {}; try { j = await r.json(); } catch (e) {} throw new Error('GitHub ' + r.status + ': ' + (j.message || 'gagal')); }
  }
  async function shrink(file) {
    var bmp = await createImageBitmap(file), max = 1600; if (bmp.width <= max && file.size < 700000) return file;
    var sc = Math.min(1, max / bmp.width), cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * sc); cv.height = Math.round(bmp.height * sc);
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height); return new Promise(function (r) { cv.toBlob(r, 'image/jpeg', 0.85); });
  }
  async function upload(file, kind) {
    if (kind === 'pdf' && file.type !== 'application/pdf') throw new Error('Pilih file PDF.');
    if (file.size > 8 * 1024 * 1024) throw new Error('Ukuran file maksimal 8 MB.');
    var blob = file, name = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-+|-+$/g, '');
    if (kind === 'img' && /^image\/(jpeg|png|webp)$/.test(file.type)) { blob = await shrink(file); if (blob !== file) name = name.replace(/\.[a-z0-9]+$/, '') + '.jpg'; }
    var path = 'assets/' + name;
    assets[path] = await new Promise(function (r) { var fr = new FileReader(); fr.onload = function () { r(fr.result); }; fr.readAsDataURL(blob); });
    if (gh()) { snack('Mengunggah ke GitHub…'); await putFile(path, b64(new Uint8Array(await blob.arrayBuffer())), 'Unggah ' + name); snack('Terunggah ke GitHub: ' + path); }
    else { download(name, blob); snack('File diunduh. Pindahkan ke folder assets/ di repository lalu upload (atau hubungkan GitHub agar otomatis).'); }
    return path;
  }
  async function publish() {
    if (!gh()) { openGh(); snack('Hubungkan GitHub terlebih dahulu.', true); return; }
    var b = $('btn-publish'); b.disabled = true;
    try {
      await putFile('content.js', b64(new TextEncoder().encode(toJs())), 'Update konten dari panel admin');
      BASE = clone(C); save(); status(); try { localStorage.setItem('mj-admin-pub', JSON.stringify({ t: Date.now(), c: C })); } catch (e) {} snack('Berhasil diterbitkan! Situs diperbarui dalam 1–2 menit.');
    } catch (e) { snack('Gagal menerbitkan: ' + e.message, true); }
    b.disabled = false;
  }

  var dlg = $('gh-dialog');
  function openGh() {
    var g = gh() || {}; $('gh-owner').value = g.owner || ''; $('gh-repo').value = g.repo || ''; $('gh-branch').value = g.branch || 'main';
    $('gh-token').value = g.token || ''; $('gh-remember').checked = !!localStorage.getItem(KG); dlg.showModal();
  }
  $('gh-cancel').onclick = function () { dlg.close(); };
  $('gh-clear').onclick = function () { localStorage.removeItem(KG); sessionStorage.removeItem(KG); dlg.close(); snack('Pengaturan GitHub dihapus.'); };
  $('gh-form').onsubmit = function (e) {
    e.preventDefault();
    var g = { owner: $('gh-owner').value.trim(), repo: $('gh-repo').value.trim(), branch: $('gh-branch').value.trim() || 'main', token: $('gh-token').value.trim() };
    if (!g.owner || !g.repo || !g.token) { snack('Isi username, repository, dan token.', true); return; }
    localStorage.removeItem(KG); sessionStorage.removeItem(KG);
    (($('gh-remember').checked) ? localStorage : sessionStorage).setItem(KG, JSON.stringify(g));
    dlg.close(); snack('Tersimpan. Klik "Terbitkan" untuk mengirim perubahan.');
  };

  /* ---------- Tombol atas ---------- */
  $('btn-preview').innerHTML = I('eye') + ' Pratinjau'; $('btn-export').innerHTML = I('download') + ' Unduh content.js';
  $('btn-gh').innerHTML = I('settings') + ' GitHub'; $('btn-publish').innerHTML = I('upload') + ' Terbitkan';
  $('btn-preview').onclick = function () { document.body.classList.add('show-preview'); setTimeout(fit, 30); };
  $('pv-close').onclick = function () { document.body.classList.remove('show-preview'); };
  $('btn-export').onclick = function () { download('content.js', new Blob([toJs()], { type: 'text/javascript' })); snack('content.js diunduh. Ganti file content.js di repository dengan file ini.'); };
  $('btn-gh').onclick = openGh; $('btn-publish').onclick = publish;

  /* ---------- Mulai ---------- */
  renderTabs(); renderEditor(); status(); fit();
  if (hadDraft) snack('Draf perubahan sebelumnya dimuat. Buang draf di menu "Susunan Halaman" untuk kembali ke versi tayang.');
})();
