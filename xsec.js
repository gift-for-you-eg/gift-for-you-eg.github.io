/* ============================================================
   1) الأقسام الجاهزة: «أسباب بحبك» + «حكايتنا»
   بتظهر في الإعداد كخانة اختيارية (فاضية افتراضيًا) وبتتحفظ جوه
   الهدية نفسها، وبتترسم بعد الرسالة على طول لو المستخدم ملاها.
   ============================================================ */
(function () {
  'use strict';
  var D = document;
  var XG = window.XG = window.XG || {};

  XG.el = function (id) { return D.getElementById(id); };
  XG.mk = function (tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  XG.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };
  XG.FS = 'https://firestore.googleapis.com/v1/projects/hekayet-hobna/databases/(default)/documents/g';
  XG.COUNTER = 'https://firestore.googleapis.com/v1/projects/hekayet-hobna/databases/(default)/documents/gstat/count';
  XG.XED = null;
  XG.OV_MAX = 6;

  var el = XG.el, mk = XG.mk, esc = XG.esc;

  var WHY_SUGGEST = [
    'ضحكتك بتغيّر يومي كله',
    'بتسمعيني من غير ما أحكي',
    'معاكي حتى السكات ليه طعم',
    'بتفتكري التفاصيل اللي أنا بنساها',
    'بتخلّيني أحب نفسي أكتر'
  ];
  var MOM_HINT = ['أول مرة اتقابلنا', 'أول خروجة', 'يوم ما قلتلك بحبك'];

  function buildSectionUI() {
    if (el('xSectBox')) return;
    var letter = el('fLetter'); if (!letter) return;
    var fld = letter.closest ? letter.closest('.fld') : null; if (!fld) return;
    var box = mk('details', 'xmore');
    box.id = 'xSectBox';
    var whyHtml = '', i, j;
    for (i = 0; i < 5; i++) whyHtml += '<input type="text" maxlength="60" dir="auto" placeholder="' + (i === 0 ? 'مثال: ضحكتك بتغيّر يومي كله' : 'سطر قصير كمان') + '">';
    var momHtml = '';
    for (j = 0; j < 3; j++) momHtml += '<div class="xmrow"><input type="date" class="xd" aria-label="تاريخ اللحظة"><input type="text" class="xt" maxlength="70" dir="auto" placeholder="' + MOM_HINT[j] + '"></div>';
    box.innerHTML = '<summary>أقسام جاهزة (اختياري)</summary><div class="moreIn">' +
      '<label>أسباب بحبك <span class="opt">(لحد 5 سطور قصيرة)</span></label>' +
      '<div class="xwhy" id="xWhy">' + whyHtml + '</div>' +
      '<button type="button" class="xbtn" id="xWhyFill">املاها باقتراحات جاهزة</button>' +
      '<label>حكايتنا <span class="opt">(3 لحظات بتاريخ)</span></label>' +
      '<div class="xmom" id="xMom">' + momHtml + '</div>' +
      '<p class="note">أي سطر تسيبه فاضي مش هيظهر في الهدية. الأقسام دي بتظهر بعد الرسالة على طول، والتاريخ اختياري.</p>' +
      '</div>';
    fld.parentNode.insertBefore(box, fld.nextSibling);
    var fill = el('xWhyFill');
    if (fill) fill.addEventListener('click', function () {
      var ins = el('xWhy').querySelectorAll('input'), k;
      for (k = 0; k < ins.length; k++) if (!ins[k].value.trim() && WHY_SUGGEST[k]) ins[k].value = WHY_SUGGEST[k];
    });
    tieVisibility(box, fld);
    box.addEventListener('input', function () { try { previewX(); } catch (e) { } });
    box.addEventListener('change', function () { try { previewX(); } catch (e) { } });
    var setupEl = el('setup');
    if (setupEl) {
      setupEl.addEventListener('input', function () { try { previewX(); } catch (e) { } });
      setupEl.addEventListener('change', function () { try { previewX(); } catch (e) { } });
    }
  }

  /* الخطوات في up1.js بتخفي حقول بالتبادل. خانة الأقسام بتظهر مع خانة
     الرسالة وبس، عشان متفضلش ظاهرة في كل الخطوات. */
  function tieVisibility(box, fld) {
    if (!box || !fld) return;
    var sync = function () { box.style.display = fld.classList.contains('up-hide') ? 'none' : ''; };
    sync();
    try {
      if (window.MutationObserver) new MutationObserver(sync).observe(fld, { attributes: true, attributeFilter: ['class'] });
    } catch (e) { }
  }

  function readX() {
    var out = { ok: false, why: [], mom: [] }, i;
    if (!el('xWhy') || !el('xMom')) return out;
    out.ok = true;
    var wi = el('xWhy').querySelectorAll('input');
    for (i = 0; i < wi.length; i++) {
      var v = String(wi[i].value || '').replace(/\s+/g, ' ').trim();
      if (v) out.why.push(v.slice(0, 60));
    }
    var rows = el('xMom').querySelectorAll('.xmrow');
    for (i = 0; i < rows.length; i++) {
      var t = String(rows[i].querySelector('.xt').value || '').replace(/\s+/g, ' ').trim();
      if (!t) continue;
      out.mom.push({ d: rows[i].querySelector('.xd').value || '', t: t.slice(0, 70) });
    }
    out.why = out.why.slice(0, 5); out.mom = out.mom.slice(0, 3);
    return out;
  }

  function fillX(d) {
    if (!el('xWhy') || !el('xMom')) return;
    d = d || {};
    var i, wi = el('xWhy').querySelectorAll('input');
    for (i = 0; i < wi.length; i++) wi[i].value = (d.why && d.why[i]) || '';
    var rows = el('xMom').querySelectorAll('.xmrow');
    for (i = 0; i < rows.length; i++) {
      var m = (d.mom && d.mom[i]) || {};
      rows[i].querySelector('.xd').value = m.d || '';
      rows[i].querySelector('.xt').value = m.t || '';
    }
    if ((d.why && d.why.length) || (d.mom && d.mom.length)) { var b = el('xSectBox'); if (b) b.open = true; }
  }

  function fmtDate(v) {
    try { return new Date(v + 'T00:00:00').toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }); }
    catch (e) { return String(v || ''); }
  }

  function renderX() {
    var mid = el('midInvite'); if (!mid || !mid.parentNode) return;
    var c = null; try { c = CFG; } catch (e) { }
    var why = (c && c.why) || [], mom = (c && c.mom) || [], i;
    var host = el('xsecs');
    if (!why.length && !mom.length) { if (host) { host.innerHTML = ''; host.hidden = true; } return; }
    if (!host) {
      host = mk('section', 'xsecs'); host.id = 'xsecs';
      mid.parentNode.insertBefore(host, mid);
    }
    var h = '';
    if (why.length) {
      h += '<div class="xsec reveal"><h2>أسباب بحبك</h2><span class="xrule"></span><ul class="xwhy-list">';
      for (i = 0; i < why.length; i++) h += '<li dir="auto">' + esc(why[i]) + '</li>';
      h += '</ul></div>';
    }
    if (mom.length) {
      h += '<div class="xsec reveal"><h2>حكايتنا</h2><span class="xrule"></span><ol class="xtl">';
      for (i = 0; i < mom.length; i++) {
        var m = mom[i] || {}, dt = m.d ? fmtDate(m.d) : '';
        h += '<li>' + (dt ? '<span class="xdate">' + esc(dt) + '</span>' : '') + '<span class="xtx" dir="auto">' + esc(m.t || '') + '</span></li>';
      }
      h += '</ol></div>';
    }
    host.innerHTML = h; host.hidden = false;
    try { observeReveals(); } catch (e) { }
  }

  /* معاينة حية جوه خانة المعاينة بتاعة خطوات الإنشاء */
  function previewX() {
    var lv = D.querySelector('.up-lv'); if (!lv) return;
    var x = readX();
    var host = lv.querySelector('.x-lvpv');
    if (!x.why.length && !x.mom.length) { if (host && host.parentNode) host.parentNode.removeChild(host); return; }
    if (!host) {
      host = mk('div', 'x-lvpv');
      var anchor = lv.querySelector('.ltr') || lv.querySelector('.sur') || lv.lastChild;
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(host, anchor.nextSibling);
      else lv.appendChild(host);
    }
    var h = '', i;
    if (x.why.length) {
      h += '<div class="t2">أسباب بحبك</div><ul>';
      for (i = 0; i < x.why.length; i++) h += '<li>' + esc(x.why[i]) + '</li>';
      h += '</ul>';
    }
    if (x.mom.length) {
      h += '<div class="t2">حكايتنا</div><ul class="tl">';
      for (i = 0; i < x.mom.length; i++) h += '<li>' + (x.mom[i].d ? '<i>' + esc(fmtDate(x.mom[i].d)) + '</i> ' : '') + esc(x.mom[i].t) + '</li>';
      h += '</ul>';
    }
    host.innerHTML = h;
  }

  XG.renderX = renderX;
  XG.previewX = previewX;
  XG.readX = readX;
  XG.fillX = fillX;

  /* ============================================================
     التركيب: نلف دوال app.js من غير ما نلمس ملفه
     ============================================================ */
  function hook() {
    try {
      var _start = startSite;
      startSite = function () {
        var r = _start.apply(null, arguments);
        try { renderX(); } catch (e) { }
        return r;
      };
    } catch (e) { }

    try {
      var _norm = normalize;
      normalize = function (d) {
        var o = _norm(d);
        try { o.why = (d && d.why) || []; o.mom = (d && d.mom) || []; } catch (e) { }
        return o;
      };
    } catch (e) { }

    try {
      var _fill = fillForm;
      fillForm = function (d) { var r = _fill.apply(null, arguments); try { fillX(d || {}); } catch (e) { } return r; };
    } catch (e) { }

    try {
      var _show = showSetup;
      showSetup = function () {
        var r = _show.apply(null, arguments);
        setTimeout(function () { try { previewX(); } catch (e) { } }, 60);
        return r;
      };
    } catch (e) { }

    var sb = el('saveBtn');
    if (sb) sb.addEventListener('click', function () {
      setTimeout(function () {
        var setupEl = el('setup');
        if (!setupEl || setupEl.classList.contains('show')) return;   /* الحفظ وقف على خطأ */
        var raw = null; try { raw = localStorage.getItem('giftsite_v1'); } catch (e) { }
        if (!raw) return;
        var d = null; try { d = JSON.parse(raw); } catch (e) { return; }
        var x = readX();
        if (x.ok) { d.why = x.why; d.mom = x.mom; }
        var ed = XG.XED;
        if (ed) {
          if (ed.pwh) { d.pwh = ed.pwh; d.pwlen = ed.pwlen; }
          if (ed.pw) { try { localStorage.setItem('giftsite_v1_pw', ed.pw); } catch (e) { } }
        }
        try { localStorage.setItem('giftsite_v1', JSON.stringify(d)); } catch (e) { }
        try {
          CFG.why = d.why; CFG.mom = d.mom;
          if (ed && ed.pwh) { CFG.pwh = d.pwh; CFG.pwlen = d.pwlen; }
        } catch (e) { }
        if (ed) { try { myGiftRecord({ id: MYG_CUR, pw: ed.pw || '' }); } catch (e) { } }
        try { renderX(); } catch (e) { }
      }, 0);
    });
  }

  function init() {
    try { buildSectionUI(); } catch (e) { }
    try { hook(); } catch (e) { }
    setTimeout(function () { try { previewX(); } catch (e) { } }, 900);
    setTimeout(function () { try { previewX(); } catch (e) { } }, 2500);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init);
  else init();
})();
