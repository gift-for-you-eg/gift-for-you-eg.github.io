/* ============================================================
   qr-gift.js — كود QR للينك الهدية (طباعة / كارت)
   بيتعمل جوه المتصفح: مفيش خدمة خارجية، مفيش نت، مفيش مكتبة.
   QR encoder: byte mode, error correction level M, versions 1-12.
   الاستخدام:
     GiftQR.encode(text) -> {size, modules}
     GiftQR.svg(text, px) -> نص SVG
     GiftQR.canvas(text, px) -> canvas
   ============================================================ */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GiftQR = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* level M: [ec codewords per block, [[block count, data codewords], ...]] */
  var LV = {
    1: [10, [[1, 16]]], 2: [16, [[1, 28]]], 3: [26, [[1, 44]]], 4: [18, [[2, 32]]],
    5: [24, [[2, 43]]], 6: [16, [[4, 27]]], 7: [18, [[4, 31]]], 8: [22, [[2, 38], [2, 39]]],
    9: [22, [[3, 36], [2, 37]]], 10: [26, [[4, 43], [1, 44]]], 11: [30, [[1, 50], [4, 51]]],
    12: [22, [[6, 36], [2, 37]]]
  };
  var AP = {
    1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38],
    8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50], 11: [6, 30, 54], 12: [6, 32, 58]
  };

  var EXP = new Array(512), LOG = new Array(256);
  (function () {
    var x = 1, i;
    for (i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
    for (i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();
  function mul(a, b) { return (!a || !b) ? 0 : EXP[LOG[a] + LOG[b]]; }
  function genPoly(n) {
    var g = [1], i, j;
    for (i = 0; i < n; i++) {
      var ng = new Array(g.length + 1);
      for (j = 0; j < ng.length; j++) ng[j] = 0;
      for (j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= mul(g[j], EXP[i]); }
      g = ng;
    }
    return g;
  }
  function rsEnc(data, ecLen) {
    var gen = genPoly(ecLen), res = data.slice(), i, j;
    for (i = 0; i < ecLen; i++) res.push(0);
    for (i = 0; i < data.length; i++) {
      var f = res[i];
      if (!f) continue;
      for (j = 0; j < gen.length; j++) res[i + j] ^= mul(gen[j], f);
    }
    return res.slice(data.length);
  }

  /* 01 = level L, 00 = level M */
  function fmtBits(mask) {
    var data = mask;                      /* ecc bits for M = 00 */
    var rem = data, i;
    for (i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    return (((data << 10) | (rem & 0x3ff)) ^ 0x5412) & 0x7fff;
  }
  function verBits(v) {
    var rem = v, i;
    for (i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    return ((v << 12) | (rem & 0xfff)) & 0x3ffff;
  }
  function dataCap(v) {
    var g = LV[v][1], n = 0, i;
    for (i = 0; i < g.length; i++) n += g[i][0] * g[i][1];
    return n;
  }

  function utf8Bytes(text) {
    var bytes = [], i;
    for (i = 0; i < text.length; i++) {
      var c = text.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0xd800 || c >= 0xe000) bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else {
        i++;
        var cp = 0x10000 + (((c & 0x3ff) << 10) | (text.charCodeAt(i) & 0x3ff));
        bytes.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
      }
    }
    return bytes;
  }

  function encode(text) {
    var bytes = utf8Bytes(String(text)), i, j, v, lenBits, ver = 0, maxV = 12;
    for (v = 1; v <= maxV; v++) {
      lenBits = (v < 10) ? 8 : 16;
      if (bytes.length < (1 << lenBits) && 4 + lenBits + bytes.length * 8 <= dataCap(v) * 8) { ver = v; break; }
    }
    if (!ver) throw new Error('too long for qr');

    var cap = dataCap(ver), bits = [];
    function push(val, n) { for (var k = n - 1; k >= 0; k--) bits.push((val >>> k) & 1); }
    push(4, 4); push(bytes.length, lenBits);
    for (i = 0; i < bytes.length; i++) push(bytes[i], 8);
    var maxBits = cap * 8;
    for (i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    var cw = [];
    for (i = 0; i < bits.length; i += 8) {
      var b = 0;
      for (var k = 0; k < 8; k++) b = (b << 1) | bits[i + k];
      cw.push(b);
    }
    var pad = [0xec, 0x11], p = 0;
    while (cw.length < cap) cw.push(pad[p++ % 2]);

    var groups = LV[ver][1], ecLen = LV[ver][0], blocks = [], pos = 0, gi, bi;
    for (gi = 0; gi < groups.length; gi++) {
      for (bi = 0; bi < groups[gi][0]; bi++) {
        var d = cw.slice(pos, pos + groups[gi][1]);
        pos += groups[gi][1];
        blocks.push({ d: d, e: rsEnc(d, ecLen) });
      }
    }
    var out = [], maxD = 0;
    for (i = 0; i < blocks.length; i++) maxD = Math.max(maxD, blocks[i].d.length);
    for (i = 0; i < maxD; i++) for (j = 0; j < blocks.length; j++) if (i < blocks[j].d.length) out.push(blocks[j].d[i]);
    for (i = 0; i < ecLen; i++) for (j = 0; j < blocks.length; j++) out.push(blocks[j].e[i]);

    return build(ver, out);
  }

  function build(ver, cw) {
    var N = ver * 4 + 17, i, j;
    var m = [], fn = [];
    for (i = 0; i < N; i++) {
      m[i] = []; fn[i] = [];
      for (j = 0; j < N; j++) { m[i][j] = 0; fn[i][j] = false; }
    }
    function set(r, c, v) { if (r >= 0 && r < N && c >= 0 && c < N) { m[r][c] = v; fn[r][c] = true; } }

    /* finder patterns + separators */
    [[0, 0], [0, N - 7], [N - 7, 0]].forEach(function (o) {
      var r0 = o[0], c0 = o[1], r, c;
      for (r = -1; r <= 7; r++) for (c = -1; c <= 7; c++) {
        var rr = r0 + r, cc = c0 + c;
        if (rr < 0 || rr >= N || cc < 0 || cc >= N) continue;
        var on = (r >= 0 && r <= 6 && c >= 0 && c <= 6) &&
          (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        set(rr, cc, on ? 1 : 0);
      }
    });

    /* timing patterns */
    for (i = 8; i < N - 8; i++) { var t = (i % 2 === 0) ? 1 : 0; set(6, i, t); set(i, 6, t); }

    /* alignment patterns */
    var ap = AP[ver], a, b;
    for (a = 0; a < ap.length; a++) for (b = 0; b < ap.length; b++) {
      var ar = ap[a], ac = ap[b];
      if ((ar === 6 && ac === 6) || (ar === 6 && ac === N - 7) || (ar === N - 7 && ac === 6)) continue;
      for (i = -2; i <= 2; i++) for (j = -2; j <= 2; j++) {
        set(ar + i, ac + j, (Math.max(Math.abs(i), Math.abs(j)) !== 1) ? 1 : 0);
      }
    }

    /* dark module + reserve format / version areas */
    set(N - 8, 8, 1);
    for (i = 0; i < 9; i++) { set(8, i, 0); set(i, 8, 0); }
    for (i = 0; i < 8; i++) { set(8, N - 1 - i, 0); set(N - 1 - i, 8, 0); }
    if (ver >= 7) {
      for (i = 0; i < 6; i++) for (j = 0; j < 3; j++) {
        set(N - 11 + j, i, 0); set(i, N - 11 + j, 0);
      }
    }

    /* data placement */
    var bitIdx = 0, total = cw.length * 8, right, vert, k2, x, y, upward;
    for (right = N - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      upward = ((right + 1) & 2) === 0;
      for (vert = 0; vert < N; vert++) {
        for (k2 = 0; k2 < 2; k2++) {
          x = right - k2;
          y = upward ? (N - 1 - vert) : vert;
          if (fn[y][x]) continue;
          m[y][x] = (bitIdx < total) ? ((cw[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) : 0;
          bitIdx++;
        }
      }
    }

    /* pick the mask with the lowest penalty */
    var best = null, bestScore = Infinity, mask, mm;
    for (mask = 0; mask < 8; mask++) {
      mm = [];
      for (i = 0; i < N; i++) mm[i] = m[i].slice();
      for (i = 0; i < N; i++) for (j = 0; j < N; j++) {
        if (!fn[i][j] && maskBit(mask, i, j)) mm[i][j] ^= 1;
      }
      applyFormat(mm, mask, N, ver);
      var sc = penalty(mm, N);
      if (sc < bestScore) { bestScore = sc; best = mm; }
    }
    return { size: N, version: ver, modules: best };
  }

  function maskBit(mask, i, j) {
    switch (mask) {
      case 0: return (i + j) % 2 === 0;
      case 1: return i % 2 === 0;
      case 2: return j % 3 === 0;
      case 3: return (i + j) % 3 === 0;
      case 4: return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0;
      case 5: return ((i * j) % 2) + ((i * j) % 3) === 0;
      case 6: return (((i * j) % 2) + ((i * j) % 3)) % 2 === 0;
      default: return (((i + j) % 2) + ((i * j) % 3)) % 2 === 0;
    }
  }

  function applyFormat(m, mask, N, ver) {
    var f = fmtBits(mask), i, bit;
    /* first copy: around the top-left finder */
    for (i = 0; i <= 5; i++) m[i][8] = (f >> i) & 1;
    m[7][8] = (f >> 6) & 1;
    m[8][8] = (f >> 7) & 1;
    m[8][7] = (f >> 8) & 1;
    for (i = 9; i < 15; i++) m[8][14 - i] = (f >> i) & 1;
    /* second copy: split between the other two finders */
    for (i = 0; i < 8; i++) m[8][N - 1 - i] = (f >> i) & 1;
    for (i = 8; i < 15; i++) m[N - 15 + i][8] = (f >> i) & 1;
    m[N - 8][8] = 1;
    if (ver >= 7) {
      var vb = verBits(ver), b2, aa, bb;
      for (i = 0; i < 18; i++) {
        b2 = (vb >> i) & 1;
        aa = N - 11 + (i % 3); bb = Math.floor(i / 3);
        m[bb][aa] = b2; m[aa][bb] = b2;
      }
    }
  }

  function penalty(m, N) {
    var score = 0, i, j, k, run, dark = 0, dir, a, b, v;
    for (i = 0; i < N; i++) {
      for (dir = 0; dir < 2; dir++) {
        run = 1;
        for (j = 1; j < N; j++) {
          a = dir ? m[j][i] : m[i][j]; b = dir ? m[j - 1][i] : m[i][j - 1];
          if (a === b) { run++; if (run === 5) score += 3; else if (run > 5) score++; }
          else run = 1;
        }
      }
    }
    for (i = 0; i < N - 1; i++) for (j = 0; j < N - 1; j++) {
      v = m[i][j];
      if (v === m[i][j + 1] && v === m[i + 1][j] && v === m[i + 1][j + 1]) score += 3;
    }
    var pat = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], pat2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    for (i = 0; i < N; i++) for (j = 0; j <= N - 11; j++) {
      var o1 = true, o2 = true, o3 = true, o4 = true;
      for (k = 0; k < 11; k++) {
        if (m[i][j + k] !== pat[k]) o1 = false;
        if (m[i][j + k] !== pat2[k]) o2 = false;
        if (m[j + k][i] !== pat[k]) o3 = false;
        if (m[j + k][i] !== pat2[k]) o4 = false;
      }
      if (o1) score += 40;
      if (o2) score += 40;
      if (o3) score += 40;
      if (o4) score += 40;
    }
    for (i = 0; i < N; i++) for (j = 0; j < N; j++) dark += m[i][j];
    var pct = dark * 100 / (N * N);
    score += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return score;
  }

  return { encode: encode };
});

/* ============================================================
   الرسم: كود QR على صورة الستوري + كارت للطباعة
   ============================================================ */
(function () {
  'use strict';
  if (typeof window === 'undefined' || !window.document) return;
  var QR = window.GiftQR;
  if (!QR) return;

  var DARK = '#1b0f1a', LIGHT = '#fffdfa';
  var STORY_PLATE = 236;      /* مربع الكود على صورة 1080×1920 */

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* اللينك الحقيقي زي ما الموقع بيبنيه بالظبط (من خانة المشاركة) */
  function giftUrl() {
    var el = document.getElementById('shareUrl');
    var v = el ? String(el.value || '').trim() : '';
    return /^https?:\/\/\S+$/.test(v) ? v : '';
  }

  function grid(text) {
    try { return QR.encode(text); } catch (e) { return null; }
  }

  /* ---------- كود على كانفس ---------- */
  function paintPlate(ctx, x, y, size, text) {
    var g = grid(text);
    if (!g) return false;
    var n = g.size;
    var inner = Math.floor(size * n / (n + 8));      /* هامش 4 وحدات حوالين الكود */
    var ms = Math.max(1, Math.floor(inner / n));
    var qr = ms * n;
    var pad = Math.floor((size - qr) / 2);
    var ox = Math.round(x + pad), oy = Math.round(y + pad);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.5)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = LIGHT;
    roundRect(ctx, x, y, size, size, Math.round(size * 0.06));
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = DARK;
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (g.modules[r][c]) ctx.fillRect(ox + c * ms, oy + r * ms, ms, ms);
      }
    }
    ctx.restore();
    return true;
  }

  /* ---------- كود SVG (للطباعة: بيتكبر من غير ما يبوكس) ---------- */
  function svgText(text) {
    var g = grid(text);
    if (!g) return '';
    var n = g.size, q = 4, total = n + q * 2, rects = '', r, c;
    for (r = 0; r < n; r++) {
      for (c = 0; c < n; c++) {
        if (g.modules[r][c]) rects += '<rect x="' + (c + q) + '" y="' + (r + q) + '" width="1" height="1"/>';
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total +
      '" shape-rendering="crispEdges"><rect width="' + total + '" height="' + total + '" fill="' + LIGHT +
      '"/><g fill="' + DARK + '">' + rects + '</g></svg>';
  }

  function svgDataUrl(text) {
    var s = svgText(text);
    return s ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) : '';
  }

  function paintCanvas(cv, text, px) {
    var g = grid(text);
    if (!g) return false;
    var n = g.size, q = 4, total = n + q * 2;
    var dpr = Math.min(3, window.devicePixelRatio || 1);
    var css = px || 132;
    var cell = Math.max(1, Math.floor((css * dpr) / total));
    var side = cell * total;
    cv.width = side; cv.height = side;
    cv.style.width = Math.round(side / dpr) + 'px';
    cv.style.height = Math.round(side / dpr) + 'px';
    var ctx = cv.getContext('2d');
    ctx.fillStyle = LIGHT; ctx.fillRect(0, 0, side, side);
    ctx.fillStyle = DARK;
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (g.modules[r][c]) ctx.fillRect((c + q) * cell, (r + q) * cell, cell, cell);
      }
    }
    return true;
  }

  function herName() {
    try { if (typeof CFG !== 'undefined' && CFG && CFG.herName) return String(CFG.herName).trim(); } catch (e) { }
    var el = document.getElementById('herName');
    var v = el ? String(el.textContent || '').trim() : '';
    /* اسم افتراضي مش اسم حقيقي */
    return /^(اسم حبيبك|اسمك|حبيبي)$/.test(v) ? '' : v;
  }

  /* ---------- الكارت ---------- */
  var SHEET = 'qrPrintSheet';

  /* كل الستايل متحوّط تحت #qrPrintSheet عشان مايتخانقش مع ستايل الموقع */
  function cardCss(id) {
    var p = '#' + id;
    return p + '{display:none}' +
      '@media print{html,body{background:#fff!important}' +
      'body > *{display:none!important}' + p + '{display:block!important;background:#fff!important}' +
      '@page{size:A4;margin:14mm}}' +
      p + ' .qcard{width:100mm;margin:0 auto;padding:7mm 6mm 6mm;box-sizing:border-box;text-align:center;' +
      'border:1px dashed #d9c3b4;border-radius:4mm;background:#fff;color:#2a1620;' +
      'font-family:"Cairo","Segoe UI",Tahoma,sans-serif;direction:rtl}' +
      p + ' .qtop{font-family:"Amiri","Times New Roman",serif;font-size:13pt;color:#a9705f}' +
      p + ' .qto{font-size:9pt;color:#8a6a5e;margin:5mm 0 1mm}' +
      p + ' .qnm{font-family:"Amiri","Times New Roman",serif;font-size:20pt;line-height:1.25;margin:0 0 4mm;word-break:break-word}' +
      p + ' .qqr{width:42mm;height:42mm;margin:0 auto;display:block}' +
      p + ' .qsay{font-size:8.5pt;line-height:1.75;color:#5d4038;margin:4mm 0 0}' +
      p + ' .qsite{font-size:7.5pt;color:#a9705f;margin:4mm 0 0;letter-spacing:.3pt}' +
      p + ' .qheart{font-size:10pt;color:#e8a0a8;margin:2mm 0 0}';
  }

  function cardInner(url, name) {
    var img = svgDataUrl(url);
    var esc = function (s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    return '<div class="qcard">' +
      '<div class="qtop">باسورد الحب</div>' +
      (name ? '<div class="qto">إلى</div><div class="qnm">' + esc(name) + '</div>'
            : '<div class="qnm" style="margin-top:4mm">إلى اللي بحبه</div>') +
      '<img class="qqr" src="' + img + '" alt="QR">' +
      '<div class="qheart">♥</div>' +
      '<p class="qsay">امسح الكود بكاميرا الموبايل وهتفتح الهدية.<br>الباسورد هيوصلك في رسالة لوحده.</p>' +
      '<p class="qsite">gift-for-you-eg.github.io</p>' +
      '</div>';
  }

  /* نسخة كاملة لوحدها (للمعاينة أو لو حبيت تفتحها في تاب) */
  function cardHtml(url, name) {
    return '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>كارت الهدية</title>' +
      '<style>html,body{margin:0;padding:0;background:#fff}' +
      '#qrPrintSheet{display:block!important}' +
      cardCss('qrPrintSheet').replace(/#qrPrintSheet\{display:none\}/, '') +
      '</style></head><body><div id="qrPrintSheet">' + cardInner(url, name) + '</div></body></html>';
  }

  var sheetCssDone = false;
  function addSheetCss() {
    if (sheetCssDone) return; sheetCssDone = true;
    var st = document.createElement('style');
    st.id = 'qrPrintCss';
    st.textContent = cardCss(SHEET);
    document.head.appendChild(st);
  }

  function printCard(url) {
    if (!url) return;
    addSheetCss();
    var old = document.getElementById(SHEET);
    if (old) old.remove();
    var sheet = document.createElement('div');
    sheet.id = SHEET;
    sheet.setAttribute('aria-hidden', 'true');
    sheet.innerHTML = cardInner(url, herName());
    document.body.appendChild(sheet);

    var cleaned = false;
    function cleanup() {
      if (cleaned) return; cleaned = true;
      try { sheet.remove(); } catch (e) { }
    }
    try { window.addEventListener('afterprint', cleanup, { once: true }); } catch (e) { }
    setTimeout(function () {
      try { window.print(); } catch (e) { }
    }, 80);
    setTimeout(cleanup, 60000);
  }

  /* ---------- زرار «اطبع الكارت» في شاشة المشاركة ---------- */
  var styleDone = false;
  function addStyle() {
    if (styleDone) return; styleDone = true;
    var st = document.createElement('style');
    st.textContent =
      '.qrgprint{margin:12px 0 2px;text-align:center}' +
      '.qrgprint button{display:block;width:100%;min-height:48px;border-radius:999px;cursor:pointer;' +
      'font:700 16px "Cairo","Segoe UI",Tahoma,sans-serif;color:#f6c9cc;background:rgba(255,255,255,.08);' +
      'border:1px solid rgba(255,255,255,.18)}' +
      '.qrgprint button:active{background:rgba(255,255,255,.16)}' +
      '.qrgprint p{font-size:11.5px;line-height:1.75;color:rgba(246,201,204,.55);margin:7px 0 0}';
    document.head.appendChild(st);
  }

  function buildBlock() {
    var modal = document.getElementById('shareModal');
    if (!modal) return null;
    if (modal.querySelector('#qrPrintBox')) return modal.querySelector('#qrPrintBox');
    addStyle();
    var d = document.createElement('div');
    d.className = 'qrgprint';
    d.id = 'qrPrintBox';
    d.innerHTML = '<button type="button" id="qrPrintBtn">اطبع الكارت</button>' +
      '<p>كارت صغير فيه الكود واسمها، تطبعه وتحطه في المظروف. الباسورد مش مطبوع عليه.</p>';
    place(d);
    d.querySelector('#qrPrintBtn').addEventListener('click', function () {
      var u = giftUrl();
      if (u) printCard(u);
    });
    return d;
  }

  /* تحت كود الـ QR اللي في شاشة المشاركة لو موجود، وإلا بعد اللينك */
  function place(d) {
    var modal = document.getElementById('shareModal');
    if (!modal || !d) return;
    var qr = document.getElementById('xQr');
    var anchor = qr || modal.querySelector('.sendline') || modal.querySelector('.linkbox');
    if (!anchor || !anchor.parentNode) return;
    if (anchor.nextSibling === d) return;
    anchor.parentNode.insertBefore(d, anchor.nextSibling);
  }

  function refresh() {
    var box = buildBlock();
    if (!box) return;
    box.style.display = giftUrl() ? '' : 'none';
    place(box);
  }

  /* ---------- الخطّاف: الكود بيتحط على صورة الستوري ---------- */
  var hooked = false;
  function hookStory() {
    if (hooked) return; hooked = true;
    var cv = null;
    try {
      Object.defineProperty(window, '__giftCanvas', {
        configurable: true,
        get: function () { return cv; },
        set: function (v) {
          cv = v;
          try { decorate(v); } catch (e) { }
        }
      });
    } catch (e) { }
  }

  function decorate(canvas) {
    if (!canvas || !canvas.getContext) return;
    var url = giftUrl();
    if (!url) return;
    var ctx = canvas.getContext('2d');
    var W = canvas.width, H = canvas.height;
    var k = W / 1080;
    var size = Math.round(STORY_PLATE * k);
    var x = Math.round(100 * k);
    var y = H - Math.round(96 * k) - size;
    if (!paintPlate(ctx, x, y, size, url)) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';
    ctx.fillStyle = 'rgba(246,201,204,.66)';
    ctx.font = '400 ' + Math.round(25 * k) + 'px "Cairo","Segoe UI",Tahoma,sans-serif';
    ctx.fillText('امسح الكود', x + size / 2, y - Math.round(26 * k));
    ctx.restore();
  }

  /* ---------- التشغيل ---------- */
  function boot() {
    if (!document.getElementById('shareUrl') && !document.getElementById('saveImgBtn')) return;
    hookStory();
    refresh();

    var modal = document.getElementById('shareModal');
    if (modal && window.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (modal.classList.contains('show')) refresh();
      });
      mo.observe(modal, { attributes: true, attributeFilter: ['class'] });
    }
    var inp = document.getElementById('shareUrl');
    if (inp) {
      inp.addEventListener('input', refresh);
      inp.addEventListener('change', refresh);
    }
    var btn = document.getElementById('shareBtn');
    if (btn) btn.addEventListener('click', function () { setTimeout(refresh, 500); setTimeout(refresh, 2000); });
  }

  window.GiftQR.paintPlate = paintPlate;
  window.GiftQR.svg = svgText;
  window.GiftQR.svgUrl = svgDataUrl;
  window.GiftQR.paintCanvas = paintCanvas;
  window.GiftQR.cardHtml = cardHtml;
  window.GiftQR.printCard = printCard;
  window.GiftQR.refresh = refresh;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
