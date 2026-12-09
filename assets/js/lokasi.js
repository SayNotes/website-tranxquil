// Pemilih lokasi di peta untuk checkout (Leaflet + OpenStreetMap, tanpa API key).
// Hasilnya berupa link Google Maps yang ikut dikirim di pesan WhatsApp.
// Dipakai assets/js/app.js lewat window.txqLokasi.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var dlg = $('mapDialog');
  if (!dlg) return;

  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var START = { lat: -6.2337, lng: 106.8497, zoom: 14 };   // sekitar Tebet, Jakarta Selatan
  var VENDOR = 'assets/vendor/leaflet/';
  var pick = null, listeners = [];

  function valid(p) {
    return p && isFinite(p.lat) && isFinite(p.lng) && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180;
  }
  function link(p) {
    p = p || pick;
    return valid(p) ? 'https://www.google.com/maps?q=' + p.lat.toFixed(6) + ',' + p.lng.toFixed(6) : '';
  }
  function showPick() {
    var has = !!pick;
    $('lokasiChosen').hidden = !has;
    $('lokasiHint').hidden = has;
    $('lokasiOpen').hidden = has;
    if (has) $('lokasiLink').href = link();
  }
  function set(p, silent) {
    pick = valid(p) ? { lat: +p.lat, lng: +p.lng } : null;
    showPick();
    if (!silent) listeners.forEach(function (f) { f(pick); });
  }
  window.txqLokasi = {
    get: function () { return pick; },
    set: set,
    link: link,
    onChange: function (f) { listeners.push(f); }
  };
  showPick();

  // ---- Leaflet dimuat hanya saat peta dibuka ----
  var leafletReady = null;
  function loadLeaflet() {
    if (window.L) return Promise.resolve();
    if (leafletReady) return leafletReady;
    leafletReady = new Promise(function (ok, fail) {
      var css = document.createElement('link');
      css.rel = 'stylesheet'; css.href = VENDOR + 'leaflet.css';
      document.head.appendChild(css);
      var js = document.createElement('script');
      js.src = VENDOR + 'leaflet.js';
      js.onload = ok;
      js.onerror = function () { leafletReady = null; fail(new Error('leaflet')); };
      document.head.appendChild(js);
    });
    return leafletReady;
  }

  var map = null, status = $('mapStatus'), confirmBtn = $('mapConfirm');
  var DEFAULT_MSG = 'Geser peta sampai pin berada tepat di lokasi pengantaran.';
  function say(t) { status.textContent = t || DEFAULT_MSG; }

  function initMap() {
    if (map) return;
    map = L.map('mapCanvas', { zoomControl: true, attributionControl: true, tap: true });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(map);
    map.on('movestart', function () { $('mapPin').style.transform = 'translateY(-8px)'; });
    map.on('moveend', function () { $('mapPin').style.transform = ''; });
    map.on('zoomend', function () {
      var far = map.getZoom() < 12;
      confirmBtn.disabled = far;
      say(far ? 'Perbesar peta dulu supaya titiknya akurat.' : '');
    });
  }

  function startView() {
    if (pick) map.setView([pick.lat, pick.lng], 17, { animate: false });
    else map.setView([START.lat, START.lng], START.zoom, { animate: false });
    confirmBtn.disabled = false;
  }

  // ---- buka & tutup dialog (animasi sama dengan keranjang) ----
  function closeMap() {
    if (!dlg.open || dlg.classList.contains('closing')) return;
    hideResults();
    if (calm) { dlg.close(); return; }
    dlg.classList.add('closing');
    var done = false, finish = function () { if (done) return; done = true; dlg.classList.remove('closing'); dlg.close(); };
    dlg.addEventListener('animationend', function h(e) { if (e.target !== dlg) return; dlg.removeEventListener('animationend', h); finish(); });
    setTimeout(finish, 400);
  }
  var opener = null;
  function openMap(from) {
    opener = from || null;
    dlg.classList.remove('closing');
    dlg.showModal();
    say();
    loadLeaflet().then(function () {
      initMap();
      startView();
      map.invalidateSize();
      setTimeout(function () { if (map) map.invalidateSize(); }, 380);   // setelah animasi dialog selesai
    }).catch(function () {
      say('Peta belum bisa dimuat. Periksa koneksi internet lalu coba lagi, atau tulis alamat saja.');
      confirmBtn.disabled = true;
    });
  }
  dlg.addEventListener('close', function () { if (opener && opener.isConnected && !opener.hidden) opener.focus(); });
  $('lokasiOpen').onclick = function () { openMap(this); };
  $('lokasiUbah').onclick = function () { openMap(this); };
  $('lokasiHapus').onclick = function () { set(null); $('lokasiOpen').focus(); };
  $('mapClose').onclick = closeMap;
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeMap(); });
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); closeMap(); });

  confirmBtn.onclick = function () {
    if (!map) return;
    var c = map.getCenter();
    set({ lat: c.lat, lng: c.lng });
    closeMap();
  };

  // ---- cari alamat (Nominatim / OpenStreetMap) ----
  var results = $('mapResults'), searchCtl = null;
  function hideResults() { results.hidden = true; results.innerHTML = ''; }
  function showResults(items) {
    results.innerHTML = '';
    items.forEach(function (it) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'block min-h-11 w-full cursor-pointer rounded-lg border-0 bg-transparent px-3 py-2 text-left text-[14px] leading-snug text-txq-ink hover:bg-txq-sand focus-visible:bg-txq-sand';
      b.textContent = it.display_name;
      b.onclick = function () {
        hideResults();
        map.setView([+it.lat, +it.lon], 17, { animate: !calm });
        say('Geser sedikit peta kalau pin belum pas, lalu pilih "Pakai lokasi ini".');
      };
      li.appendChild(b); results.appendChild(li);
    });
    results.hidden = !items.length;
  }
  $('mapSearch').addEventListener('submit', function (e) {
    e.preventDefault();
    var q = $('mapQuery').value.trim();
    if (!q || !map) return;
    if (searchCtl) searchCtl.abort();
    searchCtl = typeof AbortController === 'function' ? new AbortController() : null;
    hideResults(); say('Mencari…');
    var url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=id&accept-language=id' +
      '&viewbox=106.55,-5.95,107.25,-6.55&q=' + encodeURIComponent(q);
    fetch(url, searchCtl ? { signal: searchCtl.signal } : undefined)
      .then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); })
      .then(function (items) {
        if (!items.length) { say('Alamat tidak ketemu. Coba kata kunci lain, atau geser peta secara manual.'); return; }
        say('Pilih salah satu hasil di bawah kolom pencarian.');
        showResults(items);
      })
      .catch(function (err) {
        if (err && err.name === 'AbortError') return;
        say('Pencarian sedang tidak bisa dipakai. Geser peta secara manual ya.');
      });
  });
  $('mapQuery').addEventListener('input', function () { if (!this.value) hideResults(); });

  // ---- pakai lokasi perangkat ----
  $('mapLocate').onclick = function () {
    if (!map) return;
    if (!navigator.geolocation) { say('Browser ini belum mendukung lokasi otomatis. Geser peta secara manual ya.'); return; }
    say('Mencari lokasimu…');
    navigator.geolocation.getCurrentPosition(function (pos) {
      map.setView([pos.coords.latitude, pos.coords.longitude], 17, { animate: !calm });
      say('Lokasimu ditemukan. Geser sedikit kalau pin belum pas.');
    }, function (err) {
      say(err && err.code === 1
        ? 'Izin lokasi belum diberikan. Aktifkan di pengaturan browser, atau cari alamat dan geser peta manual.'
        : 'Lokasimu belum bisa ditemukan. Coba cari alamat atau geser peta secara manual.');
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  };
})();
