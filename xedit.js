/* ============================================================
   4) تعديل الهدية على نفس اللينك
   التخزين المجاني بيقبل «إنشاء» بس: مستند الهدية الأصلي ما بيتغيّرش
   أبدًا (مفيش تحديث ولا حذف). فالتعديل بيتحفظ في مستند جديد جانبيه
   بنفس المفتاح (base-e1, base-e2, ...)، والهدية بتقرا آخر نسخة موجودة.
   النتيجة: نفس اللينك بالحرف، ونفس الباسورد، والمحتوى المعدّل.

   حماية التعديل: كل نسخة معدّلة متوقّعة بمفتاح خاص موجود في متصفح
   صاحب الهدية بس (جوه «هداياي»)، والهدية بترفض أي نسخة توقيعها مش
   سليم. يعني اللي بيستلم اللينك يقدر يفتح الهدية بس، ومش يقدر يغيّرها.
   ============================================================ */
(function () {
  'use strict';
  var D = document;
  var XG = window.XG = window.XG || {};
  var OV_MAX = 30;

  /* الملف ده بيتحمّل بدري (قبل ملفات xsec/xvoice) عشان يلحق يقرا النسخة
     المعدّلة قبل ما الهدية تترسم، فبنستعمل أدوات محلية مش من XG. */
  function el(id) { return (XG.el || function (i) { return document.getElementById(i); })(id); }
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }                 /* أقصى عدد تعديلات على نفس الهدية */

  /* نفس مخزن الهدايا. مكتوب هنا كمان لأن الملف ده بيتحمّل قبل xsec.js
     اللي بيعرّف XG.FS، وأول فتحة للهدية بتحتاج العنوان ده بدري. */
  var FS_BASE = 'https://firestore.googleapis.com/v1/projects/hekayet-hobna/databases/(default)/documents/g';
  function FS() { return XG.FS || FS_BASE; }
  function fsDoc(id, mask) {
    return FS() + '/' + encodeURIComponent(id) + (mask ? '?mask.fieldPaths=' + mask : '');
  }
  function fieldStr(f, name) {
    var x = f && f[name];
    if (!x) return '';
    if (x.stringValue != null) return String(x.stringValue);
    return '';
  }

  /* ---------- اللينك ---------- */
  /* اللينك القديم h1_ والجديد k1_ — الاتنين لازم يتقرروا، وإلا كل
     أزرار التعديل بترجع من غير ما تعمل حاجة. */
  function parseLink(link) {
    try {
      var u = new URL(String(link), location.href);
      var s = u.searchParams.get('s'); if (!s) return null;
      var t = null;
      if (/^h1_/.test(s)) t = tokenDecode(s);
      else if (/^k1_/.test(s)) t = tokenDecodeShort(s);
      if (!t || !t.p || !t.p.length) return null;
      return { url: u.origin + u.pathname + '?s=' + s, key: t.k, base: String(t.p[0][1]) };
    } catch (e) { return null; }
  }

  /* ---------- نسخ التعديل ---------- */
  /* بنسأل نسخة ورا نسخة (e1, e2, ...) لحد أول واحدة مش موجودة.
     الهدية اللي ماتعدلتش = طلب واحد صغير بس. */
  function versionExists(id) {
    return fetch(fsDoc(id, 'zz'), { cache: 'no-store' })
      .then(function (r) { return !!r.ok; })
      .catch(function () { return false; });
  }
  async function latestVersion(base) {
    var n = 0, i;
    for (i = 1; i <= OV_MAX; i++) {
      if (!(await versionExists(base + '-e' + i))) break;
      n = i;
    }
    return n;
  }
  function docFields(id, mask) {
    return fetch(fsDoc(id, mask), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { return (j && j.fields) || null; })
      .catch(function () { return null; });
  }

  /* ---------- التوقيع ---------- */
  function sigText(base, body) { return 'bh-edit|' + base + '|' + body; }
  async function signBody(priv, base, body) {
    var sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, priv,
      new TextEncoder().encode(sigText(base, body)));
    return u8b64(new Uint8Array(sig));
  }
  async function verifyBody(pubJson, base, body, sigB64) {
    try {
      var j = JSON.parse(pubJson);
      if (!j || !j.x || !j.y) return false;
      var k = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: j.x, y: j.y, ext: true },
        { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, b64u8(sigB64),
        new TextEncoder().encode(sigText(base, body)));
    } catch (e) { return false; }
  }
  function hasSig() { try { return !!(window.crypto && crypto.subtle && crypto.subtle.sign); } catch (e) { return false; } }

  /* مفتاح التعديل بتاع الهدية: بيتولد أول تعديل ويفضل في «هداياي» */
  async function editKey(rec) {
    if (!hasSig()) return null;
    if (rec && rec.ek) {
      try {
        var j = JSON.parse(rec.ek);
        if (!j || !j.x || !j.y) throw new Error('bad');
        var priv = await crypto.subtle.importKey('jwk', j, { name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']);
        return { priv: priv, jwk: rec.ek, pub: JSON.stringify({ kty: 'EC', crv: 'P-256', x: j.x, y: j.y }) };
      } catch (e) { }
    }
    var kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    var pj = await crypto.subtle.exportKey('jwk', kp.privateKey);
    var pb = await crypto.subtle.exportKey('jwk', kp.publicKey);
    return {
      priv: kp.privateKey,
      jwk: JSON.stringify(pj),
      pub: JSON.stringify({ kty: 'EC', crv: 'P-256', x: pb.x, y: pb.y })
    };
  }

  /* ---------- قراءة آخر نسخة معدّلة ---------- */
  /* التخزين بيقبل خانة واحدة اسمها t بس، فبنحط جواها النسخة + توقيعها
     + مفتاح صاحب الهدية. الصيغة: x1{"x":..,"y":..,"s":..,"b":..} */
  function packOverlay(pubJson, sig, body) {
    var p = {};
    try { p = JSON.parse(pubJson); } catch (e) { }
    return 'x1' + JSON.stringify({ x: p.x || '', y: p.y || '', s: sig, b: body });
  }
  function unpackOverlay(t) {
    t = String(t || '');
    if (t.indexOf('x1') !== 0) return null;
    try {
      var o = JSON.parse(t.slice(2));
      if (!o || !o.b || !o.s || !o.x || !o.y) return null;
      return { pub: JSON.stringify({ kty: 'EC', crv: 'P-256', x: o.x, y: o.y }), sig: String(o.s), body: String(o.b) };
    } catch (e) { return null; }
  }

  /* بنقرا أحدث نسخة توقيعها سليم. لو حد كتب نسخة مزيفة فوق السلسلة،
     بننزل للنسخة السليمة اللي قبلها بدل ما الهدية ترجع للأصل. */
  async function readOverlay(base, key) {
    if (!base) return null;
    var n = await latestVersion(base);
    if (!n) return null;
    var anchorPub = '';
    if (n > 1) {
      var f1 = await docFields(base + '-e1', null);
      var a1 = unpackOverlay(fieldStr(f1, 't'));
      if (!a1) return null;
      anchorPub = a1.pub;                 /* أول نسخة هي مرساة السلسلة */
    }
    var i, f, o, pub;
    for (i = n; i >= 1; i--) {
      f = await docFields(base + '-e' + i, null);
      o = unpackOverlay(fieldStr(f, 't'));
      if (!o) continue;
      pub = (i === 1) ? o.pub : anchorPub;
      if (!pub || pub !== o.pub) continue;   /* مفتاح مختلف = مش صاحب الهدية */
      if (!(await verifyBody(pub, base, o.body, o.sig))) continue;
      try { return await openPayload(key, o.body); } catch (e) { }
    }
    return null;
  }
  async function anchorPub(base) {
    var f1 = await docFields(base + '-e1', null);
    var a1 = unpackOverlay(fieldStr(f1, 't'));
    return a1 ? a1.pub : '';
  }

  /* ---------- «هداياي»: مين صاحب الهدية ---------- */
  var MYG_KEY = 'hb_mygifts';
  function recs() {
    try { var a = JSON.parse(localStorage.getItem(MYG_KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function recSave(a) { try { localStorage.setItem(MYG_KEY, JSON.stringify(a.slice(0, 80))); } catch (e) { } }
  function recForLink(link, base) {
    var a = recs(), i, L;
    for (i = 0; i < a.length; i++) if (a[i] && a[i].link === link) return a[i];
    if (base) {
      for (i = 0; i < a.length; i++) {
        if (!a[i] || !a[i].link) continue;
        L = parseLink(a[i].link);
        if (L && L.base === base) return a[i];
      }
    }
    return null;
  }
  function recSetEk(rec, jwk) {
    if (!rec || !jwk) return;
    var a = recs(), i;
    for (i = 0; i < a.length; i++) if (a[i] && a[i].id === rec.id) { a[i].ek = jwk; a[i].at = Date.now(); }
    recSave(a);
    try { rec.ek = jwk; } catch (e) { }
  }
  /* صاحب الهدية = اللي اللينك متسجل عنده في «هداياي» على المتصفح ده.
     لو الهدية أقدم من «هداياي»، بنطابقها بالمسودة المحلية. */
  function ownerRec(link, base, payload) {
    var rec = recForLink(link, base);
    if (rec) return rec;
    try {
      var raw = localStorage.getItem('giftsite_v1'); if (!raw) return null;
      var d = JSON.parse(raw);
      if (!d || !d.herName || !payload || !payload.herName) return null;
      if (String(d.herName) !== String(payload.herName)) return null;
      if (String(d.startDate || '').slice(0, 10) !== String(payload.startDate || '').slice(0, 10)) return null;
      var id = myGiftRecord({
        name: d.herName, date: String(d.startDate || '').slice(0, 10),
        pw: localStorage.getItem('giftsite_v1_pw') || ''
      });
      myGiftRecord({ id: id, link: link });
      return recForLink(link, base);
    } catch (e) { return null; }
  }

  /* ---------- الواجهة ---------- */
  var origH1 = null, savedUI = null, noteEl = null;

  function beginEditForm(d) {
    var ed = XG.XED;
    if (!ed) return;
    try { closeMyGifts(); } catch (e) { }
    /* صفحة البداية (#hhLand) لو مفتوحة بتحجب فورم التعديل، فبنقفلها */
    try { var landEl = el('hhLand'); if (landEl) landEl.classList.remove('on'); } catch (e) { }
    try { document.body.style.overflow = ''; } catch (e) { }
    var sm = el('shareModal'); if (sm) sm.classList.remove('show');

    var site = el('site');
    savedUI = {
      siteDisplay: site ? site.style.display : '',
      siteShow: !!(site && site.classList.contains('show')),
      music: !!(el('musicBtn') && el('musicBtn').classList.contains('show'))
    };
    if (site) { site.classList.remove('show'); site.style.display = 'none'; }
    try { el('musicBtn').classList.remove('show'); } catch (e) { }
    try { el('lock').style.display = 'none'; } catch (e) { }

    try { fillForm(d); } catch (e) { }
    try { showSetup(true); } catch (e) { }

    var h1 = D.querySelector('#setup h1');
    if (h1) { if (origH1 === null) origH1 = h1.textContent; h1.textContent = 'عدّل هديتك'; }
    var sb = el('saveBtn');
    if (sb) { if (sb.getAttribute('data-lbl') === null) sb.setAttribute('data-lbl', sb.textContent); sb.textContent = 'احفظ التعديل'; }

    /* خانة الباسورد بتختفي وقت التعديل: الباسورد بيفضل زي ما هو،
       ومفيش داعي نكتب فيه رقم وهمي يغيّر باسورد الهدية. */
    var pwf = el('fPw');
    if (pwf) {
      var gl = pwf.closest ? pwf.closest('.gl') : null;
      var lab = gl && gl.previousElementSibling;
      var note = gl && gl.nextElementSibling;
      if (gl) gl.style.display = 'none';
      if (lab && lab.tagName === 'LABEL') lab.style.display = 'none';
      if (note && note.tagName === 'P') note.style.display = 'none';
      pwf.value = '';
      if (!noteEl) {
        noteEl = mk('p', 'note');
        noteEl.id = 'xPwNote';
        noteEl.textContent = 'الباسورد بيفضل زي ما هو، عشان اللي هيستلم يفتح بنفس الباسورد اللي عنده.';
        (gl || pwf).parentNode.insertBefore(noteEl, gl || pwf);
      }
      noteEl.style.display = '';
    }
    window.scrollTo(0, 0);
  }

  function endEditForm() {
    var ed = XG.XED;
    XG.XED = null;
    var sb = el('saveBtn');
    if (sb && sb.getAttribute('data-lbl') !== null) {
      sb.textContent = sb.getAttribute('data-lbl');
      sb.removeAttribute('data-lbl');
    }
    var h1 = D.querySelector('#setup h1');
    if (h1 && origH1 !== null) h1.textContent = origH1;
    var pwf = el('fPw');
    if (pwf) {
      var gl = pwf.closest ? pwf.closest('.gl') : null;
      var lab = gl && gl.previousElementSibling;
      var note = gl && gl.nextElementSibling;
      if (gl) gl.style.display = '';
      if (lab && lab.tagName === 'LABEL') lab.style.display = '';
      if (note && note.tagName === 'P') note.style.display = '';
    }
    if (noteEl && noteEl.parentNode) { noteEl.parentNode.removeChild(noteEl); noteEl = null; }

    var setupEl = el('setup');
    if (setupEl) setupEl.classList.remove('show');
    var ce = el('cancelEdit'); if (ce) ce.style.display = 'none';
    var site = el('site');
    if (site) {
      site.style.display = (savedUI && savedUI.siteDisplay) || '';
      if (!savedUI || savedUI.siteShow) site.classList.add('show');
    }
    try { el('lock').style.display = ''; } catch (e) { }
    if (savedUI && savedUI.music) { try { el('musicBtn').classList.add('show'); } catch (e) { } }
    savedUI = null;
    return ed;
  }

  /* ---------- الحفظ ---------- */
  function val(id) { var e = el(id); return e ? String(e.value || '').trim() : ''; }

  /* رسالة قصيرة مكان alert: alert بيقفل الصفحة كلها على الموبايل */
  function toast(msg) {
    try {
      var t = D.getElementById('xToast');
      if (!t) {
        t = mk('div', 'xtoast');
        t.id = 'xToast';
        t.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:200;' +
          'background:#2a1420;color:#fbe9e2;border:1px solid rgba(244,185,164,.5);border-radius:16px;padding:12px 14px;' +
          'font:600 13px/1.8 Cairo,sans-serif;text-align:center;box-shadow:0 10px 30px -10px #000;direction:rtl';
        D.body.appendChild(t);
      }
      t.textContent = msg;
      t.style.display = 'block';
      clearTimeout(toast._t);
      toast._t = setTimeout(function () { t.style.display = 'none'; }, 6000);
    } catch (e) { }
  }

  async function sealForEdit(keyStr, withPh) {
    var body = null, i;
    for (i = 0; i < PHOTO_STEPS.length; i++) {
      var d = await payloadFor(withPh, PHOTO_STEPS[i][0], PHOTO_STEPS[i][1]);
      body = await sealWithKey(d, keyStr);
      if (body.length <= SHORT_MAX) break;
    }
    if (!body) throw new Error('seal');
    return body;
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

  var busy = false;
  function setInfo(t) { var i = el('setupErr'); if (i) i.textContent = t || ''; }

  async function doSave() {
    var ed = XG.XED;
    if (!ed) return;
    if (ed.done) { finishEdit(); return; }
    if (busy) return;
    var errEl = el('setupErr'); if (errEl) errEl.textContent = '';

    var to = val('fTo'), from = val('fFrom'), pw = '', date = getDateValue();
    var letter = String((el('fLetter') || {}).value || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
    if (!to) return showErr('اكتب اسم الشخص.');
    if (!from) return showErr('اكتب اسمك.');
    if (!date && CM_SEL !== 'none') return showErr('اختار يوم وشهر وسنة العداد.');
    if (!letter.length) return showErr('اكتب الرسالة.');

    var photos = [];
    try {
      photos = items.filter(function (it) { return it.src || it.caption; })
        .map(function (it) { return { src: it.src || '', caption: it.caption || '', date: it.date || '' }; });
    } catch (e) { }

    var base0 = ed.base0 || {};
    var d = {
      pwh: base0.pwh || '', pwlen: base0.pwlen || 0,
      hint: val('fHint'),
      herName: to, fromLine: 'من ' + from, sigName: from,
      startDate: (date || todayISO()) + 'T00:00:00',
      sinceLabel: val('fSince'),
      cm: (typeof CM_SEL !== 'undefined' && CM_SEL) ? CM_SEL : 'since',
      letter: letter, photos: photos,
      outroText: val('fOutro'), surprise: val('fSurprise'), yt: ytId(val('fSong')),
      th: base0.th || '', w: base0.w || '', pal: base0.pal || '', sc: base0.sc || '',
      fe: (function () {
        try {
          var ft = val('fFuture'), fd = (el('fFutureD') || {}).value || '';
          return (ft && fd) ? { t: ft, d: fd } : null;
        } catch (e) { return null; }
      })()
    };
    try { var x = XG.readX ? XG.readX() : null; if (x && x.ok) { d.why = x.why; d.mom = x.mom; } } catch (e) { }
    if (base0.voice) d.voice = base0.voice;

    busy = true;
    var info = el('shareInfo');
    try {
      CFG = normalize(d);                    /* payloadFor بيقرا من CFG */
      var withPh = true;
      try { if (el('withPhotos')) withPh = !!el('withPhotos').checked; } catch (e) { }
      var body = await sealForEdit(ed.key, withPh);
      var n = await latestVersion(ed.base);
      if (n >= OV_MAX) throw new Error('maxversions');
      var target = ed.base + '-e' + (n + 1);
      var sig = await signBody(ed.ek.priv, ed.base, body);
      var r = await fetch(FS() + '?documentId=' + encodeURIComponent(target), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: { t: { stringValue: packOverlay(ed.ek.pub, sig, body) } } })
      });
      if (!r.ok) throw new Error('fs' + r.status);
      recSetEk(ed.rec, ed.ek.jwk);
      try { myGiftRecord({ id: ed.rec && ed.rec.id, name: to, date: date }); } catch (e) { }
      ed.done = true;
      ed.base0 = d;
      finishEdit();
    } catch (e) {
      var msg = String((e && e.message) || '');
      if (/maxversions/.test(msg)) showErr('الهدية دي اتعدلت كتير. ابعتلنا رسالة لو محتاج تعديل كمان.');
      else if (/fs409/.test(msg)) showErr('الهدية دي اتعدلت من مكان تاني في نفس اللحظة. جرّب تحفظ تاني.');
      else showErr('مش قادرين نحفظ التعديل دلوقتي. اتأكد من النت وجرّب تاني.');
    } finally {
      busy = false;
      if (info && !ed.done) info.textContent = '';
    }
  }

  /* بعد الحفظ: نفس اللينك، ومفيش لينك جديد */
  function finishEdit() {
    var ed = XG.XED;
    var url = ed && ed.url;
    var hasPw = !!(ed && ed.base0 && ed.base0.pwh);
    var recPw = '';
    try { recPw = (ed && ed.rec && ed.rec.pw) || ''; } catch (e) { }
    endEditForm();
    var sm = el('shareModal');
    if (sm) {
      sm.classList.add('show');
      sm.classList.toggle('nopw', !hasPw);
    }
    var inp = el('shareUrl'); if (inp) inp.value = url || '';
    var pv = el('pwVal'); if (pv) pv.textContent = (hasPw && recPw) ? recPw : '••••';
    var cpw = el('copyPwBtn'); if (cpw) cpw.style.display = (hasPw && recPw) ? '' : 'none';
    setShareOk(true);
    var info = el('shareInfo');
    if (info) info.textContent = 'التعديل اتحفظ. اللينك هو هو اللي بعته، وأي حد يفتحه من دلوقتي هيشوف النسخة المعدّلة.';
    try { paintMyGifts(); } catch (e) { }
  }

  function showExisting() {
    var ed = XG.XED;
    if (!ed) return;
    var inp = el('shareUrl'); if (inp) inp.value = ed.url;
    setShareOk(true);
    var info = el('shareInfo');
    if (info) info.textContent = 'ده نفس اللينك اللي بعته. أي تعديل بيتحفظ عليه على طول.';
  }

  /* زرار الحفظ في الوضع العادي بيعمل هدية جديدة، ووقت التعديل بيعمل
     نسخة معدّلة على نفس اللينك. بنمسك الضغطة قبل ما توصل ليه. */
  D.addEventListener('click', function (ev) {
    if (!XG.XED) return;
    var b = ev.target && ev.target.closest ? ev.target.closest('#saveBtn') : null;
    if (!b) return;
    ev.preventDefault();
    ev.stopPropagation();
    doSave();
  }, true);

  /* ---------- بدء التعديل ---------- */
  async function startEdit(link) {
    var L = parseLink(link);
    if (!L) { toast('اللينك ده مش شغال.'); return false; }
    var body = null;
    try { body = await readStores([['f', L.base]]); } catch (e) { }
    if (!body) { toast('مش قادرين نوصل للهدية دلوقتي. اتأكد من النت وجرّب تاني.'); return false; }
    var d = null;
    try { d = await openPayload(L.key, body); } catch (e) { }
    if (!d || !d.herName) { toast('مش قادرين نفتح الهدية دي.'); return false; }

    var rec = ownerRec(link, L.base, d);
    if (!rec) {
      toast('التعديل متاح من المتصفح اللي عملت عليه الهدية بس. الهدية دي مش متسجلة على الجهاز ده.');
      return false;
    }
    var key = null;
    try { key = await editKey(rec); } catch (e) { }
    if (!key) { toast('المتصفح ده مش بيدعم تشفير التعديل. جرّب من كروم أو سفاري حديث.'); return false; }

    /* لو فيه نسخة معدّلة قبل كده، التعديل الجديد يبدأ منها مش من الأصل */
    var latest = null;
    try { latest = await readOverlay(L.base, L.key); } catch (e) { }
    if (latest && latest.herName) d = latest;
    /* سلسلة التعديلات لازم تكون بنفس مفتاح الجهاز ده */
    try {
      var ap = await anchorPub(L.base);
      if (ap && ap !== key.pub) {
        toast('الهدية دي اتعدلت من جهاز تاني، ومش هنقدر نكمل تعديل عليها من هنا.');
        return false;
      }
    } catch (e) { }

    XG.XED = {
      url: link, key: L.key, base: L.base, base0: d,
      pwh: d.pwh, pwlen: d.pwlen, pw: rec.pw || '', ek: key, rec: rec, done: false
    };
    try { myGiftSetCur(rec.id); } catch (e) { }
    beginEditForm(d);
    return true;
  }

  /* لو الهدية لسه ملهاش لينك (لسه ما اتبعتتش)، التعديل بيبقى على
     المسودة المحلية عادي، والحفظ بيطلع لينك أول مرة. */
  function startDraftEdit() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem('giftsite_v1')); } catch (e) { }
    if (!d || !d.herName) { toast('مفيش هدية محفوظة على الجهاز ده نعدلها.'); return false; }
    XG.XED = null;
    beginEditForm(d);
    return true;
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


  /* ============================================================
     كود احتياطي: مفتاح التعديل بيتنقل بين الأجهزة
     كل هدية ليها مفتاح خاص بيها متخزن في «هداياي» على المتصفح اللي
     عملها. الكود بيلف على هدايا الجهاز ده ويطلّع لينك كل هدية مع
     مفتاحها في نص واحد، فلما يتلصق على جهاز جديد التعديل يرجع شغال
     على نفس اللينك. الكود ده = مفتاح هداياك: اللي معاه يعدّلها.
     الصيغة: BHB1.لينك*مفتاح*اسم*باسورد~لينك*مفتاح*اسم*باسورد
     ============================================================ */
  var BK_TAG = 'BHB1';

  /* من المفتاح الخاص (d) بنحسب المفتاح العام (x, y) — منحنى P-256.
     الكود بيبقى أقصر من غير ما نشيل المفتاح العام جواه. */
  var EC = null;
  function ecInit() {
    if (EC) return EC;
    if (typeof BigInt !== 'function') return null;
    try {
      EC = {
        p: BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff'),
        a: BigInt('0xffffffff00000001000000000000000000000000fffffffffffffffffffffffc'),
        gx: BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'),
        gy: BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')
      };
    } catch (e) { EC = null; }
    return EC;
  }
  function ecMod(x, m) { var r = x % m; return r < 0n ? r + m : r; }
  function ecPow(b, e, m) { b = ecMod(b, m); var r = 1n; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; }
  function ecInv(x, m) { return ecPow(x, m - 2n, m); }
  function ecDbl(E, P) {
    if (!P || P[1] === 0n) return null;
    var l = ecMod((3n * P[0] * P[0] + E.a) * ecInv(2n * P[1], E.p), E.p);
    var x = ecMod(l * l - 2n * P[0], E.p);
    return [x, ecMod(l * (P[0] - x) - P[1], E.p)];
  }
  function ecAdd(E, P, Q) {
    if (!P) return Q;
    if (!Q) return P;
    if (P[0] === Q[0]) {
      if (ecMod(P[1] + Q[1], E.p) === 0n) return null;
      return ecDbl(E, P);
    }
    var l = ecMod((Q[1] - P[1]) * ecInv(ecMod(Q[0] - P[0], E.p), E.p), E.p);
    var x = ecMod(l * l - P[0] - Q[0], E.p);
    return [x, ecMod(l * (P[0] - x) - P[1], E.p)];
  }
  function ecMul(E, k, P) {
    var R = null;
    while (k > 0n) { if (k & 1n) R = ecAdd(E, R, P); P = ecDbl(E, P); k >>= 1n; }
    return R;
  }
  function ecBig(u8) { var x = 0n, i; for (i = 0; i < u8.length; i++) x = (x << 8n) | BigInt(u8[i]); return x; }
  function ecBytes(x) { var o = new Uint8Array(32), i; for (i = 31; i >= 0; i--) { o[i] = Number(x & 255n); x >>= 8n; } return o; }
  function pubFromD(dB64) {
    var E = ecInit(); if (!E) return null;
    var Q = ecMul(E, ecBig(b64u8(dB64)), [E.gx, E.gy]);
    if (!Q) return null;
    return { x: u8b64(ecBytes(Q[0])), y: u8b64(ecBytes(Q[1])) };
  }

  /* ---------- الكود نفسه ---------- */
  function bkEnc(s) { return encodeURIComponent(String(s == null ? '' : s)).replace(/~/g, '%7E').replace(/\*/g, '%2A'); }
  function bkDec(s) { try { return decodeURIComponent(String(s || '')); } catch (e) { return ''; } }

  function bkBuild() {
    var list = recs(), out = [], i, r, d, j;
    for (i = 0; i < list.length; i++) {
      r = list[i];
      if (!r || !r.link || !parseLink(r.link)) continue;
      d = '';
      if (r.ek) { try { j = JSON.parse(r.ek); if (j && j.d) d = String(j.d); } catch (e) { } }
      out.push([String(r.link), d || '-', bkEnc(r.name || ''), String(r.pw || '')].join('*'));
    }
    return out.length ? BK_TAG + '.' + out.join('~') : '';
  }

  function bkParse(code) {
    var t = String(code || '').replace(/\s+/g, '');
    if (t.slice(0, BK_TAG.length + 1) !== BK_TAG + '.') return null;
    var parts = t.slice(BK_TAG.length + 1).split('~'), out = [], i, f, d;
    for (i = 0; i < parts.length; i++) {
      if (!parts[i]) continue;
      f = parts[i].split('*');
      if (f.length < 2) continue;
      if (!parseLink(f[0])) continue;
      d = (f[1] && f[1] !== '-' && /^[A-Za-z0-9_-]{40,50}$/.test(f[1])) ? f[1] : '';
      out.push({ link: f[0], d: d, name: bkDec(f[2]), pw: String(f[3] || '').replace(/\D/g, '').slice(0, 8) });
    }
    return out.length ? out : null;
  }

  /* الاسترجاع: بنضيف الهدايا (أو بنكمّل اللي موجود) ونحط مفتاحها */
  async function bkApply(code) {
    var items = bkParse(code);
    if (!items) throw new Error('bad');
    var list = recs(), n = 0, i, j, it, L, rec, L2, pub, jwk;
    for (i = 0; i < items.length; i++) {
      it = items[i]; L = parseLink(it.link);
      rec = null;
      for (j = 0; j < list.length; j++) {
        if (!list[j]) continue;
        if (list[j].link === it.link) { rec = list[j]; break; }
        L2 = list[j].link ? parseLink(list[j].link) : null;
        if (L2 && L2.base === L.base) { rec = list[j]; break; }
      }
      jwk = '';
      if (it.d) {
        pub = pubFromD(it.d);
        if (!pub) throw new Error('old');
        jwk = JSON.stringify({ kty: 'EC', crv: 'P-256', x: pub.x, y: pub.y, d: it.d, ext: true, key_ops: ['sign'] });
      }
      if (!rec) {
        rec = { id: 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: '', date: '', link: '', pw: '', at: Date.now() };
        list.unshift(rec);
      }
      rec.link = it.link;
      if (it.name && !rec.name) rec.name = it.name.slice(0, 40);
      if (it.pw && !rec.pw) rec.pw = it.pw;
      if (jwk) rec.ek = jwk;
      rec.at = Date.now();
      n++;
    }
    recSave(list);
    return n;
  }

  /* ---------- واجهة الكود جوه «هداياي» ---------- */
  function bkShow(id, on) {
    var b = el(id);
    if (!b) return;
    if (on) b.removeAttribute('hidden'); else b.setAttribute('hidden', '');
  }
  function bkInit() {
    var mkB = el('bkpMake'), cpB = el('bkpCopy'), opB = el('bkpOpen'), goB = el('bkpGo');
    if (!mkB) return;
    mkB.addEventListener('click', function () {
      var code = bkBuild();
      if (!code) { toast('لسه مفيش هدايا متسجلة على الجهاز ده. الكود بيتعمل بعد ما تعمل هدية وتفتح «ابعت الهدية».'); return; }
      var ta = el('bkpCode');
      if (ta) ta.value = code;
      bkShow('bkpMakeBox', true); bkShow('bkpInBox', false);
      if (ta) { try { ta.focus(); ta.select(); } catch (e) { } }
    });
    if (cpB) cpB.addEventListener('click', function () {
      var ta = el('bkpCode'), v = ta ? ta.value : '';
      if (!v) return;
      copyText(v).then(function () { flash(cpB, 'اتنسخ ✓'); })
        .catch(function () { try { ta.focus(); ta.select(); document.execCommand('copy'); flash(cpB, 'اتنسخ ✓'); } catch (e) { flash(cpB, 'جرّب تاني'); } });
    });
    if (opB) opB.addEventListener('click', function () {
      var box = el('bkpInBox'), open = box && box.hasAttribute('hidden');
      bkShow('bkpInBox', !!open);
      if (open) { try { el('bkpIn').focus(); } catch (e) { } }
    });
    if (goB) goB.addEventListener('click', async function () {
      var ta = el('bkpIn'), code = ta ? String(ta.value || '') : '';
      if (!code.replace(/\s+/g, '')) { toast('الصق الكود الأول.'); return; }
      if (!bkParse(code)) { toast('الكود ده مش مظبوط. اتأكد إنك نسخته كله من غير ما تنقص حاجة.'); return; }
      goB.disabled = true;
      try {
        var n = await bkApply(code);
        try { paintMyGifts(); } catch (e) { }
        try { addEditButtons(); } catch (e) { }
        if (ta) ta.value = '';
        bkShow('bkpInBox', false);
        toast('تمام. رجعت تعدّل ' + (n === 1 ? 'هديتك' : 'هداياك') + ' (' + n + ') من الجهاز ده.');
      } catch (e) {
        var msg = String((e && e.message) || '');
        if (/old/.test(msg)) toast('المتصفح ده قديم شوية ومش قادر يسترجع الكود. جرّب من كروم أو سفاري حديث.');
        else toast('مش قادرين نسترجع الكود ده. اتأكد إنك نسخته كله وجرّب تاني.');
      } finally { goB.disabled = false; }
    });
  }

  XG.parseLink = parseLink;
  XG.probeOverlays = latestVersion;
  XG.overlayBody = readOverlay;
  XG.beginEditForm = beginEditForm;
  XG.startEdit = startEdit;
  XG.endEditForm = endEditForm;

  /* ============================================================
     التركيب
     ============================================================ */
  /* قراءة النسخة المعدّلة: لازم تبدأ بعد ما اللينك يتقري (LASTTOK)،
     فبنشغلها مع شاشة القفل أو أول ما الهدية تتفتح، وبنستعملها قبل
     ما الهدية تترسم. */
  var ovP = null, ovTried = false;
  function startProbe() {
    if (ovTried) return ovP;
    ovTried = true;
    var tok = null; try { tok = LASTTOK; } catch (e) { }
    if (!tok || !tok.p || !tok.p.length) { ovP = Promise.resolve(null); return ovP; }
    ovP = readOverlay(String(tok.p[0][1]), tok.k).catch(function () { return null; });
    return ovP;
  }

  function applyOverlay(o) {
    if (!o || !o.herName) return false;
    try {
      CFG = normalize(o);
      try { if (window.Worlds && CFG.w) Worlds.set(CFG.w, CFG.pal || ''); } catch (e) { }
      try { if (window.SeasonTheme && window.SeasonTheme.applyGift) window.SeasonTheme.applyGift(o.th || ''); } catch (e) { }
      try { if (window.Scenes) window.Scenes.apply(o.sc || ''); } catch (e) { }
      var lk = el('lock'), wasBusy = false;
      try { wasBusy = !!entered; } catch (e) { }
      if (lk && !lk.classList.contains('hidden') && !wasBusy) {
        try { if (!unlocked) initLock(); } catch (e) { }
      }
      return true;
    } catch (e) { return false; }
  }

  /* لو النسخة المعدّلة وصلت بعد ما الهدية اتفتحت، بنعيد تحميل الصفحة
     مرة واحدة عشان المستلم يشوف النسخة الصح. */
  function lateOverlay(o) {
    if (!o || !o.herName) return;
    try {
      if (sessionStorage.getItem('hb_ov_reload')) return;
      sessionStorage.setItem('hb_ov_reload', '1');
    } catch (e) { return; }
    try { location.reload(); } catch (e) { }
  }

  function hook() {

    /* بنبدأ السؤال بدري: مع شاشة القفل، عشان بحلول وقت الفتح تكون خلصت */
    try {
      var _il = initLock;
      initLock = function () { startProbe(); return _il.apply(null, arguments); };
    } catch (e) { }

    try {
      var _unlock = unlock;
      unlock = function () {
        var self = this, args = arguments;
        var p = startProbe();
        if (!p) return _unlock.apply(self, args);
        var done = false;
        var go = function (o) {
          if (done) return; done = true;
          if (o) { try { applyOverlay(o); } catch (e) { } }
          return _unlock.apply(self, args);
        };
        var t = setTimeout(function () { go(null); }, 1500);
        p.then(function (o) {
          clearTimeout(t);
          if (done) { lateOverlay(o); return; }      /* النت كان بطيء: الهدية اتفتحت بالأصل */
          go(o);
        }).catch(function () { clearTimeout(t); go(null); });
      };
    } catch (e) { }

    try {
      var _paint = paintMyGifts;
      paintMyGifts = function () { var r = _paint.apply(null, arguments); try { addEditButtons(); } catch (e) { } return r; };
    } catch (e) { }

    try { bkInit(); } catch (e) { }

    var ce = el('cancelEdit');
    if (ce) ce.addEventListener('click', function () { setTimeout(function () { endEditForm(); }, 0); });

    var ml = el('myGiftsList');
    if (ml) ml.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('.xeditbtn') : null;
      if (!b) return;
      ev.preventDefault();
      startEdit(b.getAttribute('data-link'));
    });

    /* زرار «عدّل» اللي في آخر الهدية (وضع صاحب الهدية بس) */
    var eb = el('editBtn');
    if (eb) eb.addEventListener('click', function () {
      var link = '';
      try {
        var list = myGiftsLoad(), i;
        for (i = 0; i < list.length; i++) if (list[i].id === MYG_CUR) link = list[i].link || '';
      } catch (e) { }
      if (link) { startEdit(link); return; }
      startDraftEdit();
    });
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', hook);
  else hook();
})();
