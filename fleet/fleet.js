// Tabs of /fleet/ and its numbers, drawn from data.json, which is updated once a month.
(function () {
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  function day(iso) { var p = iso.split('-'); return +p[2] + ' ' + MONTHS[p[1] - 1]; }
  function tile(n, text) { return '<div class="tile"><b>' + n + '</b>' + text + '</div>'; }
  function draw(box, d, updated) {
    var last = d.history[d.history.length - 1];
    var h = '<div class="tiles">' +
      tile(d.counted, d.unit + ' counted') +
      (last ? tile((d.counted >= last[1] ? '+' : '') + (d.counted - last[1]), 'since ' + day(last[0])) : tile('new', 'first release in ' + d.started)) +
      tile(d.feedback, 'feedback messages') + tile(d.waiting, 'waiting for an answer') + '</div>';
    var bars = d.history.concat([[updated, d.counted]]).slice(-12);
    h += '<h3>' + d.unit.charAt(0).toUpperCase() + d.unit.slice(1) + ', month by month</h3><div class="stulp">' + bars.map(function (b) {
      return '<div><b>' + b[1] + '</b><i style="height:' + Math.round(b[1] / d.counted * 95) + 'px"></i>' + MONTHS[b[0].slice(5, 7) - 1].slice(0, 3) + '</div>';
    }).join('') + '</div>';
    var rows = Object.keys(d.versions).map(function (v) { return [v, d.versions[v]]; });
    var other = d.counted - rows.reduce(function (s, r) { return s + r[1]; }, 0);
    if (other > 0) rows.push(['Other', other]);
    var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }));
    h += '<h3>Versions in use</h3>' + rows.map(function (r) {
      return '<div class="ver"><span>' + r[0] + '</span><i style="width:' + Math.round(r[1] / max * 100) + '%"></i><span>' + r[1] + '</span></div>';
    }).join('');
    if (d.fixed.length) h += '<h3>Found in crash reports and fixed</h3><ul>' + d.fixed.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
    box.innerHTML = h;
  }
  // Tabs: the address (#tinylaser) picks the open one, so every project page can link to its own.
  var tabs = [].slice.call(document.querySelectorAll('.tabs a'));
  function show() {
    var open = tabs.filter(function (t) { return t.hash === location.hash; })[0] || tabs[0];
    tabs.forEach(function (t) {
      t.setAttribute('aria-selected', String(t === open));
      document.querySelector(t.hash).hidden = t !== open;
    });
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function (e) { e.preventDefault(); history.replaceState(null, '', t.hash); show(); });
  });
  window.addEventListener('hashchange', show);
  show();
  var boxes = document.querySelectorAll('[data-fleet]');
  boxes.forEach(function (b) { b.textContent = 'Loading the numbers...'; });
  fetch('/fleet/data.json', { cache: 'no-cache' }).then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(function (data) {
    document.getElementById('kada').textContent = 'Updated once a month. Last update: ' + day(data.updated) + ' ' + data.updated.slice(0, 4) + '.';
    boxes.forEach(function (b) { draw(b, data[b.dataset.fleet], data.updated); });
  }).catch(function () {
    boxes.forEach(function (b) { b.textContent = 'The numbers did not load. Please reload the page.'; });
  });
})();
