/* اختيار شكل الهدية (عالم + لوحة ألوان) جوه خطوة الإنشاء نفسها.
   بيحفظ الاختيار في Worlds، والـ payload بياخده من هناك عند الحفظ. */
(function () {
  try {
    if (!window.Worlds || !window.WORLDS) return;
    var WORLDS = window.WORLDS;
    var NAMES = { lantern: 'ليل وفوانيس', paper: 'ورق وحبر', floral: 'نهار وورد',
                  sea: 'بحر وسماء', garden: 'حديقة ليل', marble: 'رخام وذهب', roses: 'وورد أحمر',
                  stars: 'مرصد نجوم', rain: 'مطر ونافذة', piano: 'بيانو وموسيقى', roof: 'سطح بليل', coffee: 'قهوة وصباح', mother: 'عيد الأم', love: 'عيد الحب', ramadan: 'رمضان', eid: 'عيد الفطر', graduation: 'تخرج', newborn: 'مولود جديد' };
    /* صورة العالم في الكارت: الخلفية المحمّلة لو موجودة، وإلا تدرّج من ألوان العالم */
    var GRAD = { lantern: 'linear-gradient(180deg,#1b1440,#3a1b3e)', paper: 'linear-gradient(180deg,#33220f,#c08b46)',
                 floral: 'linear-gradient(180deg,#fdf8f4,#c9757f)', sea: 'linear-gradient(180deg,#1d2f40,#f2a06a)',
                 garden: 'linear-gradient(180deg,#16301f,#e8c46a)', marble: 'linear-gradient(180deg,#fdfcf8,#c9a24a)',
                 roses: 'linear-gradient(180deg,#2a0f12,#c8324f)', stars: 'linear-gradient(180deg,#0c1230,#cdd8ff)',
                 rain: 'linear-gradient(180deg,#1a1210,#f0a95c)', piano: 'linear-gradient(180deg,#1b120c,#d9a86a)',
                 roof: 'linear-gradient(180deg,#171009,#e8b45c)', coffee: 'linear-gradient(180deg,#fff7e8,#c8873c)', mother: 'linear-gradient(180deg,#fdeef0,#c2557a)', love: 'linear-gradient(180deg,#2a0d12,#d4536a)', ramadan: 'linear-gradient(180deg,#0b1430,#e0b45e)', eid: 'linear-gradient(180deg,#0d2018,#7fd0a0)', graduation: 'linear-gradient(180deg,#faf3e3,#b8872e)', newborn: 'linear-gradient(180deg,#eef4fb,#4a76b8)' };
    /* صورة عالم «ليل وفوانيس» = نفس خلفية الموقع الحالية (مصغّرة 300×400، ~4KB جوه الملف ده) */
    var HOME_THUMB = 'url(data:image/webp;base64,UklGRpQOAABXRUJQVlA4IIgOAACQeACdASosAZABPtFkqFCoL7EqpdNq4iAaCWVukvv5NPEYG+CEpd1Dih8Oyso9PLq5tzMd3GniJAd6Er1FoU+I9yZ+U/n35pwCsWdT725HhkyBtv0o5f3B0Us5hF+WFrxkMPlqCOBbt5J5m5OSmDq6zqu6oku4AwaCRx3gpR6U8PkHuIj99MwCL+Irpm+l0RMOeV0M53Zy8sdQqpnVSJYS9JoBqlCLIWkKFI8IOOnHi+eTygttE8wI7VG1/1bYtx3E2VpgcYwo3HnFtWQrjwMTd7XLtMDqBcFSV+i0+BAZEEJ4Bdwd+HdvhEWSWI4twXEg1OyG8GqmsjHY9pY5ftI2o+Sm34qM+qxpd2IJbayT50RGMJV1CkIYarQsrG17Zs/7tPLlCiCFZioQF8yzKowVVZrKAJi6KDYYPiznBsB+hT7fFWe/zixq8gT5GDVSohO4fy1q5UDRW9awd7KHB5pEY4OzJUYEX2jB9T3HQOIQ94gSuFYDAeWrOFYCfT6OGlaALV9dfKrMuppcA8C2g+h5gY07N7+Q9wEPFjpCI4Yp5OnkKoe7v/mzqtGhh/u9YAb65O/zNGr3ZlDXevEcOn8Jd3/v6Yf4QkUTH8ORSDzL23OeJ+Yg/8qxzM6H3ZW2dHYXv5c7BYhYTt+b1em68jnLcBNi0KCUsTzgr5eqYzSniotQVXglzBI74PD2iDWoOsdVWs1qnZyZQsIv4PfR+S8ddHqvFQvZhXyj6lt4u/2J50eGDMqdaXYiKVyc59Qc4YN3FEsjhNfBEEilZNhksRsEMvL21iphSPLiTyQ0fsHKJpGOk2xUd2hFBIBY80ZiQpOluKhFEaRflyB1nKz5vQgl5CcMdEq2wwzZTo9mOFim0uUk34T/3hsfM6N2LguVc5xrKhKxwD4D52sNlpGRoB9y5KHBoNGSGK5EZ7zqqnRcA+wukuqLinWJA8Dgj8Zi2qRi5wN8yy+0xnX3JPyjlbRB774xzyfyD6xKyvHJScgTzhLlTPooNdI2JCaDf57GdABzjVL1icz1vmieSuG8tqpOtxU6oUVpLun990l68LjDrMNqW3TQqMR4kP4UDQZ0ybxh9qXYiL7geEnZWJQl/5DR91UXskh/vka9xM+/FixswPrlvMNuNujmPYDjkgScGLENKQmbqrcN02EWKA2GpeOIF9v9NBoeOunfyFMLGpzvC8GTELllm2i24Ty7vCzicYOU1/9p44IqpzFGnGtmFunnoHSiT53MmY9z+WBkU4lGSWuh+EIynI20tQoeae4uZeQVYXIglbpEYiQj0qjIAP7RCc/kdaLIv+6RLnCzDYhFcZ6I8CQyMW9chbM8YaR423HMzwgTCOqsI8cwezYxRFa4QE8QzL9n90Cf7EZFeiVUBoJXS8NrMjTdrT0jWL1mC06cH4vdijshZSjiopHzsD2x6vSMwsRu+/3LJgwuN/Q08a5QBcrBw4jumtNwOk/SksHLlKLUMt+Rqvzpo8ke5ygOG0fOl02Wt1Ps7nxsiOvSkuXQ2W870yUd+l6eFpjmO3J4aKtMTj8mfr4FkEcWvID1BY6ojBQFoS9fNYirazNITqkf1svTlf9zMqrO4kjOWC2oRZ28P8olJW6yYjdp9HOqSvSgdNGDFnz+6wDYlZzJwSaq1Z8I0QcM0EpaIfwQXOoUn1k/nLUOVAbWEZVfMP1/k4qdIz7/wT/gWVcxgkjTG63j3qxWeTEKnemoDL3D+OovoeUVEh/m8g3eI06uQx0+BhktwStbCcIVN9P3Ztp9Ad3DOidWvkiQ2R/U//Wetepac3N7wzWUJfvQIDfFt+fffM8Qr5At6mHWo2X4FyqpChszLp7klZjd6A0eAw9EyD7+DUYZKgaBglKeBQHFyzj9p58xpzfIsGMbly/JeQshKprHT4fnLbxRks68EIbEpx1bwSnfgiQ/EwYvXDUnpWwi2VAPNoVUgcDsc9haqkDpif/Z2rkGtZZfXJUB/LtEbR8TAWJ6RegMntTVZjBXyeYMzdetJQuaX+W13IIp7nlteQ+YduvwQp7h+Z17GTr7Q+j2mPnUd5/rJWK3P1BV0sEb2E3FzOwfSSJqZNM0I2SN86KFjiUlfAoxKD/yZs8I3RdbfJ8gqypuBCFquC/rrGWpihmeErcm3/WXkgNiPvMV6xmfCWHhb7iAPTAMU8Y+ycOWjcQNqHJ/XCaRW9NfSiTSpSmYu6Ad1GUVlq4CBsaJjyHy70dyU106qRGxrURavUShL69eas3LyMK7v99SG5z8HVA4dG3eUw4jqG7OGNyKcff/IFrbFfaz1EqwlQrzYHEDXrhIZOvzSS/mxZqO/tJee2X259t/nMzdGFi9KYvjNZIrBbQ4V1ARFVtG2nGqRZQ7L1lRtZt/nO0Aw+R9gWxEXwYhje/3/0hw5clfaz+iEPGmh3H9YPXuIzAvmXRJhkUvG1xqzANk49yLJ+AzlQSCFDqWzi6VQwFu0+ZrbGqqvhwgwfaU0x9SjDJ5zxswy4nXFJOTCLti1dDXKPITYoiRp8TCDc8WFyMgREFHMPLRj210vF8h8fbKtivUWcZnz/DD3cm8f8qiJDHOaUn5CPPerhfnIDsvULe4CIGmWgLh/CKnU1SELuy/vzTFTkGSoezRimCXbMxH4LF22zYbStSyks8YCVdlMz4LXpmc7GBPzYogUJ+WHgOhmsOEZkJEX6818zqVj69zt581i3HQRJZ/DNAULdFJYUsG/MuMIO9PRE0EwGOpi+CeE4Ek8qxHzVDiCoZ1IUtyKg7iU32ZERm6+CR7RIS9OAIIxb585w5EVJDiX6hvH9TRhV3aEQX6zsfOt4q9pYYjY5V96+7IM0kqjdsMfqxX5ZteMkATGkqYZTQJMT/yYf/37jSyZi+ItfalVnv9YmBWnDT18GME7KWozESyguUJGuEf4ePqbYCXkgVbWWeZWYyFKUlQCosXSgik0DKR4G77Rz/MW8oRMhIfN792lZjKzMQFSmvghbvp73RPvv+qGlPM2gtZ8SFIHMAaSQACT5ra6uw6jtsyUO5cqi597B+gFdj5KcKnr8MUCliXbM0VHqbRTVUJANH7qStEJh7OktFIHhS+SvWe5ho2ZeUAXwWu9f342HdzwCe4gyCWQEwcnEuS5Rm+C8YmMCAxdpAK1/L59DqtLhgndYws1mgYEkWLsQ/pa6G8j2cg8YaKN7CaTBCQQ0867kxe2NQqbgf7B9rYGg656roJLRPwa11W8XKA6fNysnz5YY8tOWvxaEM7GSnUJmwGSIz7FSzJ+R98nYVdKdkEcK/grgt0FK6ex+Y7NsJj1LIpdZGnG/d6+M/XHxjvQz48K3ZMIJaIi7kOKdxdLTmI421dX/SoJMzsrLNjYafQYu6UBqhIrqoVJVo3z/XwmcUbMgfh/2qLY1aegoNs4A0QXWe0mmDVdakS6wuYeJMtx38d8hkPBvc6DQghpgdo9s+AmkEmbWuoXmGaqYBJaxKaJQQgVjvXLTSOjyE4E0usz9VZtzvoqHuMOnyRc/01I0+fvdpUD5xN/Wz8d0mF7U4os5EjT4z4u1mxbfQF3WpDvCxSSpgYX7BKHivWC5f+jg413VpJFVqip3mqvl7bZm2j8hmqtfMbJPjNFf731BIw3yp54Ez2tY5frpAC6k2AONX9dqP5qlLsO8Tj5mDZ0sCN+dOgmRrSu7SskqbXbuYJc/HQyETOhs7e11BC8P4gc/EpB41x4NIcT0egSUQYyR7VOgY10HqNhVeJrcnc+h0iRkHl9eb3pmgfGqxgJ7Bp/L7xR/zMDgeAS/+/CIA//WKOp86jvHALihOQv8RAcofvAXtqzySRuvrZRZf7taZLZWccwPzAXmwaxiMBaD9nAjr/7VWic/Ywm3sgcxsMX58yicPjK8mIK0lgu37gjhz4Z0XpqM9SpP2/RKW2pQvS8VmPY5Z9pHvIZiYFiLgGdxKkVZtvIuWHghhfQcUv1deR8lZ8aPmfPYCN39iyqb6KErGNkcE/ZIY+Rrc0nVdeokOdB15WsfvNcowPgpfrYoYRHULnMvILa9SNapFnmrIRg/bSZF2jusLkfjNTuzRb0GbdiF3IsikHsm1VRQVW1CQTPSD9feK6yi3Sicwt7LbEIw9s3j0TFS2CB1fnzUXaIChMl3Viftolccrt2g0bfP/zpAuU60cUah+VCipcWI+s19l7UlFSa38MPVai8hYvRyPbvS3x83PQks9Kw5uKmz1YNFbm02oxp0VPFzSeT6rGSpXu4LOy413E3qQxCRV5kP2AcoPxPay9traz60MJkIyzRzu5FbgzOuUU14Wx2OEI1jtmoaZAlJ1EzaNoV9A+NbOx/bE461Y08ubTgFq3547HSVjWRZK8ns2YDPRPxZ9IodtHdXAG1JeDgw/2Ugtyyogf9EU95FWxNe1AEwCZeudj/StfpMXibQB1FIGlOPnpakc4zqDruKdkSxML/DHRJFuIhrois8kiYSEQMPiuHsjLgb3sNqB+W5DHyK5m3qS3C/fVy7vHfclTh+j+11hRurkKGxpinJ5lPZyX4qLW7NthueykC4HpmTTKQa1L7HSkc3cxyGeBPLv51wX0dRWwyBkxjX7gFVrtStlvU7INJrCkQc97l1ByZTGHe0gEgo4OkZvAFIzP3pu69QI/GfJ77ceRhJERPbzeuyM30F43kW+LkdO9SD2J35PGHJPLy4jZR0PnLQAOhyEFDE90RHBQoJZJgXyHm970XbRVoMSGC1hErWpAeLOkMmBRK75NXf1YlCnSdRDOq3nK/sRVHXhlxRUXsW3raaZWyZ8MgMKgdTBNzwSOV4h9yeRm4x5lDN1CL2UCMCZ0LHS8PU40+ylvnYJDQCRux5ndZK/MFYyA+N8cNncdx9GPKIjLLe9eBkWrEe0u2yXYpUDz1Q/0mT9i2QvCykNznMCzHAUFM0Ckp99xqfJNyMT4Wp+S8IegMMSKUeY7g8lcbx3IaWf8Xq0QAAA=)';
    function thumb(w) {
      var d = window.WBG && window.WBG[w];
      if (d) return d + ' center/cover';
      if (w === 'lantern') return HOME_THUMB || GRAD.lantern;
      return GRAD[w] || GRAD.lantern;
    }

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
        '.wpk-w{display:flex;flex-wrap:wrap;justify-content:center;gap:9px;margin-top:8px}' +
        '.wpk-w button{flex:0 0 calc((100% - 9px)/2)}' +
        '.wpk-w button{position:relative;padding:0;box-sizing:border-box;border:1.5px solid rgba(244,185,164,.35);border-radius:16px;overflow:hidden;' +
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
      /* نبدأ تحميل صور العوالم بس لما الكارت يبان فعلاً (المستلم مبيشوفهوش أبدًا) */
      if (window.IntersectionObserver) {
        var io = new IntersectionObserver(function (es) {
          for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) { prefetchAll(); io.disconnect(); }
        });
        io.observe(box);
      }
      /* احتياطي: لو الـobserver ماشتغلش (خطوة مخفية وقت الإنشاء)، نحمّل الصور أول ما الكارت يبان */
      var tries = 0;
      var tick = setInterval(function () {
        tries++;
        if (prefetched || tries > 75) { clearInterval(tick); return; }
        if (box.getBoundingClientRect().height > 0) { clearInterval(tick); prefetchAll(); }
      }, 400);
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
        b.innerHTML = '<i style="background:' + thumb(w) + '"></i><b>' + (NAMES[w] || w) + '</b>';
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

    /* نحمّل خلفيات العوالم في الخلف (واحد ورا التاني) عشان صور الكارت تبقى حقيقية */
    function upgrade() {
      var btns = document.querySelectorAll('#wpkW button');
      WORLDS.list.forEach(function (w, i) {
        var ic = btns[i] && btns[i].querySelector('i');
        if (ic) ic.style.background = thumb(w);
      });
    }
    var prefetched = false;
    function prefetchAll() {
      if (prefetched || !window.Worlds || !window.Worlds.prefetch) return;
      prefetched = true;
      WORLDS.list.forEach(function (w) {
        try {
          window.Worlds.prefetch(w).then(function () { if (window.WBG && window.WBG[w]) upgrade(); });
        } catch (e) {}
      });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
    else build();
  } catch (e) {}
})();
