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
      ]
    };
    var WORLDS = ['lantern', 'paper', 'floral'];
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

    function apply(world, pal) {
      picked = true;
      if (WORLDS.indexOf(world) < 0) world = 'lantern';
      var ids = PAL[world].map(function (x) { return x.id; });
      if (ids.indexOf(pal) < 0) pal = '';
      cur.world = world; cur.pal = pal;
      var de = document.documentElement;
      de.setAttribute('data-world', world);
      if (pal) de.setAttribute('data-pal', pal); else de.removeAttribute('data-pal');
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
      showBar: showBar
    };

    if (picked) apply(cur.world, cur.pal);
    /* الشريط: في المعاينة/التجربة بس */
    if (has('pick') || has('demo')) {
      if (document.body) showBar(true);
      else document.addEventListener('DOMContentLoaded', function () { showBar(true); });
    }
    ['w-paper-bg.webp', 'w-floral-bg.webp'].forEach(function (f) { var i = new Image(); i.src = f; });
  } catch (e) {}
})();
