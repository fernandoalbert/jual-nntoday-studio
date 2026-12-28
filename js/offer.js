/* Halaman OFFER SUBMISSION ala Namex:
   validasi -> modal konfirmasi + syarat -> kirim -> opsional verifikasi 4 digit */
(function () {
  "use strict";

  var C = window.SITE_CONFIG || {};
  var I = window.SITE_I18N || {};
  var lang = C.lang === "id" ? "id" : "en";
  var t = function (key) {
    return (I.offer && I.offer[lang] && I.offer[lang][key]) ||
           (I.offer && I.offer.en && I.offer.en[key]) || key;
  };

  document.documentElement.lang = lang;
  document.title = t("panelTitle") + " — " + (C.domain || "YourDomain.com");

  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  document.querySelectorAll('[data-bind="domain"]').forEach(function (el) {
    el.textContent = C.domain || "YourDomain.com";
  });

  var form = document.getElementById("mainform");
  var stepArea = document.getElementById("step-area");
  var toast = document.getElementById("toast");
  var modal = document.getElementById("terms_modal");
  var modalTitle = document.getElementById("modalTitle");
  var termsContent = document.getElementById("termsContent");
  var offerInWords = document.getElementById("offerInWords");
  var agreedBtn = document.getElementById("agreed_btn");
  var cancelBtn = document.getElementById("cancel_btn");
  var modalX = document.getElementById("modalX");
  var warning = document.getElementById("paymentmethod-warning");
  var dialSelect = document.getElementById("dialcode");
  var escrowRadio = document.querySelector('input[name="payment"][value="escrow.com"]');
  var wireRadio = document.querySelector('input[name="payment"][value="wire"]');

  var countries = [
    { iso: "us", dial: "1",  label: "US +1" },
    { iso: "ca", dial: "1",  label: "CA +1" },
    { iso: "id", dial: "62", label: "ID +62" },
    { iso: "gb", dial: "44", label: "UK +44" },
    { iso: "au", dial: "61", label: "AU +61" },
    { iso: "sg", dial: "65", label: "SG +65" },
    { iso: "my", dial: "60", label: "MY +60" },
    { iso: "de", dial: "49", label: "DE +49" },
    { iso: "nl", dial: "31", label: "NL +31" },
    { iso: "fr", dial: "33", label: "FR +33" },
    { iso: "jp", dial: "81", label: "JP +81" },
    { iso: "in", dial: "91", label: "IN +91" },
    { iso: "ae", dial: "971", label: "AE +971" },
    { iso: "",   dial: "",   label: "Other" }
  ];

  countries.forEach(function (c) {
    var opt = document.createElement("option");
    opt.value = c.iso;
    opt.dataset.dial = c.dial;
    opt.textContent = c.label;
    dialSelect.appendChild(opt);
  });

  function selectedCountry() {
    return countries.find(function (c) { return c.iso === dialSelect.value; }) || { iso: "", dial: "" };
  }

  function updatePaymentOptions() {
    var c = selectedCountry();
    var supported = (C.offer && C.offer.escrowCountries || []).indexOf(c.iso) !== -1;
    if (escrowRadio) {
      escrowRadio.disabled = !supported;
      if (!supported) escrowRadio.checked = false;
    }
    if (!supported && wireRadio) wireRadio.checked = true;
    if (warning) warning.textContent = supported ? "" : t("escrowUnsupported");
  }
  dialSelect.addEventListener("change", updatePaymentOptions);
  updatePaymentOptions();

  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 4500);
  }

  function clearErrors() {
    document.querySelectorAll(".form-error").forEach(function (el) {
      el.classList.remove("form-error");
      el.removeAttribute("readonly");
    });
  }

  function markError(name, msg) {
    var el = form.querySelector('[name="' + name + '"]');
    if (el) { el.classList.add("form-error"); el.focus(); }
    showToast(msg);
  }

  form.querySelectorAll("input").forEach(function (el) {
    el.addEventListener("input", function () { el.classList.remove("form-error"); });
  });

  /* Terjemahkan angka ke kata (maks. 999.999.999) */
  var EN_ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
    "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen",
    "eighteen", "nineteen"];
  var EN_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  var ID_ONES = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan",
    "sepuluh", "sebelas"];
  var ID_TENS = ["", "", "dua puluh", "tiga puluh", "empat puluh", "lima puluh", "enam puluh",
    "tujuh puluh", "delapan puluh", "sembilan puluh"];

  function under1000EN(x) {
    var out = "";
    if (x >= 100) {
      out += EN_ONES[Math.floor(x / 100)] + " hundred";
      x %= 100;
      if (x) out += " ";
    }
    if (x >= 20) {
      out += EN_TENS[Math.floor(x / 20)];
      x %= 20;
      if (x) out += "-";
    }
    if (x > 0) out += EN_ONES[x];
    return out;
  }
  function under1000ID(x) {
    var out = "";
    if (x >= 100) {
      out += (x === 100 ? "seratus" : ID_ONES[Math.floor(x / 100)] + " ratus");
      x %= 100;
      if (x) out += " ";
    }
    if (x >= 20) {
      out += ID_TENS[Math.floor(x / 20)];
      x %= 20;
      if (x) out += " ";
    }
    if (x >= 12) out += ID_ONES[x - 10] + " belas";
    else if (x >= 1) out += ID_ONES[x];
    return out.trim();
  }
  function numberToWords(n) {
    n = parseInt(n, 10) || 0;
    if (lang === "id") {
      if (n === 0) return "nol";
      var out = "", mm = Math.floor(n / 1000000), rr = n % 1000000;
      if (mm) { out += (mm === 1 ? "satu juta" : under1000ID(mm) + " juta"); if (rr) out += " "; }
      var th = Math.floor(rr / 1000), rest = rr % 1000;
      if (th) { out += (th === 1 ? "seribu" : under1000ID(th) + " ribu"); if (rest) out += " "; }
      if (rest) out += under1000ID(rest);
      return out.trim();
    }
    if (n === 0) return "zero";
    var parts = [];
    var b = Math.floor(n / 1000000000), m = Math.floor((n % 1000000000) / 1000000),
        k = Math.floor((n % 1000000) / 1000), r = n % 1000;
    if (b) parts.push(under1000EN(b) + " billion");
    if (m) parts.push(under1000EN(m) + " million");
    if (k) parts.push(under1000EN(k) + " thousand");
    if (r) parts.push(under1000EN(r));
    return parts.join(" ");
  }

  function validateForm() {
    clearErrors();
    var fields = ["firstname", "lastname", "company", "offer", "email", "phone", "notes"];
    for (var i = 0; i < fields.length; i++) {
      var name = fields[i];
      var el = form.querySelector('[name="' + name + '"]');
      if (!el.value.trim()) { markError(name, name + " " + t("errRequired")); return false; }
    }
    var offerVal = form.offer.value.trim();
    if (!/^\d+$/.test(offerVal) || parseInt(offerVal, 10) < 1) {
      markError("offer", t("errOffer")); return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value.trim())) {
      markError("email", "email " + t("errRequired")); return false;
    }
    var phoneDigits = form.phone.value.replace(/\D/g, "");
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      markError("phone", t("errPhone")); return false;
    }
    var notes = form.notes.value.trim();
    if (notes.length < 20 || notes.length > 100) {
      markError("notes", t("errIntended")); return false;
    }
    form.offer.value = String(parseInt(offerVal, 10));
    return true;
  }

  function buildPayload(action) {
    var c = selectedCountry();
    var fd = new FormData(form);
    fd.append("country_iso", c.iso);
    fd.append("dial_code", c.dial);
    fd.append("intlnumber", c.dial + form.phone.value.replace(/\D/g, ""));
    fd.append("domain", C.domain || "");
    fd.append("lang", lang);
    fd.append("action", action);
    return fd;
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  function openModal() {
    modalTitle.textContent = t("confirmTitle");
    offerInWords.textContent = numberToWords(form.offer.value) + " " + t("usdWords");
    termsContent.textContent = "Loading...";
    modal.hidden = false;
    document.body.style.overflow = "hidden";

    var termsUrl = (C.offer && C.offer.termsUrl && C.offer.termsUrl[lang]) || "terms.html";
    fetch(termsUrl)
      .then(function (r) { return r.text(); })
      .then(function (html) { termsContent.innerHTML = html; })
      .catch(function () { termsContent.textContent = "Terms unavailable."; });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (validateForm()) openModal();
  });
  cancelBtn.addEventListener("click", closeModal);
  modalX.addEventListener("click", closeModal);

  agreedBtn.addEventListener("click", function () {
    agreedBtn.disabled = true;
    agreedBtn.textContent = t("loading");

    var endpoint = (C.inquiry && C.inquiry.endpoint) || "";
    var mailto = (C.inquiry && C.inquiry.mailto) || "";

    /* Hosting statis (GitHub Pages): kirim penawaran lewat aplikasi e-mail */
    if (mailto && !endpoint) {
      closeModal();
      agreedBtn.disabled = false;
      agreedBtn.textContent = t("confirmButton");
      var subject = "Domain Offer — " + (C.domain || "YourDomain.com") + " ($" + form.offer.value + ")";
      var body =
        "Domain: " + (C.domain || "") + "\n" +
        "Name: " + form.firstname.value + " " + form.lastname.value + "\n" +
        "Company: " + form.company.value + "\n" +
        "Offer: USD " + form.offer.value + "\n" +
        "E-mail: " + form.email.value + "\n" +
        "Phone: +" + selectedCountry().dial + " " + form.phone.value + "\n" +
        "Payment: " + form.querySelector('input[name="payment"]:checked').value + "\n" +
        "Intended Use: " + form.notes.value + "\n";
      window.location.href = "mailto:" + mailto +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);
      stepArea.innerHTML = '<div class="alert alert-success">' + t("success") + "</div>" +
        '<p style="text-align:center"><a class="back-link" href="index.html">' + t("backHome") + "</a></p>";
      return;
    }
    if (!endpoint) {
      agreedBtn.disabled = false;
      agreedBtn.textContent = t("confirmButton");
      closeModal();
      showToast(t("errNetwork"));
      return;
    }

    fetch(endpoint, {
      method: "POST",
      body: buildPayload("validate")
    })
      .then(function (r) {
        if (!r.ok) throw new Error("Network error");
        return r.json();
      })
      .then(function (json) {
        agreedBtn.disabled = false;
        agreedBtn.textContent = t("confirmButton");
        if (json.status === 0) {
          closeModal();
          if (json.redirect) { window.location.replace(json.redirect); return; }
          if (json.form) {
            stepArea.innerHTML = json.form;
            bindVerificationForm();
          }
        } else {
          closeModal();
          var firstMsg = "";
          Object.keys(json.errorfields || {}).forEach(function (k) {
            var msg = json.errorfields[k];
            if (!firstMsg) firstMsg = msg;
            var el = form.querySelector('[name="' + k + '"]');
            if (el) el.classList.add("form-error");
          });
          showToast(firstMsg || json.message || t("errNetwork"));
        }
      })
      .catch(function () {
        agreedBtn.disabled = false;
        agreedBtn.textContent = t("confirmButton");
        closeModal();
        showToast(t("errNetwork"));
      });
  });

  function bindVerificationForm() {
    var vForm = document.getElementById("vf-form");
    if (!vForm) return;
    vForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var code = vForm.querySelector('[name="sc"]').value.trim();
      if (!/^\d{4}$/.test(code)) { showToast(t("codeError")); return; }
      var fd = new FormData(vForm);
      fd.append("action", "verify");
      fd.append("lang", lang);

      fetch(C.inquiry && C.inquiry.endpoint || "sub_inq.php", { method: "POST", body: fd })
        .then(function (r) { return r.json(); })
        .then(function (json) {
          if (json.error === 0) {
            if (json.redirUrl) { window.location.replace(json.redirUrl); return; }
            stepArea.innerHTML = '<div class="alert alert-success">' + (json.message || t("success")) + "</div>";
          } else {
            showToast(json.message || t("errInvalidCode"));
          }
        })
        .catch(function () { showToast(t("errNetwork")); });
    });
  }

  if (new URLSearchParams(location.search).get("sent") === "1") {
    stepArea.innerHTML = '<div class="alert alert-success">' + t("sentBanner") + "</div>" +
      '<p style="text-align:center"><a class="back-link" href="index.html">' + t("backHome") + "</a></p>";
  }
})();
