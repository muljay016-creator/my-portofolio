/* =============================================================================
   content.js — SELURUH ISI WEB PORTOFOLIO
   Cara termudah mengubahnya: buka admin.html (tidak perlu menyentuh kode).
   Boleh juga diedit manual di sini. Cari:
     [GANTI] = placeholder, WAJIB diganti dengan data Anda
     [CEK]   = data dari prototipe, pastikan sudah benar
   Catatan: setelah file ini diterbitkan dari admin.html, komentar ini akan hilang (tidak masalah).
   ============================================================================= */
window.SITE_CONTENT = {
  site: {
    lang: "id",
    title: "Mulya Jaya — Portofolio | Pendidikan & Pengembangan Digital",   // [GANTI]
    description: "Portofolio Mulya Jaya — perjalanan profesional di bidang pendidikan, kepemimpinan asrama & tahfidz, dan kemampuan digital.", // [GANTI]
    brandName: "Mulya Jaya",            // [GANTI]
    initials: "MJ",                     // [GANTI]
    defaultTheme: "auto",               // auto = ikuti perangkat | light | dark
    favicon: "favicon.png",             // [GANTI] ikon tab browser
    footerText: "© 2026 Mulya Jaya. Personal Portfolio." // [GANTI]
  },
  nav: { ctaLabel: "Let's Talk", mobileCtaLabel: "Contact Me" },

  hero: {
    showAvailability: true,             // [CEK]
    availabilityText: "Available for professional opportunities", // [CEK]
    kicker: "Hello, saya",              // [GANTI]
    firstName: "Mulya",                 // [GANTI]
    lastName: "Jaya.",                  // [GANTI] bagian ini tampil berwarna biru
    roleLine1: "Pendidikan &",          // [GANTI]
    roleLine2: "Pengembangan Digital",  // [GANTI]
    intro: "Membangun perjalanan profesional yang bertumbuh melalui pendidikan, kepemimpinan, dan kemampuan digital.", // [GANTI]
    primaryButtonLabel: "Download CV",
    secondaryButtonLabel: "Contact Me",
    scrollLabel: "Scroll to explore",
    locationLabel: "Based in",
    location: "Cirebon, Indonesia",     // [GANTI]
    badgeLabel: "Professional focus",
    badgeValue: "Education · Digital",  // [CEK]
    showPhoto: false,                   // [GANTI] true jika ingin menampilkan foto (bawaan: monogram)
    photo: "",                          // mis. "assets/foto.jpg"
    photoAlt: "Foto Mulya Jaya"
  },

  cv: {
    file: "",                           // [GANTI] mis. "assets/CV-Mulya-Jaya.pdf" — kosong = tombol memunculkan notifikasi
    missingTitle: "CV belum tersedia",
    missingText: "File CV akan ditambahkan segera."
  },

  sections: [
    {
      id: "about", type: "about", enabled: true, navLabel: "About",
      eyebrow: "PROFILE", title: "About Me", description: "", tone: "auto",
      text: "Saya Mulya Jaya, pendidik yang berfokus pada pembinaan santri, tahfidz Al-Qur'an, dan pengelolaan asrama. Saya percaya pendidikan yang baik dibangun dari keteladanan, kedisiplinan, dan kepedulian.\n\nSaat ini saya terus mengembangkan kemampuan digital agar pembelajaran dan pengelolaan program berjalan lebih tertata dan efektif.", // [GANTI] tulis motivasi & nilai kerja Anda
      biodataSub: "PERSONAL DETAILS", biodataTitle: "Biodata",
      biodata: [                        // [GANTI] telepon & email sengaja tidak ditampilkan (anti-spam)
        { icon: "user", label: "Nama lengkap", value: "Mulya Jaya", href: "" },
        { icon: "map-pin", label: "Lokasi", value: "Cirebon, Jawa Barat", href: "" },
        { icon: "briefcase", label: "Fokus", value: "Pendidikan & Pengembangan Digital", href: "" },
        { icon: "message-circle", label: "Kontak", value: "Via WhatsApp atau formulir", href: "#contact" }
      ]
    },
    {
      id: "education", type: "timeline", enabled: true, navLabel: "Education", icon: "graduation-cap",
      eyebrow: "JOURNEY", title: "Education", tone: "auto",
      description: "Perjalanan pendidikan formal dan pembelajaran yang membentuk fondasi profesional.",
      items: [                          // [CEK] samakan dengan riwayat pendidikan Anda
        { period: "2013–2016", title: "MTs Tsanawiyyah", subtitle: "Ponpes Asunnah Cirebon", desc: "" },
        { period: "2017–2019", title: "Madrasah 'Aliah", subtitle: "Ponpes Ibnu Abbas Assalafy Sragen", desc: "" },
        { period: "2021–2022", title: "Maha Santri Tahfidzul Qur'an", subtitle: "Ma'had Al Atsar Yogyakarta", desc: "" }
      ]
    },
    {
      id: "experience", type: "timeline", enabled: true, navLabel: "Experience", icon: "briefcase",
      eyebrow: "CAREER", title: "Experience", tone: "auto",
      description: "Pengalaman dalam pendidikan, pendampingan santri, dan koordinasi program.",
      items: [                          // [CEK] tambahkan deskripsi/capaian pada kolom "desc"
        { period: "2020–2021", title: "Pengabdian", subtitle: "Ibnu Abbas Assalafy", desc: "" },
        { period: "2022–2024", title: "Guru Asrama & Tahfidz (Musyrif)", subtitle: "IDN Boarding School", desc: "" },
        { period: "2024–2026", title: "Koordinator Asrama", subtitle: "IDN Boarding School", desc: "" },
        { period: "2024–2026", title: "Koordinator Tahfidz", subtitle: "IDN Boarding School", desc: "" }
      ]
    },
    {
      id: "projects", type: "projects", enabled: true, navLabel: "Projects",
      eyebrow: "WORK", title: "Projects", tone: "auto",
      description: "Program dan proyek yang pernah saya kerjakan.",
      items: [                          // [GANTI] dua contoh di bawah — ganti dengan proyek Anda
        { title: "(Contoh) Sistem Pemantauan Hafalan Santri", meta: "2025 · Koordinator Tahfidz",
          desc: "Contoh: ringkasan masalah, peran Anda, dan hasil yang dicapai pada proyek ini.",
          tags: "Tahfidz, Data, Pendampingan", image: "", link: "", linkLabel: "Lihat detail" },
        { title: "(Contoh) Program Pembinaan Asrama", meta: "2024 · Koordinator Asrama",
          desc: "Contoh: ceritakan program yang Anda rancang, siapa yang terlibat, dan dampaknya.",
          tags: "Asrama, Kepemimpinan, Program", image: "", link: "", linkLabel: "Lihat detail" }
      ]
    },
    {
      id: "certificates", type: "certificates", enabled: true, navLabel: "Certificates",
      eyebrow: "ACHIEVEMENTS", title: "Certificates", tone: "auto",
      description: "Sertifikat dan capaian yang telah diraih.",
      items: [                          // [GANTI] tiga contoh di bawah — ganti dengan sertifikat asli Anda
        { title: "(Contoh) Sertifikat Tahfidz 18 Juz", issuer: "Nama lembaga", year: "2022", image: "", link: "", linkLabel: "Lihat sertifikat" },
        { title: "(Contoh) Ijazah Madrasah 'Aliah", issuer: "Ponpes Ibnu Abbas Assalafy", year: "2019", image: "", link: "", linkLabel: "Lihat sertifikat" },
        { title: "(Contoh) Pelatihan Microsoft Office", issuer: "Nama penyelenggara", year: "2024", image: "", link: "", linkLabel: "Lihat sertifikat" }
      ]
    },
    {
      id: "skills", type: "skills", enabled: true, navLabel: "Skills",
      eyebrow: "EXPERTISE", title: "Skills & Capabilities",
      description: "Perpaduan kompetensi pendidikan, pengelolaan, dan kemampuan kerja digital.",
      skills: [                         // [CEK]
        "Hafalan 18 Juz", "Matan Tuhfatul Athfal", "Matan Baiquniah", "Manajemen Asrama", "Mengajarkan Tajwid",
        "Microsoft Office Word", "Data Management", "Problem-Solving", "Time Management"
      ],
      languagesTitle: "Languages",
      languages: [                      // [CEK] level & persen (lebar bar) adalah nilai prototipe
        { name: "English", level: "Intermediate", percent: 65 },
        { name: "Arabic", level: "Intermediate", percent: 65 }
      ]
    },
    {
      id: "contact", type: "contact", enabled: true, navLabel: "Contact",
      eyebrow: "CONTACT",
      headingLine1: "Mari terhubung dan", headingHighlight: "bertumbuh bersama.",                       // [GANTI]
      text: "Terbuka untuk percakapan profesional seputar pendidikan dan pengembangan digital.",       // [GANTI]
      whatsapp: "6287844667569",        // [GANTI] format 62xxxxxxxxxx (tanpa + dan 0 di depan). Nomor TIDAK ditampilkan di halaman.
      whatsappLabel: "Chat via WhatsApp",
      whatsappMessage: "Halo Mulya, saya menemukan portofolio Anda dan ingin berdiskusi.",
      showEmail: false,                 // true = tampilkan tombol email
      email: "",                        // [GANTI] hanya dipakai jika showEmail: true
      socials: [                        // [GANTI] platform: linkedin, instagram, github, youtube, facebook, twitter, send (Telegram), globe, link
        { platform: "linkedin", label: "LinkedIn", url: "", display: "" }
      ],
      form: {
        enabled: true, title: "Kirim pesan", button: "Kirim pesan",
        endpoint: "",                   // [GANTI] opsional: URL Formspree (https://formspree.io/f/xxxx). Kosong = pesan dikirim lewat WhatsApp
        accessKey: ""                   // opsional: access key Web3Forms (jika memakai https://api.web3forms.com/submit)
      }
    }
  ]
};
