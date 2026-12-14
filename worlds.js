/* عوالم الهدية + لوحات الألوان — ?world=lantern|paper|floral  ?pal=<id>  ?pick=1 */
(function () {
  try {
    var PAL = {
      lantern: [
        { id: 'violet', name: 'بنفسجي ليلي', sw: ['#1b1440', '#f0a58f'] },
        { id: 'amber',  name: 'عنبر دافي',   sw: ['#3a1a12', '#ffb072'] },
        { id: 'blue',   name: 'أزرق ليلي',   sw: ['#0e1c34', '#8fb6e8'] },
        { id: 'gold',   name: 'ذهبي',        sw: ['#2b1f0c', '#e8c46a'] },
        { id: 'garden', name: 'حديقة ليلية', sw: ['#16302a', '#7fd0a5'] },
        { id: 'silver', name: 'فضي',         sw: ['#22262d', '#aab6c8'] }
      ],
      paper: [
        { id: 'default', name: 'عنبري',      sw: ['#22160c', '#c08b46'] },
        { id: 'honey',   name: 'عسلي دافي',  sw: ['#2c1a08', '#d99b3f'] },
        { id: 'cool',    name: 'حبر بارد',   sw: ['#16202a', '#7f9cb5'] },
        { id: 'gold',    name: 'ذهبي قديم',  sw: ['#2a2010', '#d8b25c'] },
        { id: 'olive',   name: 'زيتوني',     sw: ['#22281a', '#8a9a5b'] },
        { id: 'stone',   name: 'رمادي حجري', sw: ['#22242a', '#a9a29b'] }
      ],
      floral: [
        { id: 'default', name: 'وردي فاتح',  sw: ['#fdf8f4', '#c9757f'] },
        { id: 'peach',   name: 'خوخي',       sw: ['#fdf6ef', '#d98a5f'] },
        { id: 'sky',     name: 'سماوي',      sw: ['#f7fafc', '#7f9cb5'] },
        { id: 'sun',     name: 'شمسي',       sw: ['#fdfaf0', '#c9a24a'] },
        { id: 'sage',    name: 'أوكالبتوس',  sw: ['#f7faf5', '#7d9a76'] },
        { id: 'clay',    name: 'رمادي دافئ', sw: ['#f8f7f5', '#9a938c'] }
      ],
      sea: [
        { id: 'default', name: 'فجر',          sw: ['#1d2f40', '#f2a06a'] },
        { id: 'pink',    name: 'فجر وردي',     sw: ['#2a2230', '#f08fa0'] },
        { id: 'deep',    name: 'أزرق عميق',    sw: ['#0e1a2a', '#7fb2e0'] },
        { id: 'teal',    name: 'فيروزي',       sw: ['#0f2a2a', '#6fd0c0'] },
        { id: 'sand',    name: 'رملي',         sw: ['#2a2318', '#d9b98a'] },
        { id: 'lav',     name: 'لافندر',       sw: ['#241f33', '#b9a6e0'] }
      ],
      garden: [
        { id: 'default', name: 'أخضر ليلي',    sw: ['#16301f', '#e8c46a'] },
        { id: 'lantern', name: 'عنبر الفوانيس', sw: ['#1a2a18', '#ffb066'] },
        { id: 'moon',    name: 'قمر أزرق',     sw: ['#12202a', '#9fc0e8'] },
        { id: 'plum',    name: 'بنفسجي',       sw: ['#241a2e', '#b9a6e0'] },
        { id: 'olive',   name: 'زيتوني',       sw: ['#242a18', '#a8b478'] },
        { id: 'char',    name: 'فحمي',         sw: ['#1e2022', '#b8b2a8'] }
      ],
      marble: [
        { id: 'default', name: 'ذهب',          sw: ['#fdfcf8', '#c9a24a'] },
        { id: 'ivory',   name: 'عاجي',         sw: ['#fdfbf6', '#d9c9a8'] },
        { id: 'charcoal',name: 'فحم وذهب',     sw: ['#f4f3f0', '#b08d3f'] },
        { id: 'rose',    name: 'وردي وذهب',    sw: ['#fdf9f7', '#d9a0a0'] },
        { id: 'green',   name: 'أخضر وذهب',    sw: ['#fafbf7', '#8a9a6a'] },
        { id: 'champ',   name: 'شمبانيا',      sw: ['#fdfbf4', '#cbb083'] }
      ],
      roses: [
        { id: 'default', name: 'قرمزي',        sw: ['#2a0f12', '#c8324f'] },
        { id: 'wine',    name: 'نبيتي',        sw: ['#2a0a14', '#8a1f3a'] },
        { id: 'goldrose',name: 'ذهبي وردي',    sw: ['#2a1c10', '#d9a86a'] },
        { id: 'forest',  name: 'غابة',         sw: ['#14201a', '#7d9a76'] },
        { id: 'noir',    name: 'نوار',         sw: ['#1a1a1c', '#a8a0a0'] },
        { id: 'plumrose',name: 'خمري',         sw: ['#2a1224', '#7a2a4a'] }
      ],
      stars: [
        { id: 'default', name: 'نيلي',        sw: ['#0c1230', '#cdd8ff'] },
        { id: 'milky',   name: 'مجرّة',       sw: ['#161130', '#b48cf0'] },
        { id: 'aurora',  name: 'شفق',         sw: ['#071e22', '#6fe0c0'] },
        { id: 'moon',    name: 'قمر',         sw: ['#101426', '#e8e2c8'] },
        { id: 'amber',   name: 'عنبري',       sw: ['#1a1420', '#f0b070'] },
        { id: 'ice',     name: 'جليدي',       sw: ['#081824', '#8fd0f0'] }
      ],
      rain: [
        { id: 'default', name: 'دفا',         sw: ['#1a1210', '#f0a95c'] },
        { id: 'cool',    name: 'ليل بارد',    sw: ['#101820', '#8fb0d0'] },
        { id: 'wine',    name: 'نبيتي',       sw: ['#1e0e12', '#d06070'] },
        { id: 'olive',   name: 'زيتوني',      sw: ['#14180f', '#a8b478'] },
        { id: 'plum',    name: 'بنفسجي',      sw: ['#17101e', '#b9a6e0'] },
        { id: 'silver',  name: 'فضي',         sw: ['#16181a', '#c0c4c8'] }
      ],
      piano: [
        { id: 'default', name: 'خشب وعنبر',   sw: ['#1b120c', '#d9a86a'] },
        { id: 'ebony',   name: 'أبنوس',       sw: ['#0e0e10', '#e8e0d0'] },
        { id: 'copper',  name: 'نحاسي',       sw: ['#1c130f', '#c98a4a'] },
        { id: 'burgundy',name: 'بورجندي',     sw: ['#1a0c10', '#a8455a'] },
        { id: 'green',   name: 'أخضر قديم',   sw: ['#101a16', '#7d9a86'] },
        { id: 'midnight',name: 'منتصف الليل', sw: ['#0d1420', '#8fa8c8'] }
      ],
      roof: [
        { id: 'default', name: 'فوانيس',      sw: ['#171009', '#e8b45c'] },
        { id: 'bluecity',name: 'مدينة زرقاء', sw: ['#0d1522', '#8fb0e0'] },
        { id: 'nile',    name: 'نيل',         sw: ['#0a1a1e', '#6fc0c8'] },
        { id: 'candle',  name: 'شمعة',        sw: ['#1a0e0a', '#e08a5a'] },
        { id: 'sand',    name: 'رملي',        sw: ['#1d1810', '#d0b078'] },
        { id: 'rose',    name: 'غروب وردي',   sw: ['#1c1018', '#e090a8'] }
      ],
      coffee: [
        { id: 'default', name: 'صباح',        sw: ['#fff7e8', '#c8873c'] },
        { id: 'milk',    name: 'لبن',         sw: ['#ffffff', '#b59a74'] },
        { id: 'cinnamon',name: 'قرفة',        sw: ['#f8e6d0', '#b06a2e'] },
        { id: 'mint',    name: 'نعناع',       sw: ['#f2f8ef', '#4f8f6a'] },
        { id: 'wine',    name: 'خمري',        sw: ['#fbeeea', '#a8495a'] },
        { id: 'espresso',name: 'إسبريسو',     sw: ['#241a12', '#e0a95e'] }
      ]
    };
    var WORLDS = ['lantern', 'paper', 'floral', 'sea', 'garden', 'marble', 'roses', 'stars', 'rain', 'piano', 'roof', 'coffee'];
    function qp(k) { var m = String(location.search || '').match(new RegExp('[?&]' + k + '=([a-z0-9_-]+)')); return m ? m[1] : ''; }
    function has(k) { return new RegExp('[?&]' + k + '(=|&|$)').test(location.search); }

    var cur = { world: 'lantern', pal: '' };
    /* الافتراضي: من غير أي عالم = شكل الموقع الحالي زي ما هو.
       العالم بيتطبق بس لو حد اختاره بنفسه أو اللينك جاي بـ?world= */
    var picked = !!(qp('world') || qp('pal'));
    var w = qp('world'); if (WORLDS.indexOf(w) < 0) w = 'lantern';
    cur.world = w;
    var p = qp('pal');
    var valid = PAL[cur.world].map(function (x) { return x.id; });
    cur.pal = valid.indexOf(p) >= 0 ? p : '';

    /* خلفيات العوالم: ملف صغير لكل عالم (data URI). بيتحمّل مرة واحدة بس، وواحد في المرة.
       loadBg = للعالم اللي بيتطبق، prefetch = تحميل من غير ما يلمس الخلفية المعروضة. */
    var bgQ = Promise.resolve(), bgDone = {};
    function ensureBg(world) {
      if (!world || world === 'lantern') return Promise.resolve();
      if (window.WBG && window.WBG[world]) return Promise.resolve();
      if (bgDone[world]) return Promise.resolve();
      bgQ = bgQ.then(function () {
        if (window.WBG && window.WBG[world]) return;
        return new Promise(function (res) {
          var s = document.createElement('script');
          s.src = 'wbg-' + world + '.js?v=1';
          s.async = true;
          s.onload = s.onerror = function () { bgDone[world] = 1; res(); };
          document.head.appendChild(s);
        });
      });
      return bgQ;
    }
    function loadBg(world) {
      window.__wbgWant = world || '';
      if (!world || world === 'lantern') { document.documentElement.style.removeProperty('--w-bg'); return; }
      if (window.WBG && window.WBG[world]) { document.documentElement.style.setProperty('--w-bg', window.WBG[world]); return; }
      ensureBg(world).then(function () {
        if (window.__wbgWant === world && window.WBG && window.WBG[world]) {
          document.documentElement.style.setProperty('--w-bg', window.WBG[world]);
        }
      });
    }

    function apply(world, pal) {
      picked = true;
      if (WORLDS.indexOf(world) < 0) world = 'lantern';
      var ids = PAL[world].map(function (x) { return x.id; });
      if (ids.indexOf(pal) < 0) pal = '';
      cur.world = world; cur.pal = pal;
      var de = document.documentElement;
      de.setAttribute('data-world', world);
      if (pal) de.setAttribute('data-pal', pal); else de.removeAttribute('data-pal');
      loadBg(world);
      try {
        localStorage.setItem('bh_world', world);
        localStorage.setItem('bh_pal', pal);
      } catch (e) {}
      paintBar();
    }

    var bar = null;
    function paintBar() {
      if (!bar) return;
      bar.innerHTML = '<span class="plbl">اللون</span>';
      PAL[cur.world].forEach(function (x) {
        var b = document.createElement('button');
        b.type = 'button';
        b.title = x.name;
        b.setAttribute('aria-label', x.name);
        b.style.background = 'linear-gradient(140deg,' + x.sw[0] + ' 0 52%,' + x.sw[1] + ' 52% 100%)';
        if ((cur.pal || 'default') === x.id) b.className = 'sel';
        b.addEventListener('click', function () { apply(cur.world, x.id === 'default' ? '' : x.id); });
        bar.appendChild(b);
      });
    }
    function showBar(on) {
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'palBar';
        document.body.appendChild(bar);
      }
      if (on) { document.documentElement.setAttribute('data-picking', '1'); bar.classList.add('on'); paintBar(); }
      else { document.documentElement.removeAttribute('data-picking'); bar.classList.remove('on'); }
    }

    window.WORLDS = { list: WORLDS, palettes: PAL, cur: cur };
    window.Worlds = {
      set: apply,
      get: function () { return { world: cur.world, pal: cur.pal }; },
      /* اللي بيتحفظ في الهدية: فاضي لو محدش اختار، عشان الهدية تفضل بشكل الموقع الحالي */
      payload: function () { return picked ? { world: cur.world, pal: cur.pal } : { world: '', pal: '' }; },
      showBar: showBar,
      bg: loadBg,
      prefetch: ensureBg
    };

    if (picked) apply(cur.world, cur.pal);
    /* الشريط: في المعاينة/التجربة بس */
    if (has('pick') || has('demo')) {
      if (document.body) showBar(true);
      else document.addEventListener('DOMContentLoaded', function () { showBar(true); });
    }
    /* الخلفيات بقت ملفات wbg-*.js بتتحمّل عند الحاجة (loadBg) */
  } catch (e) {}
})();
