/* اختيار شكل الهدية (عالم + لوحة ألوان) جوه خطوة الإنشاء نفسها.
   بيحفظ الاختيار في Worlds، والـ payload بياخده من هناك عند الحفظ. */
(function () {
  try {
    if (!window.Worlds || !window.WORLDS) return;
    var WORLDS = window.WORLDS;
    var NAMES = { lantern: 'ليل وفوانيس', paper: 'ورق وحبر', floral: 'نهار وورد',
                  sea: 'بحر وسماء', garden: 'حديقة ليل', marble: 'رخام وذهب', roses: 'وورد أحمر' };
    var BG = { lantern: 'linear-gradient(180deg,#1b1440,#3a1b3e)', paper: 'url(w-paper-bg.webp) center/cover', floral: 'url(w-floral-bg.webp) center/cover',
               sea: 'url(w-sea-bg.webp) center/cover', garden: 'url(w-garden-bg.webp) center/cover',
               marble: 'url(w-marble-bg.webp) center/cover', roses: 'url(w-roses-bg.webp) center/cover' };

    function palList(w) { return WORLDS.palettes[w] || []; }
    function cur() { return window.Worlds.get(); }

    function build() {
      var setup = document.getElementById('setup');
      if (!setup || document.getElementById('wpk')) return;
      var anchor = document.getElementById('setupErr');
      if (!anchor || !anchor.parentNode) return;

      var box = document.createElement('div');
      box.className = 'fld wpk';
      box.id = 'wpk';
      box.innerHTML =
        '<label>شكل الهدية <span class="opt">تختار وتشوفه على طول في هديتك</span></label>' +
        '<div class="wpk-w" id="wpkW"></div>' +
        '<div class="wpk-p" id="wpkP"></div>';

      var st = document.createElement('style');
      st.textContent =
        '#wpk{margin:4px 0 16px}' +
        '#wpk .opt{font-weight:400;font-size:11.5px;color:var(--muted)}' +
        '.wpk-w{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-top:8px}' +
        '.wpk-w button{position:relative;padding:0;border:1.5px solid rgba(244,185,164,.35);border-radius:16px;overflow:hidden;' +
          'background:#160d1a;cursor:pointer;aspect-ratio:3/4;display:flex;align-items:flex-end;justify-content:center}' +
        '.wpk-w button i{position:absolute;inset:0;background-size:cover;background-position:50% 55%;opacity:.95}' +
        '.wpk-w button b{position:relative;z-index:2;display:block;width:100%;padding:7px 4px;font:600 11.5px var(--font-ui);' +
          'color:#fff6ee;background:linear-gradient(180deg,rgba(12,7,10,0),rgba(12,7,10,.78))}' +
        '.wpk-w button.sel{border-color:#f7c6ad;box-shadow:0 0 0 2px rgba(247,198,173,.35),0 10px 22px -14px rgba(0,0,0,.9)}' +
        '.wpk-p{display:flex;gap:9px;margin-top:11px;align-items:center;flex-wrap:wrap}' +
        '.wpk-p button{width:30px;height:30px;border-radius:50%;border:2px solid rgba(255,255,255,.5);padding:0;cursor:pointer;' +
          'box-shadow:0 3px 8px rgba(0,0,0,.4)}' +
        '.wpk-p button.sel{border-color:#fff;transform:scale(1.12);box-shadow:0 0 0 2px rgba(255,255,255,.3)}' +
        '.wpk-p .pnm{font:400 11px var(--font-ui);color:var(--muted);margin-inline-start:2px}';

      anchor.parentNode.insertBefore(box, anchor);
      document.head.appendChild(st);
      paint();
    }

    function paint() {
      var c = cur();
      var wHost = document.getElementById('wpkW'), pHost = document.getElementById('wpkP');
      if (!wHost || !pHost) return;
      wHost.innerHTML = '';
      WORLDS.list.forEach(function (w) {
        var b = document.createElement('button');
        b.type = 'button';
        var pal = palList(w)[0] || { sw: ['#222', '#c08b46'] };
        b.innerHTML = '<i style="background:' + BG[w] + '"></i><b>' + (NAMES[w] || w) + '</b>';
        if (w === 'lantern') b.querySelector('i').style.background = 'linear-gradient(180deg,' + pal.sw[0] + ',' + pal.sw[1] + ')';
        if (w === c.world) b.className = 'sel';
        b.addEventListener('click', function () { window.Worlds.set(w, ''); paint(); });
        wHost.appendChild(b);
      });

      pHost.innerHTML = '<span class="pnm">اللون</span>';
      palList(c.world).forEach(function (p) {
        var b = document.createElement('button');
        b.type = 'button';
        b.title = p.name;
        b.setAttribute('aria-label', p.name);
        b.style.background = 'linear-gradient(140deg,' + p.sw[0] + ' 0 52%,' + p.sw[1] + ' 52% 100%)';
        if ((c.pal || 'default') === p.id) b.className = 'sel';
        b.addEventListener('click', function () { window.Worlds.set(c.world, p.id === 'default' ? '' : p.id); paint(); });
        pHost.appendChild(b);
      });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
    else build();
  } catch (e) {}
})();
