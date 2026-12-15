/* ============================================================
   5) الرسالة الصوتية — xvoice.js
   صاحب الهدية بيسجل صوته (لحد 30 ثانية) من صفحة الإنشاء، والصوت
   بيتحفظ جوه الهدية نفسها مع الصور (مشفر، جوّه نفس المستند)،
   والمستلم بيلاقي مشغل واضح بعد الرسالة — من غير تشغيل تلقائي.

   التخزين: الصوت بيتحول base64 وبيتحفظ في نفس حقل الهدية المشفر
   في Firestore. مقاس 30 ثانية عند 12 كيلوبت/ثانية = 45 كيلو بايت
   تقريبًا (60 كيلو بعد base64)، وده بيدخل في حدود المستند (1 ميجا)
   بسهولة، فمفيش أي تخزين مدفوع ولا خدمة تانية.
   ============================================================ */
(function () {
  'use strict';

  var D = document;
  function el(id) { return D.getElementById(id); }
  function mk(tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  var MAX_MS = 30000;      /* أقصى مدة: نص دقيقة */
  var BPS = 12000;         /* 12 كيلوبت/ثانية: كلام واضح وحجم صغير */
  var MAX_BYTES = 48000;   /* أقصى حجم للصوت الخام (يكفي 30 ثانية في أسوأ حالة) */
  var MAX_URL = 68000;     /* أقصى طول بعد base64 (حماية أخيرة) */
  var CAP_BODY = 620000;   /* سقف حجم الهدية لما يبقى فيها صوت (مستند Firestore بيقبل لحد ~1,048,487 بايت) */

  var cur = '';            /* الصوت الحالي كـ data URL */
  var rec = null, stream = null, chunks = [], total = 0, t0 = 0;
  var tickT = null, guard = null, capStop = false, micOff = false, pending = false;

  /* ---------- أدوات صغيرة ---------- */
  function two(n) { return n < 10 ? ('0' + n) : ('' + n); }
  function fmt(ms) { var s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + two(s % 60); }
  /* تسجيل MediaRecorder بيطلع WebM من غير مدة في الميتاداتا، فالمشغل بيقول 0:00
     ومش بيقدر يتقدم/يتأخر. الحل المعتاد: نطلب منه يقفز لآخر حاجة، أول ما يعرف
     المدة الحقيقية نرجّعه لأول الصفر — وبعدها الطول بيظهر والتقديم بيشتغل. */
  function fixDur(a) {
    if (!a) return;
    var done = false, probing = false, t = null;
    function real() { return isFinite(a.duration) && a.duration > 0; }
    function back() { try { a.currentTime = 0; } catch (e) { } }
    function stop() { if (t) { clearTimeout(t); t = null; } }
    function probe() {
      if (done) return;
      if (real()) { done = true; stop(); return; }
      if (probing) return;
      probing = true;
      try { a.currentTime = 1e7; } catch (e) { }
      t = setTimeout(function () { if (!done) back(); }, 2500);
    }
    a.addEventListener('loadedmetadata', function () { if (real()) { done = true; stop(); } else probe(); });
    a.addEventListener('durationchange', function () { if (real()) { done = true; stop(); if (probing) back(); } });
    a.addEventListener('timeupdate', function () { if (!done && real()) { done = true; stop(); if (probing) back(); } });
    if (a.readyState >= 1) probe();
  }
  function setErr(m) { var e = el('xvErr'); if (e) e.textContent = m || ''; }
  function setLeft(m) { var e = el('xvLeft'); if (e) e.textContent = m || ''; }
  function canRecord() {
    try {
      return !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.Blob && window.FileReader);
    } catch (e) { return false; }
  }
  function pickMime() {
    var l = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4;codecs=mp4a.40.2', 'audio/mp4'];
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

  /* ---------- شريط التقدم + حالات الزرار ---------- */
  function paint(ms) {
    var t = el('xvTime'), bar = el('xvBar'), fill = bar ? bar.querySelector('i') : null;
    var spent = Math.min(ms || 0, MAX_MS);
    if (t) t.textContent = fmt(spent) + ' / 0:30';
    if (fill) fill.style.width = Math.round(spent / MAX_MS * 100) + '%';
    if (bar) bar.hidden = !rec;
    if (rec) {
      var left = Math.ceil((MAX_MS - spent) / 1000);
      setLeft(left <= 5 ? ('فاضل ' + left + ' ثانية وبيقفل لوحده') : '');
    } else setLeft('');
  }
  function label(on, hasClip) {
    var b = el('xvRec'); if (!b) return;
    b.textContent = on ? '■ وقف التسجيل' : (hasClip ? '● سجل تاني' : '● ابدأ التسجيل');
    b.classList.toggle('on', !!on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  /* ---------- التسجيل ---------- */
  function startRec() {
    if (rec || pending) return;
    setErr(''); setLeft('');
    if (!canRecord()) { setErr('المتصفح ده مش بيسجل صوت. افتح الموقع من كروم أو سفاري وجرّب تاني.'); return; }
    var recBtn = el('xvRec');
    pending = true;
    if (recBtn) recBtn.disabled = true;
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } })
      .then(function (s) {
        pending = false;
        if (recBtn) recBtn.disabled = false;   /* الزرار يفضل شغال عشان المستخدم يقدر يوقف */
        stream = s;
        var m = pickMime(), opt = { audioBitsPerSecond: BPS };
        if (m) opt.mimeType = m;
        try { rec = new MediaRecorder(s, opt); }
        catch (e) { try { rec = new MediaRecorder(s); } catch (e2) { rec = null; } }
        if (!rec) { setErr('مش قادرين نشغل التسجيل على المتصفح ده. جرّب من كروم.'); releaseStream(); if (recBtn) recBtn.disabled = false; return; }
        chunks = []; total = 0; capStop = false; t0 = Date.now();
        rec.ondataavailable = function (ev) {
          if (ev.data && ev.data.size) { chunks.push(ev.data); total += ev.data.size; }
          if (total >= MAX_BYTES && rec && rec.state === 'recording') { capStop = true; stopRec(); }
        };
        rec.onstop = finish;
        rec.onerror = function () {
          setErr('حصلت مشكلة في التسجيل. جرّب تاني.');
          stopTimers(); releaseStream(); rec = null; label(false, !!cur); paint(0);
          if (recBtn) recBtn.disabled = false;
        };
        try { rec.start(500); } catch (e) {
          setErr('مش قادرين نبدأ التسجيل. جرّب تاني.');
          releaseStream(); rec = null; label(false, !!cur);
          if (recBtn) recBtn.disabled = false; return;
        }
        label(true, false); paint(0);
        tickT = setInterval(function () { paint(Date.now() - t0); }, 200);
        guard = setTimeout(function () { stopRec(); }, MAX_MS);
      })
      .catch(function (e) {
        pending = false;
        if (recBtn) recBtn.disabled = false;
        label(false, !!cur); paint(0);
        var n = String((e && (e.name || e.message)) || '');
        if (/NotAllowed|Permission|Security/i.test(n)) {
          micOff = true;
          var b = el('xvRec'); if (b) b.style.display = 'none';
          var row = b && b.parentNode; if (row) row.style.display = 'none';
          setErr('الميكروفون مقفول للموقع ده. عشان تسجل صوتك، اسمح للميكروفون من إعدادات المتصفح (الموقع ← الميكروفون ← سماح) وبعدين حدّث الصفحة.');
        } else if (/NotFound|Devices/i.test(n)) {
          setErr('مش لاقيين ميكروفون في الجهاز ده. تقدر تعمل الهدية من غيره عادي.');
        } else {
          setErr('مش قادرين نوصل للميكروفون. اقفل أي تطبيق تاني بيستخدمه وجرّب تاني.');
        }
      });
  }

  function stopRec() {
    if (!rec) return;
    try { rec.stop(); } catch (e) { }
  }

  function finish() {
    var type = (chunks[0] && chunks[0].type) || 'audio/webm';
    var blob = new Blob(chunks, { type: type });
    var secs = Math.min(Date.now() - t0, MAX_MS);
    chunks = []; total = 0; rec = null; stopTimers(); releaseStream();
    var recBtn = el('xvRec'); if (recBtn) recBtn.disabled = false;
    paint(secs); label(false, !!cur);   /* الوقت المسجَّل / الحد الأقصى (0:06 / 0:30) */
    if (!blob.size) { setErr('التسجيل طلع فاضي. جرّب تاني.'); return; }
    var fr = new FileReader();
    fr.onload = function () {
      var u = String(fr.result || '');
      if (u.length > MAX_URL) { setErr('التسجيل طويل على المساحة المتاحة. جرّب تسجل أقصر شوية.'); return; }
      cur = u;
      setErr(capStop
        ? 'وقفنا التسجيل عند الحد الأقصى للمساحة (المتصفح ده بيسجل بحجم أكبر). الصوت اتحفظ — تقدر تسجله تاني أقصر.'
        : '');
      capStop = false;
      paint(secs); label(false, true); showPrev();
      try { if (typeof CFG === 'object' && CFG) CFG.voice = cur; } catch (e) { }
      var l = el('xvLen');
      if (l) l.textContent = 'مدة التسجيل: ' + fmt(secs) + ' • حجمه ' + Math.round(u.length / 1024) + ' كيلو';
    };
    fr.onerror = function () { setErr('مش قادرين نحفظ التسجيل. جرّب تاني.'); };
    fr.readAsDataURL(blob);
  }

  /* ---------- المعاينة جوه صفحة الإنشاء ---------- */
  function showPrev() {
    var box = el('xvPrev'), del = el('xvDel'), len = el('xvLen');
    if (!box) return;
    box.innerHTML = '';
    if (cur) {
      var a = mk('audio');
      a.controls = true; a.preload = 'metadata'; a.setAttribute('playsinline', '');
      a.setAttribute('aria-label', 'تسجيلك الصوتي');
      a.src = cur;
      box.appendChild(a); box.hidden = false; fixDur(a);
      if (del) del.hidden = false;
      label(false, true);
    } else {
      box.hidden = true;
      if (del) del.hidden = true;
      if (len) len.textContent = '';
      label(false, false);
    }
  }

  /* ---------- بناء الخانة في الإعداد ---------- */
  function styleOnce() {
    if (el('xvStyle')) return;
    var s = mk('style'); s.id = 'xvStyle';
    s.textContent =
      '#xVoiceBox .xvbar{height:4px;border-radius:99px;background:rgba(246,201,204,.16);overflow:hidden;margin:8px 0 0}' +
      '#xVoiceBox .xvbar i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#f3a3a9,#d97b86);transition:width .2s linear}' +
      '#xVoiceBox .xvleft{font-size:12px;color:#f3a3a9;margin:6px 0 0;text-align:center;min-height:0}' +
      '#xVoiceBox .xvlen{font-size:12px;color:rgba(246,201,204,.7);margin:6px 0 0;text-align:center}' +
      '#xVoiceBox .xvrec[disabled]{opacity:.6}' +
      /* الوقت المسجَّل / الحد الأقصى: أرقام لاتينية في صفحة عربية، فبنعزلها */
      '#xVoiceBox .xvtime{direction:ltr;unicode-bidi:isolate;display:inline-block}' +
      /* الهدايا من غير عالم: الخلفية فاتحة، فالكارت والكلام بيبقوا فاتحين وغامقين عشان يتقروا */
      'html:not([data-world]) #xvoice .xvcard{background:linear-gradient(180deg,#fffdfa,#fdf2ee);border-color:rgba(226,170,160,.55);box-shadow:0 18px 40px -30px rgba(120,70,70,.5)}' +
      'html:not([data-world]) #xvoice h2{color:#7c3d55}' +
      'html:not([data-world]) #xvoice .xvsub{color:rgba(124,61,85,.72)}' +
      'html:not([data-world]) #xvoice .xvno{color:#b3564f}';
    (D.head || D.documentElement).appendChild(s);
  }

  function buildUI() {
    if (el('xVoiceBox')) return;
    if (!canRecord()) return;                 /* المتصفح مش بيسجل صوت: الخانة مش بتظهر خالص */
    var letter = el('fLetter'); if (!letter) return;
    var fld = letter.closest ? letter.closest('.fld') : null; if (!fld) return;
    styleOnce();
    var box = mk('details', 'xmore');
    box.id = 'xVoiceBox';
    box.innerHTML = '<summary>رسالة صوتية بصوتك (اختياري)</summary><div class="moreIn">' +
      '<p class="note">سجّل صوتك إنت — لحد نص دقيقة. الصوت بيتحفظ جوه الهدية مشفر زي الصور، ومحدش يسمعه غير اللي معاه اللينك والباسورد.</p>' +
      '<div class="xvrow"><button type="button" class="xbtn xvrec" id="xvRec" aria-pressed="false">● ابدأ التسجيل</button>' +
      '<span class="xvtime" id="xvTime">0:00 / 0:30</span></div>' +
      '<div class="xvbar" id="xvBar" hidden><i></i></div>' +
      '<p class="xvleft" id="xvLeft"></p>' +
      '<p class="xverr" id="xvErr"></p>' +
      '<div class="xvprev" id="xvPrev" hidden></div>' +
      '<p class="xvlen" id="xvLen"></p>' +
      '<button type="button" class="xbtn" id="xvDel" hidden>امسح الصوت</button>' +
      '</div>';
    var anchor = el('xSectBox') || fld;
    anchor.parentNode.insertBefore(box, anchor.nextSibling);
    el('xvRec').addEventListener('click', function () { if (rec) stopRec(); else if (!pending) startRec(); });
    el('xvDel').addEventListener('click', function () {
      cur = ''; setErr(''); setLeft(''); showPrev(); paint(0);
      try { if (typeof CFG === 'object' && CFG) CFG.voice = ''; } catch (e) { }
    });
    showPrev();
  }

  /* ---------- جوه الهدية: المشغل اللي المستلم بيشوفه ---------- */
  function renderV() {
    var lw = D.querySelector('.letter-wrap');
    if (!lw || !lw.parentNode) return;
    var c = null; try { c = CFG; } catch (e) { }
    var v = String((c && c.voice) || '');
    var host = el('xvoice');
    if (v.indexOf('data:audio') !== 0) { if (host && host.parentNode) host.parentNode.removeChild(host); return; }
    if (!host) {
      host = mk('section', 'xsecs xvoice');
      host.id = 'xvoice';
      lw.parentNode.insertBefore(host, lw.nextSibling);
    }
    if (host.getAttribute('data-src') === v) return;
    host.setAttribute('data-src', v);
    var nm = String((c && c.sigName) || '').trim();
    host.innerHTML = '<div class="xsec reveal"><div class="xvcard">' +
      '<svg class="xvico" viewBox="0 0 32 29" aria-hidden="true"><use href="#heartShape"/></svg>' +
      '<h2>رسالة صوتية' + (nm ? ' من ' + esc(nm) : '') + '</h2>' +
      '<p class="xvsub">دوس على التشغيل واسمعها</p>' +
      '<div class="xvaudio"></div>' +
      '<p class="xvsub xvno" hidden>المتصفح ده مش قادر يشغل الصوت. جرّب تفتح الهدية من كروم أو سفاري.</p>' +
      '</div></div>';
    var a = mk('audio');
    a.controls = true; a.preload = 'metadata'; a.setAttribute('playsinline', '');
    a.setAttribute('aria-label', 'رسالة صوتية');
    a.src = v;
    a.addEventListener('error', function () {
      var n = host.querySelector('.xvno'); if (n) n.hidden = false;
    });
    var slot = host.querySelector('.xvaudio'); if (slot) slot.appendChild(a);
    fixDur(a);
    try { if (typeof observeReveals === 'function') observeReveals(); } catch (e) { }
  }

  /* ---------- التوصيل بـ app.js من غير ما نلمس ملفه ---------- */
  function hook() {
    /* الصوت بيدخل في الهدية وقت تجهيز البيانات، مش بعد الحفظ */
    try {
      var _pf = payloadFor;
      payloadFor = async function () {
        var d = await _pf.apply(null, arguments);
        try {
          if (cur) {
            d.voice = cur;
            try { SHORT_MAX = CAP_BODY; } catch (e) { }   /* مساحة أكبر للصور لما فيه صوت */
          } else {
            try { delete d.voice; } catch (e) { }
          }
        } catch (e) { }
        return d;
      };
    } catch (e) { }

    try {
      var _norm = normalize;
      normalize = function (d) {
        var o = _norm(d);
        try {
          var v = String((d && d.voice) || '');
          o.voice = v.indexOf('data:audio') === 0 ? v : '';
        } catch (e) { }
        return o;
      };
    } catch (e) { }

    try {
      var _fill = fillForm;
      fillForm = function (d) {
        var r = _fill.apply(null, arguments);
        try {
          var v = String((d && d.voice) || '');
          cur = v.indexOf('data:audio') === 0 ? v : '';
          setErr(''); setLeft(''); paint(0); showPrev();
        } catch (e) { }
        return r;
      };
    } catch (e) { }

    try {
      var _start = startSite;
      startSite = function () {
        var r = _start.apply(null, arguments);
        try { renderV(); } catch (e) { }
        return r;
      };
    } catch (e) { }

    try {
      var _show = showSetup;
      showSetup = function () {
        var r = _show.apply(null, arguments);
        setTimeout(function () { try { buildUI(); } catch (e) { } }, 30);
        return r;
      };
    } catch (e) { }

    /* الحفظ: الصوت بيدخل المخزن المحلي مع باقي الهدية، وبيتقرا منه في التعديل */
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
        try { if (typeof CFG === 'object' && CFG) CFG.voice = cur || ''; } catch (e) { }
      }, 0);
    });
  }

  function init() {
    try { buildUI(); } catch (e) { }
    try { hook(); } catch (e) { }
    try { if (typeof CFG === 'object' && CFG && CFG.voice) { cur = String(CFG.voice); showPrev(); } } catch (e) { }
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init);
  else init();
})();
