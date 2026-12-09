// Keranjang catering + checkout WhatsApp Tranxquill
(function () {
  var MIN = 30, KEY = 'txq-cart', WA = '628111889478';
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fmt = function (n) { return 'Rp' + n.toLocaleString('id-ID'); };
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { cart = {}; }
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };

  var menu = [];
  document.querySelectorAll('[data-menu-card]').forEach(function (card) {
    var name = card.querySelector('[data-name]').textContent.trim();
    var digits = (card.querySelector('[data-price]').textContent.match(/\d/g) || []).join('');
    var item = { id: name, name: name, price: digits ? parseInt(digits, 10) : null, card: card };
    var link = card.querySelector('[data-wa]');
    var box = document.createElement('div');
    box.className = 'qty-box';
    link.replaceWith(box);
    item.box = box;
    menu.push(item);
  });
  var byId = {}; menu.forEach(function (m) { byId[m.id] = m; });
  Object.keys(cart).forEach(function (k) { if (!byId[k] || !(cart[k] > 0)) delete cart[k]; });

  function setQty(id, q) {
    q = Math.max(0, Math.min(999, Math.floor(Number(q) || 0)));
    if (q > 0) cart[id] = q; else delete cart[id];
    save(); render();
  }

  function stepper(item, q, cls) {
    var wrap = document.createElement('div');
    wrap.className = 'stepper' + (cls ? ' ' + cls : '');
    var minus = document.createElement('button');
    minus.type = 'button'; minus.textContent = '−'; minus.setAttribute('aria-label', 'Kurangi ' + item.name);
    minus.onclick = function () { setQty(item.id, q - 1); };
    var input = document.createElement('input');
    input.type = 'number'; input.min = '0'; input.inputMode = 'numeric'; input.value = q;
    input.setAttribute('aria-label', 'Jumlah porsi ' + item.name);
    input.onchange = function () { setQty(item.id, input.value); };
    var plus = document.createElement('button');
    plus.type = 'button'; plus.textContent = '+'; plus.setAttribute('aria-label', 'Tambah ' + item.name);
    plus.onclick = function () { setQty(item.id, q + 1); };
    wrap.append(minus, input, plus);
    return wrap;
  }

  var $ = function (id) { return document.getElementById(id); };
  var dlg = $('cartDialog');

  function render() {
    var porsi = 0, total = 0, pending = false;
    menu.forEach(function (m) {
      var q = cart[m.id] || 0;
      porsi += q;
      if (q && m.price) total += q * m.price;
      if (q && !m.price) pending = true;
      m.box.innerHTML = '';
      if (q) { m.box.appendChild(stepper(m, q)); }
      else {
        var add = document.createElement('button');
        add.type = 'button'; add.className = 'btn add-btn'; add.textContent = 'Tambah';
        add.setAttribute('aria-label', 'Tambah ' + m.name + ' ke keranjang');
        add.onclick = function () { setQty(m.id, 1); };
        m.box.appendChild(add);
      }
    });
    var left = Math.max(0, MIN - porsi);
    document.body.classList.toggle('has-cart', porsi > 0);
    $('cartBar').hidden = porsi === 0;
    if (render.last !== undefined && render.last !== porsi && porsi > 0 && !calm) {
      var cc = document.querySelector('.cb-count'); cc.classList.remove('bump'); void cc.offsetWidth; cc.classList.add('bump');
    }
    render.last = porsi;
    $('cbPorsi').textContent = porsi;
    $('cbSub').textContent = 'Kurang ' + left + ' porsi lagi';
    $('cbSub').hidden = !left;
    $('cbTotal').textContent = total ? fmt(total) : (pending ? 'Harga menyusul' : fmt(0));
    $('cpText').textContent = porsi + ' dari minimal ' + MIN + ' porsi';
    $('cpFill').style.width = Math.min(100, porsi / MIN * 100) + '%';
    $('cfPorsi').textContent = porsi;
    $('cfTotal').textContent = fmt(total) + (pending ? ' +' : '');
    $('cfNote').hidden = !pending;
    $('cfWarn').hidden = !left;
    $('cfWarn').textContent = 'Tambah ' + left + ' porsi lagi untuk memesan catering.';
    $('cartSend').disabled = porsi < MIN;
    $('cartEmpty').hidden = porsi > 0; $('cartClear').hidden = porsi === 0;

    var list = $('cartList'); list.innerHTML = '';
    menu.forEach(function (m) {
      var q = cart[m.id]; if (!q) return;
      var li = document.createElement('li');
      var info = document.createElement('div'); info.className = 'ci-info';
      var nm = document.createElement('strong'); nm.textContent = m.name;
      var pr = document.createElement('span');
      pr.textContent = m.price ? fmt(m.price) + ' × ' + q + ' = ' + fmt(m.price * q) : 'Harga menyusul';
      info.append(nm, pr);
      li.append(info, stepper(m, q, 'small'));
      list.appendChild(li);
    });
  }

  function closeCart() {
    if (!dlg.open || dlg.classList.contains('closing')) return;
    if (calm) { dlg.close(); return; }
    dlg.classList.add('closing');
    var done = false, finish = function () { if (done) return; done = true; dlg.classList.remove('closing'); dlg.close(); };
    dlg.addEventListener('animationend', function h(e) { if (e.target !== dlg) return; dlg.removeEventListener('animationend', h); finish(); });
    setTimeout(finish, 400);
  }
  $('cartOpen').onclick = function () { dlg.classList.remove('closing'); dlg.showModal(); };
  $('cartClose').onclick = closeCart;
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeCart(); });
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); closeCart(); });
  $('cartClear').onclick = function () { cart = {}; save(); render(); };
  var FKEY = 'txq-form', form = $('cartForm');
  var fields = { nama: $('fNama'), tanggal: $('fTanggal'), jam: $('fJam'), alamat: $('fAlamat'), catatan: $('fCatatan') };
  (function () { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); fields.tanggal.min = d.toISOString().slice(0, 10); })();
  try {
    var saved = JSON.parse(localStorage.getItem(FKEY)) || {};
    Object.keys(fields).forEach(function (k) { if (saved[k]) fields[k].value = saved[k]; });
    if (saved.ambil) form.querySelectorAll('input[name=ambil]').forEach(function (r) { r.checked = r.value === saved.ambil; });
    if (saved.loc && window.txqLokasi) window.txqLokasi.set(saved.loc, true);
  } catch (e) {}
  var ambil = function () { return form.querySelector('input[name=ambil]:checked').value; };
  var saveForm = function () {
    var o = { ambil: ambil() }; Object.keys(fields).forEach(function (k) { o[k] = fields[k].value; });
    o.loc = window.txqLokasi ? window.txqLokasi.get() : null;
    try { localStorage.setItem(FKEY, JSON.stringify(o)); } catch (e) {}
  };
  var syncAmbil = function () {
    var antar = ambil() === 'Diantar';
    $('alamatWrap').hidden = !antar; $('pickupNote').hidden = antar;
    if (!antar) setErr('alamat', false);
  };
  var errId = { nama: 'eNama', tanggal: 'eTanggal', jam: 'eJam', alamat: 'eAlamat' };
  function setErr(k, on) {
    $(errId[k]).hidden = !on;
    if (on) { fields[k].setAttribute('aria-invalid', 'true'); fields[k].setAttribute('aria-describedby', errId[k]); }
    else { fields[k].removeAttribute('aria-invalid'); fields[k].removeAttribute('aria-describedby'); }
  }
  function invalid(k) {
    if (k === 'alamat' && ambil() !== 'Diantar') return false;
    return !fields[k].value.trim();
  }
  Object.keys(errId).forEach(function (k) {
    fields[k].addEventListener('blur', function () { setErr(k, invalid(k)); });
    fields[k].addEventListener('input', function () { if (!invalid(k)) setErr(k, false); });
  });
  if (window.txqLokasi) window.txqLokasi.onChange(saveForm);
  form.addEventListener('input', saveForm);
  form.addEventListener('change', function () { syncAmbil(); saveForm(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  syncAmbil();

  var tglLabel = function (v) {
    var p = v.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };

  $('cartSend').onclick = function () {
    var bad = Object.keys(errId).filter(invalid);
    Object.keys(errId).forEach(function (k) { setErr(k, bad.indexOf(k) > -1); });
    if (bad.length) { fields[bad[0]].focus(); fields[bad[0]].scrollIntoView({ block: 'center' }); return; }
    var W = 28, num = function (n) { return n.toLocaleString('id-ID'); };
    var row = function (l, r) { var sp = W - l.length - r.length; return l + (sp > 0 ? Array(sp + 1).join(' ') : ' ') + r; };
    var wrap = function (t) {
      var out = [], line = '';
      t.split(' ').forEach(function (w) {
        if ((line + ' ' + w).trim().length > W) { if (line) out.push(line); line = w; }
        else line = (line + ' ' + w).trim();
      });
      if (line) out.push(line);
      return out;
    };
    var hr = Array(W + 1).join('-'), body = ['TRANXQUILL - CATERING', hr], porsi = 0, total = 0, pending = false;
    menu.forEach(function (m) {
      var q = cart[m.id]; if (!q) return;
      porsi += q;
      body = body.concat(wrap(m.name));
      if (m.price) { total += q * m.price; body.push(row(' ' + q + ' x ' + num(m.price), num(q * m.price))); }
      else { pending = true; body.push(row(' ' + q + ' porsi', 'menyusul')); }
    });
    body.push(hr, row('TOTAL ' + porsi + ' porsi', num(total)));
    if (pending) body.push('+ harga menyusul');
    var antar = ambil() === 'Diantar';
    var data = ['*Data pemesanan*',
      'Nama: ' + fields.nama.value.trim(),
      'Tanggal: ' + tglLabel(fields.tanggal.value),
      'Jam: ' + fields.jam.value.replace(':', '.'),
      'Pengambilan: ' + ambil()];
    if (antar) {
      data.push('Alamat: ' + fields.alamat.value.trim().replace(/\s*\n\s*/g, ', '));
      var pin = window.txqLokasi && window.txqLokasi.link();
      if (pin) data.push('Lokasi: ' + pin);
    }
    if (fields.catatan.value.trim()) data.push('Catatan: ' + fields.catatan.value.trim());
    var msg = ['Halo Tranxquill, berikut pesanan catering saya:', '```', body.join('\n'), '```', ''].concat(data).join('\n');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  };

  render();
})();
