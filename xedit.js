/* ============================================================
   4) تعديل الهدية على نفس اللينك
   التخزين المجاني بيقبل «إنشاء» بس: مستند الهدية الأصلي ما بيتغيّرش
   أبدًا. فالتعديل بيتحفظ في مستند جديد جانبيه بنفس المفتاح
   (base-e1, base-e2, ...)، والهدية بتقرا آخر نسخة موجودة. النتيجة:
   نفس اللينك بالحرف، ونفس الباسورد، والمحتوى المعدّل.
   ============================================================ */
(function () {
  'use strict';
  var D = document;
  var XG = window.XG = window.XG || {};
  var el = XG.el, mk = XG.mk, OV_MAX = XG.OV_MAX || 6;

  function parseLink(link) {
    try {
      var u = new URL(String(link), location.href);
      var s = u.searchParams.get('s'); if (!s) return null;
      var t = tokenDecode(s);
      if (!t || !t.p || !t.p.length) return null;
      return { url: u.origin + u.pathname + '?s=' + s, key: t.k, base: String(t.p[0][1]) };
    } catch (e) { return null; }
  }

  function probeOverlays(base) {
    if (!base) return Promise.resolve(null);
    var ids = [], i;
    for (i = 1; i <= OV_MAX; i++) ids.push(base + '-e' + i);
    return Promise.all(ids.map(function (id) {
      return fetch(XG.FS + '/' + encodeURIComponent(id) + '?mask.fieldPaths=zz', { cache: 'no-store' })
        .then(function (r) { return r.ok ? id : null; })
        .catch(function () { return null; });
    })).then(function (hits) {
      var last = null, k;
      for (k = 0; k < hits.length; k++) if (hits[k]) last = hits[k];
      return last;
    });
  }
  function overlayBody(id) {
    return fetch(XG.FS + '/' + encodeURIComponent(id), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { return (j && j.fields && j.fields.t && j.fields.t.stringValue) || null; });
  }

  async function sealWithKey(obj, keyStr) {
    var key = await crypto.subtle.importKey('raw', b64u8(keyStr), { name: 'AES-GCM' }, false, ['encrypt']);
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var data = new TextEncoder().encode(JSON.stringify(obj));
    data = await pipeBytes(data, new CompressionStream('deflate-raw'));
    var ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, data));
    var all = new Uint8Array(iv.length + ct.length);
    all.set(iv, 0); all.set(ct, iv.length);
    return 'e2:' + u8b64(all);
  }

  async function sealEdit() {
    var withPh = true;
    try { withPh = !!el('withPhotos').checked; } catch (e) { }
    var body = null, i;
    for (i = 0; i < PHOTO_STEPS.length; i++) {
      var d = await payloadFor(withPh, PHOTO_STEPS[i][0], PHOTO_STEPS[i][1]);
      body = await sealWithKey(d, XG.XED.key);
      if (body.length <= SHORT_MAX) break;
    }
    if (!body) throw new Error('seal');
    return body;
  }

  function showExisting() {
    var inp = el('shareUrl'), info = el('shareInfo');
    if (inp) inp.value = XG.XED.url;
    setShareOk(true);
    if (info) info.textContent = 'ده نفس اللينك اللي بعته. أي تعديل بيتحفظ عليه على طول.';
  }

  var saving = false;
  async function saveOverlay() {
    if (saving) return;
    saving = true;
    var ed = XG.XED;
    var inp = el('shareUrl'), info = el('shareInfo'), rt = el('shareRetry');
    if (inp) inp.value = '';
    setShareOk(false);
    if (rt) rt.style.display = 'none';
    if (info) info.textContent = 'بنحفظ التعديل…';
    try {
      var last = await probeOverlays(ed.base);
      var n = last ? parseInt(last.slice(last.lastIndexOf('-e') + 2), 10) : 0;
      if (!(n >= 0)) n = 0;
      if (n >= OV_MAX) throw new Error('max');
      var target = ed.base + '-e' + (n + 1);
      var body = await sealEdit();
      var r = await fetch(XG.FS + '?documentId=' + encodeURIComponent(target), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: { t: { stringValue: body } } })
      });
      if (!r.ok) throw new Error('fs' + r.status);
      ed.done = true;
      if (inp) inp.value = ed.url;
      setShareOk(true);
      if (info) info.textContent = 'التعديل اتحفظ على نفس اللينك. ابعت نفس اللينك اللي بعته قبل كده، مش لينك جديد.';
      try { myGiftRecord({ id: MYG_CUR, link: ed.url }); } catch (e) { }
      try { paintMyGifts(); } catch (e) { }
    } catch (e) {
      if (info) info.textContent = 'مش قادرين نحفظ التعديل دلوقتي. اتأكد من النت وجرّب تاني.';
      if (rt) rt.style.display = 'block';
    } finally {
      saving = false;
    }
  }

  /* ---------- واجهة التعديل ---------- */
  var origH1 = null;
  function beginEditForm(d) {
    try { closeMyGifts(); } catch (e) { }
    var site = el('site');
    if (site && site.classList.contains('show')) { site.classList.remove('show'); site.style.display = 'none'; }
    try { el('musicBtn').classList.remove('show'); } catch (e) { }
    try { el('lock').style.display = 'none'; } catch (e) { }
    try { fillForm(d); } catch (e) { }
    try { showSetup(true); } catch (e) { }
    var h1 = D.querySelector('#setup h1');
    if (h1) { if (origH1 === null) origH1 = h1.textContent; h1.textContent = 'عدّل هديتك'; }
    var sb = el('saveBtn');
    if (sb) { if (sb.getAttribute('data-lbl') === null) sb.setAttribute('data-lbl', sb.textContent); sb.textContent = 'احفظ التعديل'; }
    var pwf = el('fPw');
    if (pwf) {
      var gl = pwf.closest ? pwf.closest('.gl') : null;
      var lab = gl && gl.previousElementSibling;
      var note = gl && gl.nextElementSibling;
      if (gl) gl.style.display = 'none';
      if (lab && lab.tagName === 'LABEL') lab.style.display = 'none';
      if (note && note.tagName === 'P') note.style.display = 'none';
      if (!el('xPwNote')) {
        var pn = mk('p', 'note xpwnote');
        pn.id = 'xPwNote';
        pn.textContent = 'الباسورد بيفضل زي ما هو، عشان اللي هيستلم يفتح بنفس الباسورد اللي عنده.';
        (gl || pwf).parentNode.insertBefore(pn, gl || pwf);
      }
      pwf.value = '0000';
    }
    window.scrollTo(0, 0);
  }
  function endEditForm() {
    XG.XED = null;
    var sb = el('saveBtn');
    if (sb && sb.getAttribute('data-lbl') !== null) { sb.textContent = sb.getAttribute('data-lbl'); sb.removeAttribute('data-lbl'); }
    var h1 = D.querySelector('#setup h1');
    if (h1 && origH1 !== null) h1.textContent = origH1;
    var sb = el('saveBtn');
    if (sb) { if (sb.getAttribute('data-lbl') === null) sb.setAttribute('data-lbl', sb.textContent); sb.textContent = 'احفظ التعديل'; }
    var pwf = el('fPw');
    if (pwf) {
      var gl = pwf.closest ? pwf.closest('.gl') : null;
      var lab = gl && gl.previousElementSibling;
      var note = gl && gl.nextElementSibling;
      if (gl) gl.style.display = '';
      if (lab && lab.tagName === 'LABEL') lab.style.display = '';
      if (note && note.tagName === 'P') note.style.display = '';
      pwf.value = '';
      var pn = el('xPwNote'); if (pn && pn.parentNode) pn.parentNode.removeChild(pn);
    }
  }

  /* «هداياي»: زرار تعديل لكل هدية ليها لينك */
  function addEditButtons() {
    var cards = D.querySelectorAll('#myGiftsList .gcard'), i;
    for (i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.querySelector('.xeditbtn')) continue;
      var lnk = card.querySelector('.glnk'); if (!lnk) continue;
      var link = String(lnk.textContent || '').trim();
      if (!link) continue;
      var b = mk('button', 'xeditbtn', 'تعديل الهدية');
      b.type = 'button'; b.setAttribute('data-link', link);
      card.appendChild(b);
    }
  }

  async function startEdit(link) {
    var L = parseLink(link);
    if (!L) { alert('اللينك ده مش شغال.'); return; }
    var body = null;
    try { var id = await probeOverlays(L.base); if (id) body = await overlayBody(id); } catch (e) { }
    if (!body) { try { body = await readStores([['f', L.base]]); } catch (e) { } }
    var d = null;
    if (body) { try { d = await openPayload(L.key, body); } catch (e) { d = null; } }
    if (!d) { alert('مش قادرين نفتح الهدية دي على الجهاز ده. جرّب من المتصفح اللي عملت عليه الهدية.'); return; }
    var rec = null;
    try {
      var list = myGiftsLoad(), i;
      for (i = 0; i < list.length; i++) if (list[i].link === link) rec = list[i];
    } catch (e) { }
    XG.XED = { url: link, key: L.key, base: L.base, pwh: d.pwh, pwlen: d.pwlen, pw: (rec && rec.pw) || '', done: false };
    try { if (rec) myGiftSetCur(rec.id); } catch (e) { }
    beginEditForm(d);
  }

  XG.parseLink = parseLink;
  XG.probeOverlays = probeOverlays;
  XG.overlayBody = overlayBody;
  XG.beginEditForm = beginEditForm;
  XG.startEdit = startEdit;
  XG.endEditForm = endEditForm;

  /* ============================================================
     التركيب
     ============================================================ */
  /* قراءة النسخة المعدّلة: app.js بيبدأ تحميل الهدية قبل ما الملفات دي
     توصل، فبنبدأ البحث عن نسخة معدّلة بنفسنا من أول لحظة، وبنستعملها
     قبل ما الهدية تتفتح. وقت شاشة القفل بيدّي فرصة كافية، ولو النت
     بطيء بنكمل بعد 1.5 ثانية بالنسخة الأصلية. */
  var ovP = null, ovTried = false;
  function startOverlayProbe() {
    if (ovTried) return ovP;
    ovTried = true;
    var tok = null; try { tok = LASTTOK; } catch (e) { }
    if (!tok || !tok.p || !tok.p.length) { ovP = Promise.resolve(null); return ovP; }
    ovP = probeOverlays(tok.p[0][1]).then(function (id) {
      if (!id) return null;
      return overlayBody(id).then(function (body) {
        if (!body) return null;
        return openPayload(tok.k, body);
      });
    }).catch(function () { return null; });
    return ovP;
  }

  function applyOverlay(o) {
    if (!o || !o.herName) return false;
    try {
      CFG = normalize(o);
      var lk = el('lock'), busy = false;
      try { busy = !!entered; } catch (e) { }
      if (lk && !lk.classList.contains('hidden') && !busy) {
        try { if (!unlocked) initLock(); } catch (e) { }
      }
      return true;
    } catch (e) { return false; }
  }

  function hook() {
    if (!XG.el || !XG.mk) return;
    startOverlayProbe();
    if (ovP) ovP.then(function (o) { if (o) applyOverlay(o); }).catch(function () { });

    /* الهدية تتفتح بعد ما نعرف إذا فيه نسخة معدّلة */
    try {
      var _unlock = unlock;
      unlock = function () {
        var self = this, args = arguments;
        if (!ovP) return _unlock.apply(self, args);
        var done = false;
        var go = function (o) {
          if (done) return; done = true;
          if (o) { try { applyOverlay(o); } catch (e) { } }
          return _unlock.apply(self, args);
        };
        var t = setTimeout(function () { go(null); }, 1500);
        ovP.then(function (o) { clearTimeout(t); go(o); }).catch(function () { clearTimeout(t); go(null); });
      };
    } catch (e) { }

    /* الحفظ وقت التعديل بيكتب نسخة جديدة، مش هدية جديدة */
    try {
      var _refresh = refreshShare;
      refreshShare = function () {
        if (XG.XED && !XG.XED.done) { saveOverlay(); return; }
        if (XG.XED && XG.XED.done) { showExisting(); return; }
        return _refresh.apply(null, arguments);
      };
    } catch (e) { }

    try {
      var _paint = paintMyGifts;
      paintMyGifts = function () { var r = _paint.apply(null, arguments); try { addEditButtons(); } catch (e) { } return r; };
    } catch (e) { }

    var ce = el('cancelEdit');
    if (ce) ce.addEventListener('click', function () { setTimeout(endEditForm, 0); });

    var ml = el('myGiftsList');
    if (ml) ml.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('.xeditbtn') : null;
      if (!b) return;
      ev.preventDefault();
      startEdit(b.getAttribute('data-link'));
    });

    /* زرار «عدّل» اللي في آخر الهدية */
    var eb = el('editBtn');
    if (eb) eb.addEventListener('click', function () {
      var link = '';
      try {
        var list = myGiftsLoad(), i;
        for (i = 0; i < list.length; i++) if (list[i].id === MYG_CUR) link = list[i].link || '';
      } catch (e) { }
      var L = link ? parseLink(link) : null;
      var d = null; try { d = JSON.parse(localStorage.getItem('giftsite_v1')); } catch (e) { }
      if (!L || !d) return;
      var pw = ''; try { pw = localStorage.getItem('giftsite_v1_pw') || ''; } catch (e) { }
      XG.XED = { url: link, key: L.key, base: L.base, pwh: d.pwh, pwlen: d.pwlen, pw: pw, done: false };
      setTimeout(function () { try { beginEditForm(d); } catch (e) { } }, 0);
    });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', hook);
  else hook();
})();
