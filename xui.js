/* ============================================================
   2) كود QR على شاشة «تم حفظ هديتك»
   3) سطر صغير في صفحة البداية بعدد الهدايا
   الكود بيتولد جوه المتصفح من اللينك نفسه، فاللينك (ومفتاحه)
   مش بيتبعت لأي خدمة تانية.
   ============================================================ */
(function () {
  'use strict';
  var D = document;
  var XG = window.XG = window.XG || {};
  var el = XG.el, mk = XG.mk;

  /* ---------- QR ---------- */
  function hideQR() { var b = el('xQr'); if (b) b.hidden = true; }

  function drawQR(url) {
    var box = el('xQr'), cv = el('xQrCv');
    if (!box || !cv) return;
    if (!url || !window.XQR) { box.hidden = true; return; }
    try {
      var r = XQR.encode(String(url)), n = r.size, total = n + 8;
      var maxCss = Math.min(268, Math.max(168, (window.innerWidth || 390) - 104));
      var m = Math.max(2, Math.floor(maxCss / total));
      var css = total * m, px = m * 2, x, y;
      cv.width = css * 2; cv.height = css * 2;
      cv.style.width = css + 'px'; cv.style.height = css + 'px';
      var g = cv.getContext('2d');
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, css * 2, css * 2);
      g.fillStyle = '#160b12';
      for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (r.modules[y][x]) g.fillRect((x + 4) * px, (y + 4) * px, px, px);
      box.hidden = false;
    } catch (e) { box.hidden = true; }
  }

  function buildShareBits() {
    var mbox = D.querySelector('#shareModal .mbox');
    if (!mbox || el('xQr')) return;
    var qr = mk('div', 'xqr'); qr.id = 'xQr'; qr.hidden = true;
    qr.innerHTML = '<div class="xqbox"><canvas id="xQrCv"></canvas></div><p>صوّر الكود ده بكاميرا الموبايل وهتفتح الهدية على طول</p>';
    var anchor = D.querySelector('#shareModal .sendline') || D.querySelector('#shareModal .linkbox');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(qr, anchor.nextSibling);

    var edit = mk('button', 'rlink');
    edit.type = 'button'; edit.id = 'xEditLink';
    edit.textContent = 'غلطت في حاجة؟ عدّل الهدية';
    var mine = el('myGiftsFromShare');
    if (mine && mine.parentNode) mine.parentNode.insertBefore(edit, mine);
    else mbox.appendChild(edit);
    edit.addEventListener('click', function () {
      var link = (el('shareUrl') || {}).value || '';
      var L = XG.parseLink ? XG.parseLink(link) : null;
      if (!L) return;
      var d = null; try { d = JSON.parse(localStorage.getItem('giftsite_v1')); } catch (e) { }
      if (!d) return;
      var pw = ''; try { pw = localStorage.getItem('giftsite_v1_pw') || ''; } catch (e) { }
      XG.XED = { url: link, key: L.key, base: L.base, pwh: d.pwh, pwlen: d.pwlen, pw: pw, done: false };
      var sm = el('shareModal'); if (sm) sm.classList.remove('show');
      try { XG.beginEditForm(d); } catch (e) { }
    });
  }

  /* ---------- عدد الهدايا في صفحة البداية ---------- */
  var countTried = false;
  function paintCount() {
    var host = el('hhLand'); if (!host) return false;
    var free = host.querySelector('.free'); if (!free) return false;
    var p = el('xCount');
    if (!p) {
      p = mk('p', 'xcount'); p.id = 'xCount'; p.hidden = true;
      free.parentNode.insertBefore(p, free.nextSibling);
    }
    if (countTried) return true;
    countTried = true;
    fetch(XG.COUNTER).then(function (r) { return r.json(); }).then(function (j) {
      var n = parseInt((j && j.fields && j.fields.n && j.fields.n.integerValue) || '0', 10);
      if (!n || n < 3) return;
      p.innerHTML = 'اتعمل هنا <b>' + n + '</b> هدية لحد دلوقتي';
      p.hidden = false;
    }).catch(function () { });
    return true;
  }
  function waitCount(tries) {
    if (paintCount() || (tries || 0) > 40) return;
    setTimeout(function () { waitCount((tries || 0) + 1); }, 200);
  }

  function hook() {
    try {
      var _ok = setShareOk;
      setShareOk = function (ok) {
        var r = _ok.apply(null, arguments);
        try {
          if (ok) {
            var u = (el('shareUrl') || {}).value || '';
            if (u) drawQR(u); else hideQR();
          } else hideQR();
        } catch (e) { }
        return r;
      };
    } catch (e) { }
  }

  function init() {
    if (!XG.el || !XG.mk) return;
    try { buildShareBits(); } catch (e) { }
    try { hook(); } catch (e) { }
    try { waitCount(0); } catch (e) { }
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init);
  else init();
})();
