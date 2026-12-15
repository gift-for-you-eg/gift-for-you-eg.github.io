/* مشاهد المناسبة: صورة حقيقية + طبقة حركة SVG خفيفة.
   - كل مناسبة ليها أكتر من مشهد، والمستخدم يختار من شاشة الإعداد.
   - الصور مش بتتحمّل غير لما المشهد يتختار فعلاً (الكارت بياخد مصغّر ~3 كيلو).
   - الحركة بتتوقف لو المستخدم طالب تقليل الحركة (prefers-reduced-motion).
   - الهدايا القديمة من غير مشهد مابتتأثرش: من غير sc مفيش أي حاجة بتتحمّل. */
(function () {
  try {
    var SC = {
      valentine: [
        { id: 'love-1', name: 'ليلة نجوم', kind: 'twinkle', img: 'sc-love-1.webp',
          video: { webm: 'sc-love-1.webm', mp4: 'sc-love-1.mp4' } },
        { id: 'love-2', name: 'ورد أحمر', kind: 'petals', img: 'sc-love-2.webp' },
        { id: 'love-3', name: 'عشاء وشمعة', kind: 'haze', img: 'sc-love-3.webp' }
      ],
      mother: [
        { id: 'mom-1', name: 'فوانيس السما', kind: 'fireflies', img: 'sc-mom-1.webp' },
        { id: 'mom-2', name: 'وردة حمرا', kind: 'petals', img: 'sc-mom-2.webp' },
        { id: 'mom-3', name: 'غروب في الحقل', kind: 'fireflies', img: 'sc-mom-3.webp' }
      ]
    };
    var OCC_NAME = { valentine: 'عيد الحب', mother: 'عيد الأم' };
    var ALL = [];
    for (var o in SC) for (var i = 0; i < SC[o].length; i++) { SC[o][i].occ = o; ALL.push(SC[o][i]); }

    function byId(id) { for (var i = 0; i < ALL.length; i++) if (ALL[i].id === id) return ALL[i]; return null; }
    function occNow() {
      try {
        var th = (window.SeasonTheme && window.SeasonTheme.active) || '';
        if (th === 'valentine' || th === 'mother') return th;
        var w = (window.Worlds && window.Worlds.payload) ? (window.Worlds.payload().world || '') : '';
        if (w === 'love') return 'valentine';
        if (w === 'mother') return 'mother';
      } catch (e) {}
      return '';
    }

    var LS = 'bh_scene';
    var cur = '';
    try { cur = localStorage.getItem(LS) || ''; } catch (e) {}

    /* ---------- طبقة الحركة ---------- */
    function rnd(seed) { return function () { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }; }
    var KIND = {
      sparks: { n: 14, fill: ['#ffd9a0', '#ffb066', '#fff2cf'], r: [1.1, 2.6], dur: [5, 9], cls: 'u' },
      petals: { n: 9, fill: ['#e0566e', '#f28aa0', '#c8324f'], r: [2, 3.6], dur: [9, 15], cls: 'd' },
      haze: { n: 6, fill: ['#ffb877', '#ffd9a0'], r: [26, 62], dur: [14, 22], cls: 'h' },
      motes: { n: 12, fill: ['#ffe6c8', '#fff6e6'], r: [1, 2.2], dur: [11, 18], cls: 'w' },
      twinkle: { n: 13, fill: ['#fff6e6', '#ffe0b8'], r: [0.9, 2.2], dur: [4, 8], cls: 't' },
      fireflies: { n: 12, fill: ['#ffe08a', '#d8f0a0'], r: [1.6, 3], dur: [10, 17], cls: 'f' }
    };
    function overlay(kind, seed) {
      var K = KIND[kind] || KIND.motes, R = rnd(seed || 7), s = '', i;
      s += '<svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">';
      if (kind === 'fireflies' || kind === 'sparks') {
        s += '<defs><radialGradient id="scgl"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#ffe08a" stop-opacity=".55"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient></defs>';
      }
      for (i = 0; i < K.n; i++) {
        var x = (R() * 100).toFixed(1), y = (kind === 'petals' ? (R() * 70).toFixed(1) : (28 + R() * 70).toFixed(1));
        var r = (K.r[0] + R() * (K.r[1] - K.r[0])).toFixed(2);
        var dur = (K.dur[0] + R() * (K.dur[1] - K.dur[0])).toFixed(1);
        var del = (-R() * dur).toFixed(1);
        var col = K.fill[i % K.fill.length];
        var gl = (kind === 'fireflies' || kind === 'sparks') && i % 2 === 0 ? ' fill="url(#scgl)"' : ' fill="' + col + '"';
        s += '<circle class="' + K.cls + '" cx="' + x + '" cy="' + y + '" r="' + r + '"' + gl +
             ' style="--dur:' + dur + 's;--d:' + del + 's;--x:' + (R() * 40 - 20).toFixed(0) + 'px"/>';
      }
      return s + '</svg>';
    }

    /* ---------- الاختيار في شاشة الإعداد ---------- */
    var box = null, grid = null, placed = false;
    function place() {
      if (!box || !document.getElementById('setup')) return;
      var w = document.getElementById('wpk');
      if (w && w.parentNode) {
        if (w.nextSibling !== box) w.parentNode.insertBefore(box, w.nextSibling);
        placed = true;
        return;
      }
      if (placed) return;
      var a = document.getElementById('setupErr');
      if (a && a.parentNode) { a.parentNode.insertBefore(box, a); placed = true; }
    }
    function paint() {
      if (!grid) return;
      place();
      var occ = occNow(), list = SC[occ] || [];
      if (cur && (!byId(cur) || byId(cur).occ !== occ)) { cur = ''; try { localStorage.setItem(LS, ''); } catch (e) {} }
      box.classList.toggle('sc-off', !list.length);
      if (!list.length) return;
      grid.innerHTML = '';
      var d = document.createElement('button');
      d.type = 'button';
      d.className = 'scd' + (cur ? '' : ' sel');
      d.innerHTML = '<i></i><b>الشكل الأساسي</b>';
      d.addEventListener('click', function () { set(''); });
      grid.appendChild(d);
      list.forEach(function (sc) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'sci' + (cur === sc.id ? ' sel' : '');
        b.innerHTML = '<img loading="lazy" decoding="async" src="sc-' + sc.id + '-t.webp" alt="" width="156" height="260"><b>' + sc.name + '</b>';
        b.addEventListener('click', function () { set(sc.id); });
        grid.appendChild(b);
      });
    }
    function set(id) {
      cur = id || '';
      try { localStorage.setItem(LS, cur); } catch (e) {}
      paint();
    }
    function build() {
      var setup = document.getElementById('setup');
      if (!setup || document.getElementById('sckBox')) return;
      box = document.createElement('div');
      box.className = 'fld';
      box.id = 'sckBox';
      box.innerHTML = '<label>المشهد <span class="opt">صورة حقيقية وحركة خفيفة، تختار اللي يعجبك</span></label>' +
                      '<div class="sck" id="sck"></div>';
      grid = box.querySelector('#sck');
      place();
      paint();
      try {
        var mo = new MutationObserver(function () { if (!placed) place(); });
        mo.observe(setup, { childList: true, subtree: true });
      } catch (e) {}
      try { new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-world', 'data-theme'] }); } catch (e) {}
      var n = 0, t = setInterval(function () { n++; place(); if (n > 30) clearInterval(t); }, 300);
    }

    /* ---------- تطبيق المشهد على هدية ---------- */
    function addVideo(hero, sc) {
      if (hero.querySelector('.sc-vid')) return;
      var reduce = false;
      try { reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
      var v = document.createElement('video');
      v.className = 'sc-vid';
      v.muted = true; v.loop = true; v.autoplay = false; v.defaultMuted = true;
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
      v.setAttribute('preload', 'none'); v.setAttribute('aria-hidden', 'true');
      v.poster = sc.img;
      var a = document.createElement('source'); a.src = sc.video.webm; a.type = 'video/webm'; v.appendChild(a);
      var b = document.createElement('source'); b.src = sc.video.mp4; b.type = 'video/mp4'; v.appendChild(b);
      hero.insertBefore(v, hero.firstChild);
      if (reduce) return;                       /* تقليل الحركة: البوستر الثابت بس */
      var started = false;
      function go() {
        if (started) return; started = true;
        v.setAttribute('preload', 'auto');
        try { v.load(); } catch (e) {}
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      }
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) {
          for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) { io.disconnect(); go(); }
        }, { rootMargin: '250px' });
        io.observe(hero);
      } else go();
      document.addEventListener('visibilitychange', function () {
        try { if (document.hidden) v.pause(); else if (started) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } } catch (e) {}
      });
    }
    function apply(id) {
      var sc = byId(id);
      var st = document.getElementById('scCss');
      if (!sc) {
        document.documentElement.removeAttribute('data-scene');
        if (st) st.parentNode.removeChild(st);
        return;
      }
      document.documentElement.setAttribute('data-scene', sc.id);
      if (!st) { st = document.createElement('style'); st.id = 'scCss'; document.head.appendChild(st); }
      st.textContent = 'html[data-scene="' + sc.id + '"] .site .hero .bgimg.bg_hero{' +
        'background-image:url(' + sc.img + ')!important;background-position:50% 46%!important;opacity:1!important;' +
        (sc.video ? 'display:none!important;' : '') +
        '-webkit-mask-image:linear-gradient(#000 82%,transparent)!important;mask-image:linear-gradient(#000 82%,transparent)!important}';
      var hero = document.querySelector('#site .hero');
      if (!hero) return;
      var old = hero.querySelector('.sc-vid');
      if (old && !sc.video) { try { old.pause(); } catch (e) {} if (old.parentNode) old.parentNode.removeChild(old); }
      if (sc.video) addVideo(hero, sc);
      if (!hero.querySelector('.sc-anim')) {
        var d = document.createElement('div');
        d.className = 'sc-anim';
        d.innerHTML = overlay(sc.kind, sc.id.length * 131 + sc.id.charCodeAt(2));
        hero.insertBefore(d, hero.firstChild);
      }
    }

    window.Scenes = {
      list: SC, byId: byId, occNow: occNow,
      set: set,
      get: function () { return cur; },
      payload: function () { return cur || ''; },
      apply: apply,
      names: OCC_NAME
    };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
    else build();
  } catch (e) {}
})();
