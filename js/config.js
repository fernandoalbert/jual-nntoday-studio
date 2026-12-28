/* ==========================================================
   KONFIGURASI PUSAT — ubah semua konten di file ini saja
   ========================================================== */
window.SITE_CONFIG = {
  // Bahasa UI: "id" (Indonesia) atau "en" (Inggris / replika persis gapmedia.com)
  lang: "id",

  // Domain yang DIPASANG di halaman ini (bisa diganti kalau menjual domain lain)
  domain: "nntoday.studio",
  tagline: "Reserved For Strategic Use",
  note: "We're open to qualified inquiries that align with our valuation and usage standards.",

  inquiry: {
    // "namex" = tombol mengarah ke halaman offer Namex (sama seperti gapmedia.com)
    // "offer" = pakai halaman offer.html milik sendiri (ala Namex, ada modal syarat + verifikasi)
    // "local" = tampilkan form inquiry singkat di halaman ini (diproses sub_inq.php)
    mode: "offer",

    // URL tujuan tombol "Submit Inquiry" saat mode = "namex"
    url: "https://namex.com/YourDomain.com",

    // Halaman offer internal saat mode = "offer"
    offerPage: "offer.html",

    // Endpoint AJAX (kosongkan untuk GitHub Pages / hosting statis)
    endpoint: "",

    // Untuk hosting statis (GitHub Pages): penawaran dikirim lewat e-mail ini
    mailto: "fernandodamanik968@gmail.com",

    // Opsional: alamat email penerima notifikasi saat memakai sub_inq.php di PHP hosting
    notifyEmail: ""
  },

  offer: {
    // Halaman syarat & ketentuan per bahasa
    termsUrl: { en: "terms.html", id: "terms-id.html" },

    // Verifikasi kode 4 digit seperti Namex (butuh $notifyEmail di sub_inq.php)
    verification: {
      enabled: false,
      ttlMinutes: 30
    },

    // Daftar negara yang didukung Escrow.com (ISO2)
    escrowCountries: [
      "au","at","be","ca","cl","cn","cz","dk","ee","fi","fr","de","hk","hu","ie","il",
      "it","jp","ke","lv","lu","my","mx","nl","nz","no","ph","pl","pt","sg","za","kr",
      "es","se","ch","tw","th","tr","ae","gb","us","vn","id"
    ]
  },

  // Overlay video (perilaku sama dengan gapmedia.com: X menutup, video pause & reset)
  videoOverlay: {
    enabled: true,
    src: "https://example.com/videos/your-promo.mp4",
    poster: "https://example.com/images/your-promo.jpg",
    title: "Your Promo Title",
    phone: "+1 000-000-0000",       // format tel:
    socialUrl: "https://www.tiktok.com/@yourhandle"
  },

  // Panel promo samping (tutup via X / Esc, buka lagi via tab)
  sidePromo: {
    enabled: true,
    location: "In Your City, Your Region?<span>This one's for you.</span>",
    eyebrow: "Discover",
    brand: "Your Brand",
    food: "Your Offer",
    description: "Describe your product or service here.",
    details: "Add a short supporting sentence.",
    promise: "YOUR PROMISE",
    delivery: "We Deliver!",
    ctaLabel: "Visit Your Brand",
    ctaUrl: "https://yourbrand.com",
    reopenLabel: "Your Brand",
    bannerUrl: "https://example.com/images/your-banner.jpg",
    bannerAlt: "Your promotional banner"
  },

  // Pelacak kunjungan ringan. Kosongkan endpoint untuk mematikan.
  analytics: {
    endpoint: ""
  }
};
