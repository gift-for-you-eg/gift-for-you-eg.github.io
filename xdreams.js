/* ============================================================
   6) «أحلامنا»
   اللي بيعمل الهدية بيكتب أحلامهم، والمستلم بيلاقي قسم بيعلم فيه
   على اللي نفسه فيه. العلامات بتتحفظ على جهاز المستلم نفسه
   (المخزن المجاني بيقبل «إنشاء» بس ومش بيقبل تعديل مستند)،
   فالعلامة بتفضل موجودة لو فتح نفس اللينك تاني من نفس الموبايل.
   ============================================================ */
(function () {
  'use strict';
  var D = document;
  var el = function (id) { return D.getElementById(id); };
  var mk = function (tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };

  var MAXN = 8, MAXLEN = 90;

  function lines() {
    var t = el('xDrTxt'); if (!t) return [];
    return String(t.value || '').split('\n').map(function (x) { return x.replace(/\s+/g, ' ').trim(); })
      .filter(Boolean).slice(0, MAXN).map(function (x) { return x.slice(0, MAXLEN); });
  }
  function buildUI() {
    if (el('xDrBox')) return;
    var letter = el('fLetter'); if (!letter) return;
    var fld = letter.closest ? letter.closest('.fld') : null; if (!fld) return;
    var box = mk('details', 'xmore');
    box.id = 'xDrBox';
    box.innerHTML = '<summary>أحلامنا (اختياري)</summary><div class="moreIn">' +
      '<label>اللي نفسنا نعمله مع بعض <span class="opt">(سطر لكل حلم، لحد 8)</span></label>' +
      '<div class="gl ic-pen"><textarea id="xDrTxt" maxlength="700" rows="4" dir="auto" placeholder="نسافر مع بعض&#10;نعمل بيتنا&#10;نفضل زي ما إحنا"></textarea></div>' +
      '<p class="note">هيظهر قسم «أحلامنا» في الهدية، واللي هيستلم هيعلّم على اللي نفسه فيه.</p>' +
      '</div>';
    var anchor = el('xVoiceBox') || el('xSectBox') || fld;
    anchor.parentNode.insertBefore(box, anchor.nextSibling);
  }
  function fillD(d) {
    var t = el('xDrTxt'); if (!t) return;
    t.value = ((d && d.dreams) || []).join('\n');
    if (t.value) { var b = el('xDrBox'); if (b) b.open = true; }
  }

  /* ---------- مفتاح التخزين على جهاز المستلم ---------- */
  function giftKey() {
    var s = '';
    try { s = String(new URLSearchParams(location.search).get('s') || ''); } catch (e) { s = String(location.search || ''); }
    if (!s) s = String(location.hash || location.pathname || 'g');
    var h = 5381, i;
    for (i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return 'hb_dr_' + h.toString(36);
  }
  function loadTicks() {
    try { var a = JSON.parse(localStorage.getItem(giftKey()) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function saveTicks(a) { try { localStorage.setItem(giftKey(), JSON.stringify(a)); } catch (e) { } }

  function renderD() {
    var mid = el('midInvite'); if (!mid || !mid.parentNode) return;
    var c = null; try { c = CFG; } catch (e) { }
    var list = (c && c.dreams) || [], i;
    var host = el('xdreams');
    if (!list.length) { if (host && host.parentNode) host.parentNode.removeChild(host); return; }
    if (!host) { host = mk('section', 'xsecs xdreams'); host.id = 'xdreams'; mid.parentNode.insertBefore(host, mid); }
    var h = '<div class="xsec"><h2>أحلامنا</h2><span class="xrule"></span>' +
      '<p class="xdsub">علّم على اللي نفسك فيه</p><ul class="xdlist">';
    for (i = 0; i < list.length; i++) {
      h += '<li><label><input type="checkbox" data-i="' + i + '" aria-label="' + esc(list[i]) + '"><span dir="auto">' + esc(list[i]) + '</span></label></li>';
    }
    h += '</ul><p class="xdcount" id="xdCount"></p><p class="xdnote">العلامات بتتحفظ على الجهاز ده لوحد.</p></div>';
    host.innerHTML = h;
    var boxes = host.querySelectorAll('input[type=checkbox]');
    var ticks = loadTicks();
    function count() {
      var n = 0, k;
      for (k = 0; k < boxes.length; k++) {
        var on = boxes[k].checked;
        var lb = boxes[k].closest ? boxes[k].closest('label') : null;
        if (lb && lb.classList) lb.classList.toggle('on', on);
        if (on) n++;
      }
      var cnt = el('xdCount');
      if (cnt) cnt.textContent = n ? ('اخترت ' + n + ' من ' + boxes.length) : ('فيه ' + boxes.length + ' أحلام مستنياك');
    }
    for (i = 0; i < boxes.length; i++) {
      boxes[i].checked = ticks.indexOf(i) !== -1;
      boxes[i].addEventListener('change', function () {
        var a = [], k;
        for (k = 0; k < boxes.length; k++) if (boxes[k].checked) a.push(k);
        saveTicks(a); count();
      });
    }
    count();
  }

  function hook() {
    try {
      var _s = startSite;
      startSite = function () { var r = _s.apply(null, arguments); try { renderD(); } catch (e) { } return r; };
    } catch (e) { }
    try {
      var _n = normalize;
      normalize = function (d) { var o = _n(d); try { o.dreams = (d && d.dreams) || []; } catch (e) { } return o; };
    } catch (e) { }
    try {
      var _f = fillForm;
      fillForm = function (d) { var r = _f.apply(null, arguments); try { fillD(d || {}); } catch (e) { } return r; };
    } catch (e) { }
    var sb = el('saveBtn');
    if (sb) sb.addEventListener('click', function () {
      setTimeout(function () {
        var setupEl = el('setup');
        if (!setupEl || setupEl.classList.contains('show')) return;
        var raw = null; try { raw = localStorage.getItem('giftsite_v1'); } catch (e) { }
        if (!raw) return;
        var d = null; try { d = JSON.parse(raw); } catch (e) { return; }
        var a = lines();
        d.dreams = a;
        try { localStorage.setItem('giftsite_v1', JSON.stringify(d)); } catch (e) { }
        try { CFG.dreams = a; } catch (e) { }
        try { renderD(); } catch (e) { }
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
