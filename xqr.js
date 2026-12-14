/* ============================================================
   QR code — byte mode, error correction level L, versions 1-20.
   No dependencies, no network. Used to show the gift link as a
   scannable code on the "saved" screen. Everything happens in the
   browser: the link (with its key) never leaves the device.
   ============================================================ */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.XQR = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* level L: [ec codewords per block, [[block count, data codewords per block], ...]] */
  var LV = {
    1: [7, [[1, 19]]], 2: [10, [[1, 34]]], 3: [15, [[1, 55]]], 4: [20, [[1, 80]]],
    5: [26, [[1, 108]]], 6: [18, [[2, 68]]], 7: [20, [[2, 78]]], 8: [24, [[2, 97]]],
    9: [30, [[2, 116]]], 10: [18, [[2, 68], [2, 69]]], 11: [20, [[4, 81]]],
    12: [24, [[2, 92], [2, 93]]], 13: [26, [[4, 107]]], 14: [30, [[3, 116], [1, 117]]],
    15: [22, [[5, 87], [1, 88]]], 16: [24, [[5, 98], [1, 99]]], 17: [28, [[1, 107], [5, 108]]],
    18: [30, [[5, 120], [1, 121]]], 19: [28, [[3, 113], [4, 114]]], 20: [28, [[3, 107], [5, 108]]]
  };
  var AP = {
    1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38],
    8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50], 11: [6, 30, 54], 12: [6, 32, 58],
    13: [6, 34, 62], 14: [6, 26, 46, 66], 15: [6, 26, 48, 70], 16: [6, 26, 50, 74],
    17: [6, 30, 54, 78], 18: [6, 30, 56, 82], 19: [6, 30, 58, 86], 20: [6, 34, 62, 90]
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

  function fmtBits(mask) {
    var data = (1 << 3) | mask;            /* 01 = level L */
    var rem = data, i;
    for (i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    return (((data << 10) | (rem & 0x3ff)) ^ 0x5412) & 0x7fff;
  }
  function verBits(v) {
    var rem = v, i;
    for (i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    return ((v << 12) | (rem & 0xfff)) & 0x3ffff;
  }
  function dataCapacity(v) {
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
    var bytes = utf8Bytes(String(text)), i, v, lenBits, ver = 0;
    for (v = 1; v <= 20; v++) {
      lenBits = (v < 10) ? 8 : 16;
      if (bytes.length < (1 << lenBits) && 4 + lenBits + bytes.length * 8 <= dataCapacity(v) * 8) { ver = v; break; }
    }
    if (!ver) throw new Error('too long');

    var cap = dataCapacity(ver), bits = [];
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
    var padBytes = [0xec, 0x11], p = 0;
    while (cw.length < cap) cw.push(padBytes[p++ % 2]);

    var groups = LV[ver][1], ecLen = LV[ver][0];
    var blocks = [], pos = 0, gi, bi;
    for (gi = 0; gi < groups.length; gi++) {
      for (bi = 0; bi < groups[gi][0]; bi++) {
        var d = cw.slice(pos, pos + groups[gi][1]);
        pos += groups[gi][1];
        blocks.push({ d: d, e: rsEnc(d, ecLen) });
      }
    }
    var out = [], maxD = 0, j;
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

    /* reserve format / version areas (values filled in later) */
    for (i = 0; i < 9; i++) { set(8, i, 0); set(i, 8, 0); }
    for (i = 0; i < 8; i++) { set(8, N - 1 - i, 0); set(N - 1 - i, 8, 0); }
    set(N - 8, 8, 1);
    if (ver >= 7) {
      for (i = 0; i < 6; i++) for (j = 0; j < 3; j++) {
        set(N - 11 + j, i, 0); set(i, N - 11 + j, 0);
      }
    }

    /* data placement */
    var bitIdx = 0, total = cw.length * 8, up = true;
    for (var col = N - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (var k = 0; k < N; k++) {
        var row = up ? (N - 1 - k) : k;
        for (var s = 0; s < 2; s++) {
          var c2 = col - s;
          if (fn[row][c2]) continue;
          m[row][c2] = (bitIdx < total) ? ((cw[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) : 0;
          bitIdx++;
        }
      }
      up = !up;
    }

    /* pick the mask with the lowest penalty */
    var best = null, bestScore = Infinity;
    for (var mask = 0; mask < 8; mask++) {
      var mm = [], ff = [];
      for (i = 0; i < N; i++) {
        mm[i] = m[i].slice(); ff[i] = fn[i].slice();
      }
      for (i = 0; i < N; i++) for (j = 0; j < N; j++) {
        if (!ff[i][j] && maskBit(mask, i, j)) mm[i][j] ^= 1;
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
    for (i = 0; i < 15; i++) {
      bit = (f >> i) & 1;
      if (i < 6) m[i][8] = bit;
      else if (i < 8) m[i + 1][8] = bit;
      else m[N - 15 + i][8] = bit;
    }
    for (i = 0; i < 15; i++) {
      bit = (f >> i) & 1;
      if (i < 8) m[8][N - 1 - i] = bit;
      else if (i < 9) m[8][15 - i - 1 + 1] = bit;
      else m[8][15 - i - 1] = bit;
    }
    m[N - 8][8] = 1;
    if (ver >= 7) {
      var vb = verBits(ver), b2;
      for (i = 0; i < 18; i++) {
        b2 = (vb >> i) & 1;
        m[Math.floor(i / 3)][N - 11 + (i % 3)] = b2;
        m[N - 11 + (i % 3)][Math.floor(i / 3)] = b2;
      }
    }
  }

  function penalty(m, N) {
    var score = 0, i, j, k, run, dark = 0;
    for (i = 0; i < N; i++) {
      for (var dir = 0; dir < 2; dir++) {
        run = 1;
        for (j = 1; j < N; j++) {
          var a = dir ? m[j][i] : m[i][j], b = dir ? m[j - 1][i] : m[i][j - 1];
          if (a === b) { run++; if (run === 5) score += 3; else if (run > 5) score++; }
          else run = 1;
        }
      }
    }
    for (i = 0; i < N - 1; i++) for (j = 0; j < N - 1; j++) {
      var v = m[i][j];
      if (v === m[i][j + 1] && v === m[i + 1][j] && v === m[i + 1][j + 1]) score += 3;
    }
    var pat = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], pat2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    for (i = 0; i < N; i++) for (j = 0; j <= N - 11; j++) {
      var ok1 = true, ok2 = true, ok3 = true, ok4 = true;
      for (k = 0; k < 11; k++) {
        if (m[i][j + k] !== pat[k]) ok1 = false;
        if (m[i][j + k] !== pat2[k]) ok2 = false;
        if (m[j + k][i] !== pat[k]) ok3 = false;
        if (m[j + k][i] !== pat2[k]) ok4 = false;
      }
      if (ok1) score += 40;
      if (ok2) score += 40;
      if (ok3) score += 40;
      if (ok4) score += 40;
    }
    for (i = 0; i < N; i++) for (j = 0; j < N; j++) dark += m[i][j];
    var pct = dark * 100 / (N * N);
    score += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return score;
  }

  return { encode: encode };
});
