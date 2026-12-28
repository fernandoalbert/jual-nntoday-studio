/* Pelacak kunjungan ringan (perilaku sama seperti pulse.domainspark.ai/s.js).
   Nonaktif selama SITE_CONFIG.analytics.endpoint kosong. */
(function () {
  try {
    var C = window.SITE_CONFIG || {};
    var endpoint = C.analytics && C.analytics.endpoint;
    if (!endpoint || !navigator || navigator.webdriver) return;

    var d = document, w = window, last = "", start = Date.now();

    function send(t, x) {
      var b = JSON.stringify(Object.assign({
        t: t,
        h: location.hostname,
        p: location.pathname,
        q: location.search.slice(0, 300),
        r: t === "pv" ? d.referrer : "",
        w: w.innerWidth,
        l: navigator.language || ""
      }, x || {}));
      try {
        if (navigator.sendBeacon && navigator.sendBeacon(endpoint, new Blob([b], { type: "text/plain" }))) return;
      } catch (e) {}
      try {
        fetch(endpoint, { method: "POST", body: b, keepalive: true, mode: "no-cors" });
      } catch (e) {}
    }

    function pv() {
      if (location.href === last) return;
      if (last) send("en", { ms: Date.now() - start });
      last = location.href;
      start = Date.now();
      send("pv");
    }

    d.addEventListener("visibilitychange", function () {
      if (d.visibilityState === "hidden" && last) {
        send("en", { ms: Date.now() - start });
        start = Date.now();
      }
    });

    var ps = history.pushState;
    history.pushState = function () { ps.apply(this, arguments); pv(); };
    w.addEventListener("popstate", pv);

    d.addEventListener("click", function (e) {
      var a = e.target && e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      var u;
      try { u = new URL(a.href, location.href); } catch (x) { return; }
      if (u.protocol === "mailto:" || u.protocol === "tel:") {
        send("out", { to: u.protocol + u.pathname.split("?")[0] });
      } else if (u.hostname && u.hostname !== location.hostname) {
        send("out", { to: u.hostname + u.pathname.slice(0, 80) });
      }
    }, true);

    pv();
  } catch (e) {}
})();
