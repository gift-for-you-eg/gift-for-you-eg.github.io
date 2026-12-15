/* ============================================================
   social.js — دليل اجتماعي حقيقي في صفحة البداية (باسورد الحب)
   ------------------------------------------------------------
   • الرقم بيتقرا لايف من نفس عدّاد الموقع على Firebase، قراءة بس.
     الملف ده مش بيكتب أي حاجة في العدّاد، فمستحيل يزوّد الرقم
     أو يعدّ هدية مرتين. و‏?test=1 أصلاً مالوش علاقة بيه:
     هو بيمنع الكتابة، والملف ده مش بيكتب من الأساس.
   • مفيش رقم ولا نجمة ولا رأي مكتوب بإيد. لو العدّاد مش راضي
     يفتح، أو الرقم صغير أوي، الرقم مش بيظهر خالص: ولا صفر،
     ولا صندوق فاضي، ولا كلمة «خطأ».
   • لو الشخص جاي يفتح هدية (لينك فيه ?s=…) الملف مش بيعمل
     أي طلب خالص: الدليل الاجتماعي بتاع صفحة البداية بس.
   • بيتحمّل من lines.js وبيحقن نفسه جوه #hhLand لوحده،
     ومش بيلمس index.html ولا app.js.
   ============================================================ */
(function () {
  'use strict';
  if (window.__sproofLoaded) return;
  window.__sproofLoaded = true;

  var D = document;

  var CFG = {
    /* نفس عنوان العدّاد اللي xsec.js بيحطه، ومكتوب هنا كمان لو الملفات اتحمّلت بترتيب تاني */
    counter: (window.XG && window.XG.COUNTER) ||
      'https://firestore.googleapis.com/v1/projects/hekayet-hobna/databases/(default)/documents/gstat/count',
    minCount: 3,              /* أقل من كده منعرضش رقم (مش صادق إنه دليل) */
    timeoutMs: 4500,          /* بعد كده نعرض سطور الميزات من غير رقم، ولو الرقم وصل بعدين نلحقه */
    chipsWithoutCount: true   /* لو الرقم مش متاح: تفضل سطور الميزات بس (كلها حقائق ثابتة) */
  };

  /* سطور الميزات: كلها حاجات موجودة فعلًا في الموقع */
  var LINES = [
    'مجاني بالكامل · بلا إعلانات',
    'من غير حساب ولا تسجيل',
    'عربي 100% · من الموبايل',
    'باسورد وعدّاد وظرف في هدية واحدة'
  ];

  var CSS =
    '#sproof{position:relative;margin:4px 0 18px;padding:14px 16px 13px;text-align:right;direction:rtl;' +
      'background:linear-gradient(180deg,rgba(255,255,255,.075),rgba(255,255,255,.035));' +
      'border:1px solid rgba(244,185,164,.3);border-radius:18px;' +
      'box-shadow:0 14px 34px -24px rgba(0,0,0,.95),inset 0 1px 0 rgba(255,255,255,.1);' +
      '-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);' +
      'font-family:"Cairo","Segoe UI",Tahoma,sans-serif}' +
    '#sproof [hidden]{display:none!important}' +
    '#sproof .spc{display:flex;align-items:center;justify-content:flex-start;gap:8px;flex-wrap:wrap}' +
    '#sproof .spc-i{font-size:14px;line-height:1;color:#f0a5a0;text-shadow:0 0 10px rgba(240,165,143,.7)}' +
    '#sproof .spc-n{font:700 21px/1 "Cairo",sans-serif;color:#ffe3cf;font-variant-numeric:tabular-nums;' +
      'letter-spacing:.01em;text-shadow:0 0 18px rgba(240,165,143,.45)}' +
    '#sproof .spc-l{font:400 13px/1.55 "Cairo",sans-serif;color:rgba(251,241,234,.92)}' +
    '#sproof .spc-sep{height:1px;margin:11px 0 10px;' +
      'background:linear-gradient(90deg,transparent,rgba(244,185,164,.38),transparent)}' +
    '#sproof ul{list-style:none;margin:0;padding:0}' +
    '#sproof li{position:relative;padding-right:17px;margin:0 0 4px;' +
      'font:400 12.5px/1.7 "Cairo",sans-serif;color:rgba(251,241,234,.86)}' +
    '#sproof li:last-child{margin-bottom:0}' +
    '#sproof li::before{content:"\u2713";position:absolute;right:0;top:0;font-size:10.5px;line-height:1.9;' +
      'color:#f0a5a0}' +
    '@media (max-width:344px){#sproof{padding:12px 13px 11px}#sproof li{font-size:12px}}' +
    '@media (prefers-reduced-motion:reduce){#sproof .spc-i,#sproof .spc-n{text-shadow:none}}' +
    /* سطر العدّاد القديم في xui.js (#xCount) بيعرض نفس الرقم من غير تنسيق — منعرضهوش مرتين */
    '#xCount{display:none!important}';

  var tries = 0, settled = false, count = 0, ok = false, done = false, asked = false;

  function addCss() {
    try {
      if (D.getElementById('spCss')) return;
      var st = D.createElement('style');
      st.id = 'spCss';
      st.textContent = CSS;
      (D.head || D.documentElement).appendChild(st);
    } catch (e) { }
  }

  function build() {
    var sec = D.createElement('section');
    sec.id = 'sproof';
    sec.className = 'sproof';
    sec.setAttribute('aria-label', 'معلومات عن الموقع');

    var row = D.createElement('div');
    row.className = 'spc';
    row.hidden = true;

    var ic = D.createElement('span');
    ic.className = 'spc-i';
    ic.setAttribute('aria-hidden', 'true');
    ic.textContent = '\u2665';

    var num = D.createElement('b');
    num.className = 'spc-n';
    num.id = 'spN';

    var lbl = D.createElement('span');
    lbl.className = 'spc-l';
    lbl.textContent = 'هدية اتعملت لحد دلوقتي';

    row.appendChild(ic); row.appendChild(num); row.appendChild(lbl);

    var sep = D.createElement('div');
    sep.className = 'spc-sep';
    sep.hidden = true;

    var ul = D.createElement('ul');
    ul.className = 'sp-list';
    for (var i = 0; i < LINES.length; i++) {
      var li = D.createElement('li');
      li.textContent = LINES[i];
      ul.appendChild(li);
    }

    sec.appendChild(row);
    sec.appendChild(sep);
    sec.appendChild(ul);
    return sec;
  }

  function render() {
    try {
      var land = D.getElementById('hhLand');
      if (!land) return false;
      if (D.getElementById('sproof')) { done = true; return true; }

      addCss();
      var sec = build();
      var host = land.querySelector('.in') || land;
      var steps = host.querySelector('.steps');
      if (steps && steps.parentNode) steps.parentNode.insertBefore(sec, steps);
      else host.appendChild(sec);

      if (ok && count >= CFG.minCount) {
        var num = D.getElementById('spN');
        var row = sec.querySelector('.spc');
        var sep = sec.querySelector('.spc-sep');
        if (num) num.textContent = String(count);
        if (row) row.hidden = false;
        if (sep) sep.hidden = false;
      } else if (!CFG.chipsWithoutCount) {
        if (sec.parentNode) sec.parentNode.removeChild(sec);
      }
      done = true;
      return true;
    } catch (e) { done = true; return false; }
  }

  function parseCount(j) {
    try {
      var f = j && j.fields && j.fields.n;
      var raw = f && (f.integerValue != null ? f.integerValue : f.doubleValue);
      var n = parseInt(raw, 10);
      return isFinite(n) ? n : 0;
    } catch (e) { return 0; }
  }

  function settle(n) {
    if (settled) return;
    settled = true;
    if (n >= CFG.minCount) { count = n; ok = true; }
    pump();
  }

  /* الرقم وصل بعد ما عرضنا سطور الميزات: نلحقه من غير ما نعيد رسم حاجة */
  function upgrade(n) {
    if (n < CFG.minCount) return;
    count = n; ok = true;
    try {
      var sec = D.getElementById('sproof');
      if (!sec) { pump(); return; }
      var row = sec.querySelector('.spc');
      if (row && !row.hidden) return;
      var num = D.getElementById('spN');
      if (num) num.textContent = String(n);
      if (row) row.hidden = false;
      var sep = sec.querySelector('.spc-sep');
      if (sep) sep.hidden = false;
    } catch (e) { }
  }

  function read() {
    if (asked) return;
    asked = true;
    var over = false;
    var timer = setTimeout(function () {
      if (over) return;
      over = true;
      settle(0);
    }, CFG.timeoutMs);

    try {
      if (typeof window.fetch !== 'function') { clearTimeout(timer); over = true; settle(0); return; }
      window.fetch(CFG.counter, { method: 'GET', mode: 'cors', credentials: 'omit', cache: 'no-store' })
        .then(function (r) { if (!r || !r.ok) throw new Error('http'); return r.json(); })
        .then(function (j) {
          var n = parseCount(j);
          if (over) { upgrade(n); return; }
          clearTimeout(timer); over = true; settle(n);
        })
        .catch(function () {
          if (over) return;
          clearTimeout(timer); over = true; settle(0);
        });
    } catch (e) {
      if (!over) { clearTimeout(timer); over = true; settle(0); }
    }
  }

  function pump() {
    if (done) return;
    if (settled && D.getElementById('hhLand')) { render(); return; }
    if (++tries > 70) return;            /* ~14 ثانية وبعدها نسيبها */
    setTimeout(pump, 200);
  }

  /* لينك هدية (?s=…) = الشخص جاي يفتح هدية، مش محتاج الدليل الاجتماعي ولا طلب زيادة */
  function isGiftLink() {
    try { return /[?&]s=/.test(location.search); } catch (e) { return false; }
  }

  function start() {
    if (isGiftLink()) return;
    read();
    pump();
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
})();
