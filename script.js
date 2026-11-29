/* =============================================================================
   PORTOFOLIO MULYA JAYA — script.js (JavaScript murni, tanpa library)
   Interaksi (sama dengan prototipe):
     1. Header berubah (blur + bayangan) setelah scroll > 20px
     2. Menu navigasi aktif mengikuti section yang sedang terlihat
     3. Menu mobile: buka/tutup lewat tombol, tutup saat link diklik atau tekan Escape
     4. Tombol "Download CV" menampilkan notifikasi (toast) selama 3 detik
   Cari  [GANTI]  untuk bagian yang perlu Anda sesuaikan.
   ============================================================================= */

(function () {
  'use strict';

  var header = document.getElementById('site-header');
  var menuButton = document.getElementById('menu-button');
  var mobileNav = document.getElementById('mobile-nav');
  var iconOpen = menuButton.querySelector('.icon-open');
  var iconClose = menuButton.querySelector('.icon-close');
  var cvButton = document.getElementById('cv-button');
  var toast = document.getElementById('toast');
  var navLinks = document.querySelectorAll('a[data-nav]');

  /* ---------- 1. Header saat scroll ---------- */
  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 20);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- 2. Menu aktif sesuai section yang terlihat ---------- */
  function setActiveSection(id) {
    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('href').slice(1) === id);
    });
  }

  var sectionIds = ['home', 'about', 'education', 'experience', 'skills', 'contact'];
  var sections = sectionIds
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        var visible = entries
          .filter(function (entry) { return entry.isIntersecting; })
          .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; })[0];
        if (visible && visible.target.id) setActiveSection(visible.target.id);
      },
      { rootMargin: '-24% 0px -58%', threshold: [0, 0.15, 0.35] }
    );
    sections.forEach(function (section) { observer.observe(section); });
  }

  /* ---------- 3. Menu mobile ---------- */
  var menuOpen = false;

  function setMenu(open) {
    menuOpen = open;
    // toggleAttribute dipakai (bukan .hidden) karena elemen SVG tidak punya properti .hidden
    mobileNav.toggleAttribute('hidden', !open);
    iconOpen.toggleAttribute('hidden', open);
    iconClose.toggleAttribute('hidden', !open);
    menuButton.setAttribute('aria-expanded', String(open));
  }

  menuButton.addEventListener('click', function () { setMenu(!menuOpen); });

  mobileNav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () { setMenu(false); });
  });

  window.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') setMenu(false);
  });

  /* ---------- 4. Tombol Download CV + notifikasi ---------- */
  var toastTimer = null;

  function showToast() {
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove('show'); }, 3000);
  }

  // [GANTI] CV — di prototipe tombol "Download CV" hanya memunculkan notifikasi "CV belum tersedia".
  // Jika file CV sudah ada: taruh di folder ini (mis. CV-Mulya-Jaya.pdf), lalu ganti isi handler di bawah dengan:
  //   var link = document.createElement('a');
  //   link.href = 'CV-Mulya-Jaya.pdf';
  //   link.download = 'CV-Mulya-Jaya.pdf';
  //   link.click();
  // (Setelah itu blok toast di index.html boleh dihapus.)
  cvButton.addEventListener('click', function () {
    showToast();
  });
})();
