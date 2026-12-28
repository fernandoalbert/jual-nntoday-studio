/* Perilaku halaman utama: i18n, inquiry, dan dua overlay */
(function () {
  "use strict";

  var C = window.SITE_CONFIG || {};
  var I = window.SITE_I18N || {};
  var lang = C.lang === "id" ? "id" : "en";
  var inquiry = C.inquiry || {};
  var video = C.videoOverlay || {};
  var promo = C.sidePromo || {};

  document.documentElement.lang = lang;

  function getPath(obj, path) {
    return String(path).split(".").reduce(function (acc, key) {
      return acc == null ? undefined : acc[key];
    }, obj);
  }

  function t(section, key) {
    return getPath((I[section] || {})[lang], key);
  }

  /* Teks config yang masih sama dengan default EN ikut bahasa aktif;
     kalau bos sudah mengubahnya di config.js, teks bos yang menang. */
  function resolveText(path, configValue) {
    var defEn = getPath(I.defaults && I.defaults.en, path);
    if (configValue == null || configValue === defEn) {
      var localized = getPath(I.defaults && I.defaults[lang], path);
      return localized != null ? localized : defEn;
    }
    return configValue;
  }

  /* 1. Terapkan konfigurasi & bahasa */
  document.querySelectorAll("[data-bind], [data-bind-html]").forEach(function (el) {
    var path = el.getAttribute("data-bind") || el.getAttribute("data-bind-html");
    var raw = getPath(C, path);
    var val = el.hasAttribute("data-bind-html") ? raw : resolveText(path, raw);
    if (val == null) return;
    if (el.hasAttribute("data-bind-html")) el.innerHTML = val;
    else el.textContent = val;
    if (path === "domain") {
      document.title = val + " - " + (resolveText("tagline", C.tagline) || "Reserved For Strategic Use");
    }
  });

  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    var val = t("defaults", el.getAttribute("data-i18n"));
    if (val != null) el.textContent = val;
  });

  /* 2. Tombol Submit Inquiry: mode "namex" | "offer" | "local" */
  var btn = document.getElementById("inquiryLink");
  var btnContainer = document.getElementById("inquiry-button-container");
  var formContainer = document.getElementById("inquiry-form-container");
  var form = document.getElementById("inquiry-form");

  function loadInquiryForm() {
    if (btnContainer) btnContainer.style.display = "none";
    if (formContainer) formContainer.style.display = "block";
  }

  if (btn) {
    if (inquiry.mode === "local") {
      btn.removeAttribute("href");
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        loadInquiryForm();
      });
    } else if (inquiry.mode === "offer") {
      btn.setAttribute("href", inquiry.offerPage || "offer.html");
      btn.removeAttribute("target");
    } else {
      btn.setAttribute("href", inquiry.url || "https://namex.com/YourDomain.com");
      btn.setAttribute("target", "_blank");
    }
  }

  /* 3. AJAX submit untuk form inquiry singkat (mode "local") */
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      fd.append("domain", C.domain || "");
      fd.append("lang", lang);
      fd.append("inquiry_submit", "1");

      var mailto = inquiry.mailto || "";
      var endpoint = inquiry.endpoint || "";
      if (mailto && !endpoint) {
        var subject = "Domain Offer — " + (C.domain || "") +
          " ($" + (form.elements.offer ? form.elements.offer.value : "") + ")";
        var body = "Domain: " + (C.domain || "") + "\n" +
          "Name: " + (form.elements.name ? form.elements.name.value : "") + "\n" +
          "E-mail: " + (form.elements.email ? form.elements.email.value : "") + "\n" +
          "Offer: USD " + (form.elements.offer ? form.elements.offer.value : "") + "\n" +
          "Intended Use: " + (form.elements.intended_use ? form.elements.intended_use.value : "") + "\n";
        window.location.href = "mailto:" + mailto +
          "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        formContainer.innerHTML = '<div class="alert alert-success">' +
          (t("offer", "success")) + "</div>";
        return;
      }
      if (!endpoint) { alert(t("offer", "errNetwork")); return; }

      fetch(endpoint, { method: "POST", body: fd })
        .then(function (r) {
          if (!r.ok) throw new Error("Network error");
          return r.json();
        })
        .then(function (data) {
          if (data.success) {
            formContainer.innerHTML =
              '<div class="alert alert-success">' +
              (data.message || t("offer", "success")) +
              "</div>";
          } else {
            var errs = (data.errors || ["Unknown error"])
              .map(function (x) { return "<li>" + x + "</li>"; })
              .join("");
            var block = '<div class="alert alert-danger"><ul class="mb-0">' + errs + "</ul></div>";
            var existing = formContainer.querySelector("form");
            if (existing) {
              var div = document.createElement("div");
              div.innerHTML = block;
              formContainer.insertBefore(div, existing);
            } else {
              formContainer.innerHTML = block;
            }
          }
        })
        .catch(function () {
          alert(t("offer", "errNetwork"));
        });
    });
  }

  /* 4. Overlay video */
  var overlay = document.getElementById("overlay");
  var vEl = document.getElementById("videoElement");
  var vSource = document.getElementById("videoSource");
  var closeButton = document.getElementById("closeButton");
  var phoneLink = document.getElementById("phoneLink");
  var socialLink = document.getElementById("socialLink");

  if (video.enabled === false && overlay) overlay.style.display = "none";
  if (vEl) {
    if (video.poster) vEl.setAttribute("poster", video.poster);
    if (vSource && video.src) vSource.setAttribute("src", video.src);
  }
  if (phoneLink && video.phone) {
    phoneLink.setAttribute("href", "tel:" + video.phone.replace(/[^+\d]/g, ""));
  }
  if (socialLink && video.socialUrl) socialLink.setAttribute("href", video.socialUrl);

  if (closeButton && overlay) {
    closeButton.addEventListener("click", function () {
      if (vEl && !vEl.paused) vEl.pause();
      if (vEl) vEl.currentTime = 0;
      overlay.style.display = "none";
    });
    overlay.addEventListener("transitionend", function () {
      if (overlay.style.display === "none" && vEl) {
        vEl.pause();
        vEl.currentTime = 0;
      }
    });
  }

  /* 5. Panel promo samping */
  var promoRoot = document.getElementById("aunties-market-promo");
  var promoOverlay = document.getElementById("aunties-overlay");
  var promoClose = promoRoot && promoRoot.querySelector(".close");
  var promoReopen = promoRoot && promoRoot.querySelector(".reopen");
  var promoVisit = document.getElementById("promoVisit");
  var promoBanner = document.getElementById("promoBanner");
  var promoBannerImg = document.getElementById("promoBannerImg");

  if (promo.enabled === false && promoRoot) promoRoot.style.display = "none";
  if (promo.ctaUrl) {
    if (promoVisit) promoVisit.setAttribute("href", promo.ctaUrl);
    if (promoBanner) promoBanner.setAttribute("href", promo.ctaUrl);
  }
  if (promoBannerImg && promo.bannerUrl) promoBannerImg.setAttribute("src", promo.bannerUrl);
  if (promoBannerImg && promo.bannerAlt) promoBannerImg.setAttribute("alt", promo.bannerAlt);

  if (promoRoot && promoOverlay) {
    function dismissPromo() {
      promoOverlay.hidden = true;
      promoReopen.hidden = false;
      promoReopen.setAttribute("aria-expanded", "false");
      promoReopen.focus();
    }
    if (promoClose) promoClose.addEventListener("click", dismissPromo);
    if (promoReopen) {
      promoReopen.addEventListener("click", function () {
        promoOverlay.hidden = false;
        promoReopen.hidden = true;
        promoReopen.setAttribute("aria-expanded", "true");
        promoClose.focus();
      });
    }
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !promoOverlay.hidden) dismissPromo();
    });
  }
})();
