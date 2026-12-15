/* ============================================================
   «احفظ الهدية كصورة» — صورة PNG بتتعمل جوه المتصفح (canvas)
   مفيش سيرفر، مفيش API، مفيش مكتبة مدفوعة.
   الصورة فيها: الأسماء، العداد، أول سطر من الرسالة، وسطر صغير باسم الموقع.
   ============================================================ */
(function () {
  'use strict';

  var W = 1080, H = 1920;
  var FONT_SERIF = '"Amiri","Noto Naskh Arabic","Times New Roman",serif';
  var FONT_UI = '"Cairo","Segoe UI",Tahoma,"Noto Naskh Arabic",sans-serif';
  var COL = {
    cream: '#fbf1ea', rose: '#f6c9cc', roseDeep: '#e8a0a8',
    gold: '#e0b088', muted: 'rgba(246,201,204,.62)'
  };

  function cfg() { try { return (typeof CFG !== 'undefined' && CFG) ? CFG : null; } catch (e) { return null; } }

  function firstLine() {
    var c = cfg();
    var arr = (c && c.letter) || [];
    for (var i = 0; i < arr.length; i++) {
      var s = String(arr[i] == null ? '' : arr[i]).replace(/\s+/g, ' ').trim();
      if (s) return s;
    }
    return '';
  }

  function counterNow() {
    var c = cfg();
    var d = { y: 0, mo: 0, d: 0 };
    try {
      if (c && c.startDate && typeof breakdown === 'function') {
        var t = breakdown(c.startDate);
        d = { y: t.y, mo: t.mo, d: t.d };
      }
    } catch (e) { }
    if (!d.y && !d.mo && !d.d) {
      var el = function (id) { var e = document.getElementById(id); return e ? parseInt(e.textContent, 10) || 0 : 0; };
      d = { y: el('cY'), mo: el('cM'), d: el('cD') };
    }
    return d;
  }

  function counterMode() {
    var c = cfg();
    var m = c && c.cm;
    return (m === 'left' || m === 'none') ? m : 'since';
  }

  function pad2(n) { n = parseInt(n, 10) || 0; return (n < 10 ? '0' : '') + n; }

  /* العداد التنازلي: فاضل كام يوم/ساعة/دقيقة/ثانية على التاريخ */
  function leftNow() {
    var c = cfg();
    var d = { d: 0, h: 0, mi: 0, se: 0 };
    try {
      if (c && c.startDate) {
        var ms = new Date(c.startDate).getTime() - Date.now();
        if (!isNaN(ms) && ms > 0) {
          var s = Math.floor(ms / 1000);
          d = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), mi: Math.floor(s % 3600 / 60), se: s % 60 };
        }
      }
    } catch (e) { }
    if (!d.d && !d.h && !d.mi && !d.se) {
      var el = function (id) { var e = document.getElementById(id); return e ? parseInt(e.textContent, 10) || 0 : 0; };
      d = { d: el('cD'), h: el('cH'), mi: el('cMin'), se: el('cS') };
    }
    return d;
  }

  function sinceText() {
    var el = document.getElementById('sinceLine');
    return el ? String(el.textContent || '').trim() : '';
  }

  /* ---------- أدوات رسم ---------- */
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function heartPath(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s / 100, s / 100);
    ctx.beginPath();
    ctx.moveTo(0, 42);
    ctx.bezierCurveTo(-58, -6, -34, -50, 0, -22);
    ctx.bezierCurveTo(34, -50, 58, -6, 0, 42);
    ctx.closePath();
    ctx.restore();
  }
  function fitFont(ctx, text, maxW, weight, sizes, family) {
    for (var i = 0; i < sizes.length; i++) {
      var f = weight + ' ' + sizes[i] + 'px ' + family;
      ctx.font = f;
      if (ctx.measureText(text).width <= maxW) return f;
    }
    return weight + ' ' + sizes[sizes.length - 1] + 'px ' + family;
  }
  function wrapText(ctx, text, maxW, maxLines) {
    var words = String(text).split(' '), lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var t = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(t).width <= maxW) { cur = t; continue; }
      if (cur) lines.push(cur);
      cur = words[i];
      if (lines.length === maxLines) break;
    }
    if (cur && lines.length < maxLines) lines.push(cur);
    if (lines.length === maxLines) {
      // لو فيه كلام زيادة، نقطّع آخر سطر ونحط …
      var rest = words.slice(lines.join(' ').split(' ').length).join(' ');
      if (rest) {
        var last = lines[maxLines - 1];
        while (last.length > 4 && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1);
        lines[maxLines - 1] = last.replace(/[\s،.]+$/, '') + '…';
      }
    }
    return lines;
  }
  function stars(ctx, n) {
    var seed = 20261209;
    function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    for (var i = 0; i < n; i++) {
      var x = rnd() * W, y = rnd() * H * 0.72;
      var r = 0.9 + rnd() * 2.2, a = 0.18 + rnd() * 0.5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,236,222,' + a.toFixed(2) + ')';
      ctx.fill();
    }
  }

  /* ---------- الرسم ---------- */
  function draw() {
    var c = cfg() || {};
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // خلفية ليلية
    var bg = ctx.createLinearGradient(0, 0, W * 0.35, H);
    bg.addColorStop(0, '#33172b');
    bg.addColorStop(0.42, '#1e1020');
    bg.addColorStop(1, '#100810');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // هالة وردية ورا الأسماء
    var halo = ctx.createRadialGradient(W / 2, 520, 40, W / 2, 520, 620);
    halo.addColorStop(0, 'rgba(232,160,168,.30)');
    halo.addColorStop(1, 'rgba(232,160,168,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    stars(ctx, 150);

    // قمر صغير (هلال على كانفس لوحده عشان القطع ماياكلش الخلفية)
    (function () {
      var mc = document.createElement('canvas');
      mc.width = 160; mc.height = 160;
      var m2 = mc.getContext('2d');
      var mg = m2.createLinearGradient(30, 20, 130, 140);
      mg.addColorStop(0, '#ffe9d4'); mg.addColorStop(1, '#e6b3a0');
      m2.fillStyle = mg;
      m2.beginPath(); m2.arc(80, 80, 54, 0, Math.PI * 2); m2.fill();
      m2.globalCompositeOperation = 'destination-out';
      m2.beginPath(); m2.arc(104, 62, 50, 0, Math.PI * 2); m2.fill();
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.drawImage(mc, W - 250, 84, 170, 170);
      ctx.restore();
    })();

    // إطار
    ctx.save();
    ctx.strokeStyle = 'rgba(232,160,168,.34)';
    ctx.lineWidth = 2;
    roundRect(ctx, 44, 44, W - 88, H - 88, 42);
    ctx.stroke();
    ctx.restore();

    // قلب فوق
    ctx.save();
    var hg = ctx.createLinearGradient(W / 2 - 60, 150, W / 2 + 60, 260);
    hg.addColorStop(0, '#fbd3cc'); hg.addColorStop(1, '#e8a0a8');
    ctx.fillStyle = hg;
    ctx.shadowColor = 'rgba(240,160,170,.6)'; ctx.shadowBlur = 40;
    heartPath(ctx, W / 2, 196, 118);
    ctx.fill();
    ctx.restore();

    var her = String(c.herName || '').replace(/\s+/g, ' ').trim();
    var sig = String(c.sigName || '').replace(/\s+/g, ' ').trim();
    if (!her) {
      var hn = document.getElementById('herName');
      her = hn ? String(hn.textContent || '').trim() : '';
    }
    if (!sig) {
      var sn = document.getElementById('sigName');
      sig = sn ? String(sn.textContent || '').trim() : '';
    }

    // «إلى»
    ctx.fillStyle = 'rgba(246,201,204,.72)';
    ctx.font = '600 34px ' + FONT_UI;
    ctx.fillText('إلى', W / 2, 330);

    // اسم الحبيب
    ctx.fillStyle = COL.cream;
    ctx.font = fitFont(ctx, her || 'حبيبي', 860, '700', [104, 96, 88, 80, 72, 64, 56], FONT_SERIF);
    ctx.fillText(her || 'حبيبي', W / 2, 430);

    // «من» + الاسم
    if (sig) {
      ctx.fillStyle = 'rgba(224,176,136,.9)';
      ctx.font = '600 36px ' + FONT_UI;
      ctx.fillText('من ' + sig, W / 2, 528);
    }

    // فاصل
    ctx.save();
    ctx.strokeStyle = 'rgba(232,160,168,.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(W / 2 - 190, 596); ctx.lineTo(W / 2 - 40, 596); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W / 2 + 40, 596); ctx.lineTo(W / 2 + 190, 596); ctx.stroke();
    ctx.fillStyle = 'rgba(232,160,168,.9)';
    heartPath(ctx, W / 2, 596, 34);
    ctx.fill();
    ctx.restore();

    // العداد: من يوم / فاضل / من غير عداد
    var cmode = counterMode();
    var panelX = 90, panelW = W - 180, panelY = 660, panelH = 250;
    if (cmode !== 'none') {
      var cells;
      if (cmode === 'left') {
        var lf = leftNow();
        /* نفس ترتيب الهيرو (RTL): يوم على اليمين، وبعده ساعة/دقيقة/ثانية */
        cells = [[pad2(lf.se), 'ثانية'], [pad2(lf.mi), 'دقيقة'], [pad2(lf.h), 'ساعة'], [lf.d, 'يوم']];
      } else {
        var t = counterNow();
        cells = [[t.y, 'سنة'], [t.mo, 'شهر'], [t.d, 'يوم']];
      }
      ctx.save();
      var pg = ctx.createLinearGradient(panelX, panelY, panelX + panelW, panelY + panelH);
      pg.addColorStop(0, 'rgba(255,255,255,.085)');
      pg.addColorStop(1, 'rgba(255,255,255,.03)');
      ctx.fillStyle = pg;
      roundRect(ctx, panelX, panelY, panelW, panelH, 34);
      ctx.fill();
      ctx.strokeStyle = 'rgba(244,185,164,.24)';
      ctx.lineWidth = 1.5;
      roundRect(ctx, panelX, panelY, panelW, panelH, 34);
      ctx.stroke();
      ctx.restore();

      var n = cells.length, colW = panelW / n;
      for (var i = 0; i < n; i++) {
        var cx = panelX + colW * i + colW / 2;
        ctx.fillStyle = COL.cream;
        ctx.font = (n > 3 ? '800 72px ' : '800 86px ') + FONT_UI;
        ctx.fillText(String(cells[i][0]), cx, panelY + 104);
        ctx.fillStyle = 'rgba(246,201,204,.66)';
        ctx.font = (n > 3 ? '600 27px ' : '600 30px ') + FONT_UI;
        ctx.fillText(cells[i][1], cx, panelY + 190);
      }
      // فواصل رقيقة بين الخانات
      ctx.save();
      ctx.strokeStyle = 'rgba(244,185,164,.18)';
      ctx.lineWidth = 1;
      for (var j = 1; j < n; j++) {
        var lx = panelX + colW * j;
        ctx.beginPath(); ctx.moveTo(lx, panelY + 46); ctx.lineTo(lx, panelY + panelH - 46); ctx.stroke();
      }
      ctx.restore();

      // سطر البداية / «فاضل لحد»
      var since = sinceText().replace(/([0-9]+)/g, '‏$1‏');
      if (since) {
        ctx.fillStyle = 'rgba(246,201,204,.6)';
        ctx.font = '400 28px ' + FONT_UI;
        ctx.fillText(since, W / 2, panelY + panelH + 54);
      }
    }

    // أول سطر من الرسالة (متوسّط في المساحة الفاضية)
    var msg = firstLine();
    var areaTop = (cmode === 'none') ? 800 : 1120, areaBottom = (cmode === 'none') ? 1520 : 1560;
    if (msg) {
      ctx.font = '400 52px ' + FONT_SERIF;
      var lines = wrapText(ctx, msg, W - 250, 3);
      var lh = 84;
      var blockH = lines.length * lh;
      var startY = areaTop + (areaBottom - areaTop - blockH) / 2 + lh / 2;
      for (var k = 0; k < lines.length; k++) {
        ctx.fillStyle = 'rgba(251,220,198,.96)';
        ctx.font = '400 52px ' + FONT_SERIF;
        ctx.fillText(lines[k], W / 2, startY + k * lh);
      }
      // فاصل صغير تحت الكلام
      var oy = areaBottom + 26;
      ctx.save();
      ctx.strokeStyle = 'rgba(232,160,168,.3)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(W / 2 - 150, oy); ctx.lineTo(W / 2 - 34, oy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W / 2 + 34, oy); ctx.lineTo(W / 2 + 150, oy); ctx.stroke();
      ctx.fillStyle = 'rgba(232,160,168,.75)';
      heartPath(ctx, W / 2, oy, 26);
      ctx.fill();
      ctx.restore();
    }

    // الفوتر
    ctx.fillStyle = 'rgba(232,160,168,.9)';
    ctx.font = '700 46px ' + FONT_SERIF;
    ctx.fillText('باسورد الحب', W / 2, H - 196);
    ctx.fillStyle = 'rgba(246,201,204,.46)';
    ctx.font = '400 27px ' + FONT_UI;
    ctx.fillText('اعمل هدية زي دي', W / 2, H - 140);
    ctx.font = '400 25px ' + FONT_UI;
    ctx.fillText('gift-for-you-eg.github.io', W / 2, H - 100);

    window.__giftCanvas = cv;
    return cv;
  }

  /* ---------- الواجهة ---------- */
  var styleAdded = false;
  function addStyle() {
    if (styleAdded) return;
    styleAdded = true;
    var st = document.createElement('style');
    st.textContent =
      '.gimg{position:fixed;inset:0;z-index:90;display:none;align-items:center;justify-content:center;padding:18px;' +
      'background:rgba(8,4,10,.82);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}' +
      '.gimg.on{display:flex}' +
      '.gimg .box{width:100%;max-width:400px;max-height:92dvh;overflow:auto;text-align:center;direction:rtl;' +
      'background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.15);' +
      'border-radius:26px;padding:18px 16px 16px;box-shadow:0 30px 70px -30px rgba(0,0,0,.9);color:#fbf1ea;' +
      'font-family:"Cairo","Segoe UI",Tahoma,sans-serif}' +
      '.gimg h2{font-family:"Amiri",serif;font-size:23px;margin:2px 0 10px;color:#fbdcc6}' +
      '.gimg .prev{width:100%;border-radius:16px;display:block;box-shadow:0 12px 30px -14px rgba(0,0,0,.8)}' +
      '.gimg .hint{font-size:12.5px;line-height:1.85;color:rgba(246,201,204,.78);margin:12px 0 4px;text-align:right}' +
      '.gimg button{display:block;width:100%;min-height:48px;margin-top:10px;border-radius:999px;border:none;cursor:pointer;' +
      'font:700 16px "Cairo",sans-serif;color:#3a1622;background:linear-gradient(180deg,#f7c6ad,#e29a8e 60%,#cf7e86)}' +
      '.gimg button.gh{background:rgba(255,255,255,.08);color:#f6c9cc;border:1px solid rgba(255,255,255,.16);font-weight:400}' +
      '.gimg .busy{font-size:14px;color:#f6c9cc;padding:40px 0}';
    document.head.appendChild(st);
  }

  var blob = null, fname = 'gift.png', lastUrl = null;

  function close() {
    var m = document.getElementById('gimgModal');
    if (m) m.classList.remove('on');
  }

  function modal() {
    addStyle();
    var m = document.getElementById('gimgModal');
    if (m) return m;
    m = document.createElement('div');
    m.className = 'gimg';
    m.id = 'gimgModal';
    m.innerHTML = '<div class="box">' +
      '<h2>الهدية كصورة</h2>' +
      '<div id="gimgBody" class="busy">بنجهز الصورة…</div>' +
      '<button type="button" class="gh" id="gimgClose">قفل</button>' +
      '</div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
    m.querySelector('#gimgClose').addEventListener('click', close);
    return m;
  }

  function paintModal(cv) {
    var m = modal();
    var body = m.querySelector('#gimgBody');
    body.className = '';
    body.innerHTML = '<img class="prev" id="gimgPrev" alt="صورة الهدية">' +
      '<p class="hint">دي صورتك. على الأيفون: دوس مطوّل على الصورة واختار «حفظ الصورة» عشان تروح للاستوديو. على أندرويد: زرار «احفظ الصورة» بيحفظها في التنزيلات، أو استخدم «شارك» وتبعتها واتساب/ستوري.</p>' +
      '<button type="button" id="gimgShare">شارك على واتساب أو ستوري</button>' +
      '<button type="button" class="gh" id="gimgSave">احفظ الصورة</button>';
    var url = URL.createObjectURL(blob);
    if (lastUrl) { try { URL.revokeObjectURL(lastUrl); } catch (e) { } }
    lastUrl = url;
    body.querySelector('#gimgPrev').src = url;

    var shareBtn = body.querySelector('#gimgShare');
    var file = null;
    try { file = new File([blob], fname, { type: 'image/png' }); } catch (e) { file = null; }
    var canShare = !!(navigator.canShare && file && navigator.canShare({ files: [file] }));
    if (!canShare) shareBtn.style.display = 'none';
    shareBtn.addEventListener('click', function () {
      if (!file) return;
      navigator.share({ files: [file], title: 'هدية من باسورد الحب' }).catch(function () { });
    });

    body.querySelector('#gimgSave').addEventListener('click', function () {
      var a = document.createElement('a');
      a.href = url; a.download = fname;
      document.body.appendChild(a); a.click(); a.remove();
    });
  }

  function safeName(s) {
    s = String(s || '').replace(/[\\/:*?"<>|\n\r]+/g, ' ').trim().slice(0, 30);
    return s ? 'هدية-' + s + '.png' : 'هدية-باسورد-الحب.png';
  }

  function generate() {
    var m = modal();
    m.classList.add('on');
    var body = m.querySelector('#gimgBody');
    body.className = 'busy';
    body.textContent = 'بنجهز الصورة…';
    var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    fontsReady.then(function () {
      var cv = draw();
      var c = cfg() || {};
      fname = safeName(c.herName);
      return new Promise(function (res, rej) {
        if (cv.toBlob) cv.toBlob(function (b) { b ? res(b) : rej(new Error('blob')); }, 'image/png');
        else rej(new Error('toblob'));
      });
    }).then(function (b) {
      blob = b;
      paintModal();
    }).catch(function () {
      body.className = 'busy';
      body.textContent = 'مقدرناش نجهز الصورة. جرّب تاني.';
    });
  }

  function init() {
    var btn = document.getElementById('saveImgBtn');
    if (!btn) return;
    btn.addEventListener('click', function () { generate(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.GiftImage = { generate: generate };
})();
