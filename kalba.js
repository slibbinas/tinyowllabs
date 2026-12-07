// Kalbos perjungiklis (LT / EN) puslapiams su blokais .k-lt ir .k-en; numatyta lietuvių (V 2026-12-07).
// Pasirinkimas localStorage "kalba", adresu ?lang=lt|en. Pavadinimas iš <html data-title-lt / data-title-en>.
(function () {
  var h = document.documentElement, mygtukai = document.querySelectorAll(".kalba button");
  function rodyk(k) {
    h.dataset.kalba = k;
    h.lang = k;
    var t = h.getAttribute("data-title-" + k);
    if (t) document.title = t;
    mygtukai.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.k === k); });
  }
  var k = "lt";
  try {
    var q = new URLSearchParams(location.search).get("lang");
    if (q === "lt" || q === "en") localStorage.setItem("kalba", q);
    k = localStorage.getItem("kalba") === "en" ? "en" : "lt";
  } catch (e) {}
  rodyk(k);
  mygtukai.forEach(function (b) {
    b.addEventListener("click", function () {
      try { localStorage.setItem("kalba", b.dataset.k); } catch (e) {}
      rodyk(b.dataset.k);
    });
  });
})();
