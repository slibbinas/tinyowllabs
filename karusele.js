// Bendra karuselė (V 2026-12-07; pagal tinymakerwifi.com herojaus galeriją), stilius - /karusele.css. Žymėjimas:
// <figure class="karusele" data-delay="0"><div class="kar-box"><div class="kar-track" tabindex="0" aria-label="...">
//   <img src="..." alt="..." data-cap-lt="..." data-cap-en="...">            - skaidrė iš vieno vaizdo
//   <div class="ekranai kar-skaidre" data-cap="..."><img ...><img ...></div>  - skaidrė iš kelių ekranų
// </div></div><figcaption class="kar-cap"></figcaption></figure>
// Vaizdas su data-light / data-dark keičiamas pagal temą (tema.js). Klasė "mini" - maža karuselė kortelėje:
// be užrašo ir rodyklių, tik taškai. Rodyklės ir taškai sukuriami čia. Sukasi ratu (kraštuose kopijos), pati
// keičiasi kas 4 s, stoja užvedus pelę, po rankinio vartymo nebesisuka. Užrašas pagal <html data-kalba> (kalba.js).
(function () {
  var h = document.documentElement;
  var tamsiOS = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
  function kalba() { return h.dataset.kalba === "en" ? "en" : "lt"; }
  function tamsu() { return h.dataset.theme === "dark" || (h.dataset.theme !== "light" && !!(tamsiOS && tamsiOS.matches)); }
  function temosVaizdai() {
    var k = tamsu() ? "dark" : "light";
    document.querySelectorAll(".karusele img[data-light]").forEach(function (x) {
      var s = x.getAttribute("data-" + k);
      if (s && x.getAttribute("src") !== s) x.setAttribute("src", s);
    });
  }
  temosVaizdai();
  new MutationObserver(temosVaizdai).observe(h, { attributes: true, attributeFilter: ["data-theme"] });
  if (tamsiOS && tamsiOS.addEventListener) tamsiOS.addEventListener("change", temosVaizdai);

  document.querySelectorAll(".karusele").forEach(function (g) {
    var t = g.querySelector(".kar-track"), box = g.querySelector(".kar-box"), cap = g.querySelector(".kar-cap");
    var im = [].slice.call(t.children), N = im.length, hold = false, man = false, cur = 0, mini = g.classList.contains("mini");
    if (N < 2) return;
    function mygt(kl, zym, txt) {
      var b = document.createElement("button");
      b.type = "button"; b.className = kl; b.setAttribute("aria-label", zym); b.innerHTML = txt;
      box.appendChild(b); return b;
    }
    var p = mini ? null : mygt("kar-btn prev", "Atgal / Previous", "&#8249;");
    var n = mini ? null : mygt("kar-btn next", "Pirmyn / Next", "&#8250;");
    var dd = document.createElement("div"); dd.className = "kar-dots"; box.appendChild(dd);
    var d = im.map(function (x, j) {
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", String(j + 1));
      dd.appendChild(b); return b;
    });
    function kopija(x) {
      var y = x.cloneNode(true);
      y.setAttribute("aria-hidden", "true");
      [y].concat([].slice.call(y.querySelectorAll("img"))).forEach(function (z) {
        if (z.tagName === "IMG") { z.removeAttribute("loading"); z.alt = ""; }
      });
      return y;
    }
    t.insertBefore(kopija(im[N - 1]), im[0]); t.appendChild(kopija(im[0]));
    function W() { return t.clientWidth || 1; }
    function pos() { return Math.round(t.scrollLeft / W()); }
    function jump(q) {
      t.style.scrollSnapType = "none"; t.style.scrollBehavior = "auto";
      t.scrollLeft = q * W(); void t.offsetWidth;
      t.style.scrollSnapType = ""; t.style.scrollBehavior = "";
    }
    function rodykUzrasa() {
      if (!cap) return;
      var x = im[cur];
      cap.textContent = x.getAttribute("data-cap-" + kalba()) || x.getAttribute("data-cap") || "";
    }
    function s(k) { cur = k; d.forEach(function (x, j) { x.classList.toggle("on", j === k); }); rodykUzrasa(); }
    function settle() { var q = pos(); if (q === 0) { jump(N); q = N; } else if (q === N + 1) { jump(1); q = 1; } s(q - 1); }
    function go(k) { s(((k % N) + N) % N); t.scrollTo({ left: (k + 1) * W(), behavior: "smooth" }); }
    function user(k) { man = true; go(k); }
    if (p) p.onclick = function () { user(cur - 1); };
    if (n) n.onclick = function () { user(cur + 1); };
    d.forEach(function (x, j) { x.onclick = function (e) { e.preventDefault(); user(j); }; });
    t.addEventListener("scroll", function () { clearTimeout(t._u); t._u = setTimeout(settle, 120); });
    t.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") user(cur - 1); if (e.key === "ArrowRight") user(cur + 1); });
    // Dydis keičiasi ir tada, kai paslėpta karuselė (kitos kalbos blokas) pasirodo
    if (window.ResizeObserver) new ResizeObserver(function () { jump(cur + 1); }).observe(t);
    else window.addEventListener("resize", function () { jump(cur + 1); });
    g.addEventListener("mouseenter", function () { hold = true; });
    g.addEventListener("mouseleave", function () { hold = false; });
    t.addEventListener("touchstart", function () {
      man = true; box.classList.add("touch");
      clearTimeout(box._h); box._h = setTimeout(function () { box.classList.remove("touch"); }, 2500);
    }, { passive: true });
    new MutationObserver(rodykUzrasa).observe(h, { attributes: true, attributeFilter: ["data-kalba"] });
    jump(1); s(0);
    requestAnimationFrame(function () { jump(cur + 1); });
    window.addEventListener("load", function () { jump(cur + 1); });
    var rm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!rm) setTimeout(function () {
      setInterval(function () { if (!hold && !man && !document.hidden) go(cur + 1); }, 4000);
    }, +(g.dataset.delay || 0));
  });
})();
