/* ============================================================
   5) الرسالة الصوتية
   اللي بيعمل الهدية بيسجل صوته من الميكروفون جوه صفحة الإنشاء،
   والصوت بيتحفظ جوه الهدية نفسها (مشفر زي الصور)، والمستلم
   بيلاقي مشغل واضح بعد الرسالة.
   ============================================================ */
(function () {
  'use strict';
  var D = document;
  var el = function (id) { return D.getElementById(id); };
  var mk = function (tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };

  var MAX_MS = 30000;      /* أقصى مدة: نص دقيقة */
  var MAX_BYTES = 34000;   /* أقصى حجم للصوت نفسه، عشان الهدية تفضل في حدود المخزن */
  var MAX_URL = 48000;     /* بعد الترميز */
  var BPS = 10000;         /* كواليتي كلام واضحة وحجم صغير */

  var cur = '', rec = null, stream = null, chunks = [], total = 0, t0 = 0, tickT = null, guard = null, autoStopped = false;

  function setErr(m) { var e = el('xvErr'); if (e) e.textContent = m || ''; }
  function two(n) { return n < 10 ? ('0' + n) : ('' + n); }
  function fmt(ms) { var s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + two(s % 60); }
  function paintTime() {
    var t = el('xvTime'); if (!t) return;
    var ms = rec ? (Date.now() - t0) : 0;
    t.textContent = fmt(Math.min(ms, MAX_MS)) + ' / 0:30';
  }
  function pickMime() {
    var l = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
    for (var i = 0; i < l.length; i++) { try { if (window.MediaRecorder && MediaRecorder.isTypeSupported(l[i])) return l[i]; } catch (e) { } }
    return '';
  }
  function releaseStream() {
    if (stream) { try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { } stream = null; }
  }
  function stopTimers() {
    if (tickT) { clearInterval(tickT); tickT = null; }
    if (guard) { clearTimeout(guard); guard = null; }
  }
  function label(on) {
    var b = el('xvRec'); if (!b) return;
    b.textContent = on ? '■ وقف التسجيل' : '● ابدأ التسجيل';
    b.classList.toggle('on', !!on);
  }
  function finish() {
    var type = (chunks[0] && chunks[0].type) || 'audio/webm';
    var blob = new Blob(chunks, { type: type });
    chunks = []; total = 0; rec = null; stopTimers(); releaseStream(); label(false); paintTime();
    if (!blob.size) { setErr('التسجيل طلع فاضي. جرّب تاني.'); return; }
    var fr = new FileReader();
    fr.onload = function () {
      var u = String(fr.result || '');
      if (u.length > MAX_URL) { setErr('التسجيل طويل شوية على الحجم المسموح. جرّب تسجل أقصر.'); return; }
      cur = u; setErr(autoStopped ? 'وقفنا التسجيل عند الحد الأقصى للحجم. الصوت اتحفظ.' : '');
      autoStopped = false; showPrev();
    };
    fr.onerror = function () { setErr('مش قادرين نحفظ التسجيل. جرّب تاني.'); };
    fr.readAsDataURL(blob);
  }
  function stopRec() {
    if (!rec) return;
    try { rec.stop(); } catch (e) { }
  }
  function startRec() {
    setErr('');
    if (!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) {
      setErr('المتصفح ده مش بيسجل صوت. افتح الموقع من كروم أو سفاري وجرّب تاني.');
      return;
    }
    label(true); paintTime();
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } })
      .then(function (s) {
        stream = s;
        var m = pickMime(), opt = {};
        if (m) opt.mimeType = m;
        opt.audioBitsPerSecond = BPS;
        try { rec = new MediaRecorder(s, opt); }
        catch (e) { try { rec = new MediaRecorder(s); } catch (e2) { setErr('مش قادرين نشغل التسجيل. جرّب تاني.'); label(false); releaseStream(); return; } }
        chunks = []; total = 0; t0 = Date.now();
        rec.ondataavailable = function (ev) {
          if (ev.data && ev.data.size) { chunks.push(ev.data); total += ev.data.size; }
          if (total >= MAX_BYTES && rec && rec.state === 'recording') { autoStopped = true; stopRec(); }
        };
        rec.onstop = finish;
        rec.onerror = function () { setErr('حصلت مشكلة في التسجيل. جرّب تاني.'); stopTimers(); releaseStream(); rec = null; label(false); };
        try { rec.start(400); } catch (e) { setErr('مش قادرين نبدأ التسجيل. جرّب تاني.'); label(false); releaseStream(); rec = null; return; }
        tickT = setInterval(paintTime, 250);
        guard = setTimeout(function () { stopRec(); }, MAX_MS);
      })
      .catch(function (e) {
        label(false); paintTime(); rec = null; releaseStream();
        var n = String((e && (e.name || e.message)) || '');
        if (/NotAllowed|Permission|Security/i.test(n)) setErr('لازم تسمح للموقع بالميكروفون. من إعدادات المتصفح: الموقع ده ← الميكروفون ← سماح، وبعدين جرّب تاني.');
        else if (/NotFound|Devices/i.test(n)) setErr('مش لاقيين ميكروفون في الجهاز ده.');
        else setErr('مش قادرين نوصل للميكروفون. اتأكد إن مفيش تطبيق تاني شغال عليه وجرّب تاني.');
      });
  }
  function showPrev() {
    var box = el('xvPrev'), del = el('xvDel'), b = el('xvRec');
    if (!box) return;
    box.innerHTML = '';
    if (cur) {
      var a = mk('audio'); a.controls = true; a.preload = 'metadata'; a.src = cur; a.setAttribute('playsinline', '');
      box.appendChild(a); box.hidden = false;
      if (del) del.hidden = false;
      if (b) b.textContent = '● سجل تاني';
    } else {
      box.hidden = true; if (del) del.hidden = true; if (b) b.textContent = '● ابدأ التسجيل';
    }
  }
  function buildUI() {
    if (el('xVoiceBox')) return;
    var letter = el('fLetter'); if (!letter) return;
    var fld = letter.closest ? letter.closest('.fld') : null; if (!fld) return;
    var box = mk('details', 'xmore');
    box.id = 'xVoiceBox';
    box.innerHTML = '<summary>رسالة صوتية (اختياري)</summary><div class="moreIn">' +
      '<p class="note">سجّل صوتك إنت — لحد نص دقيقة. الصوت بيتشفر ويتحفظ جوه الهدية زي الصور بالظبط، ومحدش بيسمعه غير اللي معاه اللينك والباسورد.</p>' +
      '<div class="xvrow"><button type="button" class="xbtn xvrec" id="xvRec">● ابدأ التسجيل</button><span class="xvtime" id="xvTime">0:00 / 0:30</span></div>' +
      '<p class="xverr" id="xvErr"></p>' +
      '<div class="xvprev" id="xvPrev" hidden></div>' +
      '<button type="button" class="xbtn" id="xvDel" hidden>امسح الصوت</button>' +
      '</div>';
    var anchor = el('xSectBox') || fld;
    anchor.parentNode.insertBefore(box, anchor.nextSibling);
    el('xvRec').addEventListener('click', function () { if (rec) stopRec(); else startRec(); });
    el('xvDel').addEventListener('click', function () { cur = ''; setErr(''); showPrev(); });
  }

  /* ---------- جوه الهدية: مشغل واضح بعد الرسالة ---------- */
  function renderV() {
    var lw = D.querySelector('.letter-wrap');
    if (!lw || !lw.parentNode) return;
    var c = null; try { c = CFG; } catch (e) { }
    var v = String((c && c.voice) || '');
    var host = el('xvoice');
    if (!v || v.indexOf('data:audio') !== 0) { if (host && host.parentNode) host.parentNode.removeChild(host); return; }
    if (!host) {
      host = mk('section', 'xsecs xvoice'); host.id = 'xvoice';
      lw.parentNode.insertBefore(host, lw.nextSibling);
    }
    if (host.getAttribute('data-src') === v) return;
    host.setAttribute('data-src', v);
    var nm = String((c && c.sigName) || '').trim();
    host.innerHTML = '<div class="xsec"><div class="xvcard">' +
      '<svg class="xvico" viewBox="0 0 32 29" aria-hidden="true"><use href="#heartShape"/></svg>' +
      '<h2>رسالة صوتية' + (nm ? ' من ' + esc(nm) : '') + '</h2>' +
      '<p class="xvsub">دوس على التشغيل واسمعه</p>' +
      '<div class="xvaudio"></div></div></div>';
    var a = mk('audio'); a.controls = true; a.preload = 'metadata'; a.setAttribute('playsinline', ''); a.src = v;
    var slot = host.querySelector('.xvaudio'); if (slot) slot.appendChild(a);
  }

  function fillV(d) {
    cur = String((d && d.voice) || '');
    if (cur.indexOf('data:audio') !== 0) cur = '';
    setErr(''); showPrev();
  }

  function hook() {
    try {
      var _s = startSite;
      startSite = function () { var r = _s.apply(null, arguments); try { renderV(); } catch (e) { } return r; };
    } catch (e) { }
    try {
      var _n = normalize;
      normalize = function (d) { var o = _n(d); try { o.voice = (d && d.voice) || ''; } catch (e) { } return o; };
    } catch (e) { }
    try {
      var _f = fillForm;
      fillForm = function (d) { var r = _f.apply(null, arguments); try { fillV(d || {}); } catch (e) { } return r; };
    } catch (e) { }
    var sb = el('saveBtn');
    if (sb) sb.addEventListener('click', function () {
      setTimeout(function () {
        var setupEl = el('setup');
        if (!setupEl || setupEl.classList.contains('show')) return;   /* الحفظ وقف على خطأ */
        var raw = null; try { raw = localStorage.getItem('giftsite_v1'); } catch (e) { }
        if (!raw) return;
        var d = null; try { d = JSON.parse(raw); } catch (e) { return; }
        if (cur) d.voice = cur; else { try { delete d.voice; } catch (e) { } }
        try { localStorage.setItem('giftsite_v1', JSON.stringify(d)); } catch (e) { }
        try { CFG.voice = cur || ''; } catch (e) { }
        try { renderV(); } catch (e) { }
      }, 0);
    });
  }

  function init() {
    try { buildUI(); } catch (e) { }
    try { hook(); } catch (e) { }
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init);
  else init();
})();
