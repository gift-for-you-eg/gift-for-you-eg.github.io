(function(){
  var css = `
#hhLand{position:fixed;inset:0;z-index:60;overflow-y:auto;-webkit-overflow-scrolling:touch;display:none;direction:rtl;color:#fbf1ea;
  font-family:"Cairo","Segoe UI",Tahoma,sans-serif;
  background:radial-gradient(120% 80% at 50% 0%,#3d1a2b 0%,#24101c 42%,#150c14 72%,#0c0609 100%)}
#hhLand.on{display:block}
body:has(#hhLand.on) .up-bar{display:none!important}
#hhLand .in{max-width:440px;margin:0 auto;padding:24px 20px calc(34px + env(safe-area-inset-bottom));text-align:center}
#hhLand .brand{font-family:"Amiri",serif;font-size:21px;color:#e8b9a6;margin:0 0 14px;letter-spacing:.02em}

/* ===== بطاقة الهدية اللي بتتفتح لوحدها ===== */
#hhLand .stage{position:relative;width:100%;max-width:326px;margin:0 auto;aspect-ratio:3/3.45;border-radius:26px;overflow:hidden;
  background:#1b0f1a;border:1px solid rgba(244,185,164,.3);
  box-shadow:0 22px 50px -22px rgba(0,0,0,.9),inset 0 0 0 1px rgba(255,255,255,.05)}
#hhLand .art{position:absolute;inset:0;background-position:50% 6%;background-size:cover;transform:scale(1.04)}
#hhLand .veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,6,10,.74) 0%,rgba(12,6,10,.4) 32%,rgba(12,6,10,.9) 100%)}

#hhLand .gift{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:18px 14px 14px;
  opacity:0;filter:blur(7px);transform:translateY(10px);transition:opacity .9s ease,filter .9s ease,transform .9s ease}
#hhLand .stage.open .gift{opacity:1;filter:none;transform:none}
#hhLand .to{font-size:11.5px;letter-spacing:.3em;padding-right:.3em;color:#f3cbbd;opacity:.92;margin:4px 0 2px}
#hhLand .her{font-family:"Amiri",serif;font-size:33px;line-height:1.25;margin:0;color:#fde6d5;text-shadow:0 2px 20px rgba(255,150,140,.45)}
#hhLand .orn{font-size:11px;color:#f0a5a0;margin:3px 0 2px}
#hhLand .from{font-size:11.5px;color:#f0c6bb;margin-bottom:12px}
#hhLand .cnt{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:12px;width:100%;max-width:244px}
#hhLand .cnt div{background:rgba(20,9,16,.62);border:1px solid rgba(244,185,164,.3);border-radius:12px;padding:5px 2px}
#hhLand .cnt b{display:block;font-size:16px;font-weight:700;color:#fff3ea;line-height:1.25;font-variant-numeric:tabular-nums}
#hhLand .cnt span{display:block;font-size:9.5px;color:rgba(246,201,204,.78)}
#hhLand .note{margin-top:auto;width:100%;background:rgba(22,9,17,.58);border:1px solid rgba(244,185,164,.26);
  border-radius:16px;padding:9px 12px 8px;text-align:right;min-height:68px;box-sizing:border-box}
#hhLand .note p{font-family:"Amiri",serif;font-size:13.5px;line-height:1.85;margin:0;color:#fbe9dd;min-height:1.85em}
#hhLand .note .sig{font-family:"Amiri",serif;font-size:12px;color:#f0b9a9;margin-top:5px;text-align:left;opacity:0;transition:opacity .5s ease}
#hhLand .stage.typed .note .sig{opacity:1}
#hhLand .cur{display:inline-block;width:1.5px;height:.95em;background:#f0b9a9;vertical-align:-.14em;margin-right:1px;animation:hhblink .9s steps(1) infinite}
@keyframes hhblink{0%,49%{opacity:1}50%,100%{opacity:0}}

/* ===== غلاف الهدية المقفول ===== */
#hhLand .cover{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;
  background:radial-gradient(120% 90% at 50% 18%,rgba(48,22,36,.9) 0%,rgba(26,12,21,.93) 55%,rgba(14,6,12,.97) 100%);
  transition:opacity .85s ease,transform .85s ease}
#hhLand .stage.open .cover{opacity:0;transform:scale(1.05);pointer-events:none}
#hhLand .cover .cl{font-family:"Amiri",serif;font-size:19px;color:#fbdcc6;margin:0}
#hhLand .cover .cs{font-size:11.5px;color:rgba(246,201,204,.72);margin:0}
#hhLand .envbox{position:relative;width:152px;height:104px;filter:drop-shadow(0 14px 20px rgba(0,0,0,.55))}
#hhLand .envbox svg{width:152px;height:104px;display:block}
#hhLand .seal{position:absolute;left:50%;top:52%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:48% 52% 51% 49%/50% 49% 51% 50%;
  display:grid;place-items:center;font-family:"Amiri",serif;font-size:22px;line-height:1;color:#4a0a18;
  background:radial-gradient(circle at 34% 28%,#f27b8e,#c8324f 56%,#8a1630 100%);
  box-shadow:inset 0 2px 3px rgba(255,255,255,.4),inset 0 -4px 8px rgba(0,0,0,.42),0 0 20px rgba(240,120,130,.5);
  transition:transform .8s cubic-bezier(.34,.9,.3,1),opacity .8s ease}
#hhLand .stage.opening .seal{transform:translateY(-40px) rotate(-18deg);opacity:0}

/* ===== تحت البطاقة ===== */
#hhLand .lead{font-size:14.5px;line-height:1.95;color:#f6c9cc;margin:16px auto 18px;max-width:360px}
#hhLand .go{display:block;width:100%;min-height:56px;border:1px solid rgba(255,230,215,.5);border-radius:999px;
  font:700 18px "Cairo",sans-serif;cursor:pointer;color:#3a1622;
  background:linear-gradient(180deg,#f7c6ad,#e29a8e 60%,#cf7e86);
  box-shadow:0 0 28px -2px rgba(240,165,143,.62),inset 0 1px 0 rgba(255,255,255,.45)}
#hhLand .free{font-size:12.5px;color:rgba(246,201,204,.72);margin:9px 0 20px}
#hhLand .demo{display:block;width:100%;box-sizing:border-box;min-height:48px;line-height:46px;margin-top:10px;
  border:1px solid rgba(244,185,164,.5);border-radius:999px;text-align:center;text-decoration:none;
  font:700 15.5px "Cairo",sans-serif;color:#f9d7c6;background:rgba(255,255,255,.06)}
#hhLand .steps{list-style:none;margin:22px 0 18px;padding:0;text-align:right}
#hhLand .steps li{display:flex;gap:12px;align-items:center;padding:12px 14px;margin-bottom:10px;border-radius:16px;
  background:rgba(255,255,255,.06);border:1px solid rgba(244,185,164,.2);font-size:14.5px;line-height:1.7}
#hhLand .steps b{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;
  background:linear-gradient(180deg,#f7c6ad,#e29a8e);color:#3a1622;font-size:15px}
#hhLand details{text-align:right;border:1px solid rgba(244,185,164,.22);border-radius:16px;background:rgba(255,255,255,.04);padding:4px 14px}
#hhLand summary{cursor:pointer;padding:12px 0;font-size:15px;color:#f9d7c6;list-style:none}
#hhLand summary::-webkit-details-marker{display:none}
#hhLand details ul{margin:0 0 10px;padding:0 18px 0 0;font-size:14px;line-height:1.95;color:rgba(251,241,234,.88)}
#hhLand details li{margin-bottom:6px}
#hhLand .hgift{display:block;margin:0 auto 16px;max-width:340px;box-sizing:border-box;text-decoration:none;padding:10px 16px;
  border-radius:999px;border:1px solid rgba(244,185,164,.34);background:rgba(255,255,255,.055);color:#f9d7c6;font-size:13.5px;line-height:1.7}
#hhLand .hgift b{color:#ffe3cf;font-weight:600}
#hhLand .hgift[hidden]{display:none}
#hhLand .fine{font-size:12px;color:rgba(246,201,204,.5);margin-top:22px}
#seoInfo{max-width:460px;margin:0 auto;padding:8px 22px 30px;text-align:right;color:rgba(251,241,234,.88);
  font-family:"Cairo","Segoe UI",Tahoma,sans-serif}
#seoInfo h2{font-family:"Amiri",serif;font-size:24px;line-height:1.5;color:#fbdcc6;margin:22px 0 8px}
#seoInfo h3{font-size:15px;color:#f9d7c6;margin:14px 0 2px}
#seoInfo p,#seoInfo li{font-size:14px;line-height:1.95;margin:0 0 6px}
#seoInfo ol{margin:0;padding:0 20px 0 0}
.brandtag{font-family:"Amiri",serif;font-size:20px;color:#e8b9a6;text-align:center;margin:0 0 -6px;letter-spacing:.02em}

/* الحركة: الزرار و«مجاني» بيظهروا بعد ما الهدية تتفتح (بس لو الحركة شغالة) */
#hhLand.anim .go,#hhLand.anim .free{opacity:0;transform:translateY(12px);transition:opacity .7s ease,transform .7s ease}
#hhLand.anim.cta .go,#hhLand.anim.cta .free{opacity:1;transform:none}
#hhLand.anim.cta .go{box-shadow:0 0 34px -1px rgba(240,165,143,.75),inset 0 1px 0 rgba(255,255,255,.45)}
@media (max-width:344px){
  #hhLand .her{font-size:29px}
  #hhLand .cnt b{font-size:15px}
  #hhLand .note p{font-size:12.5px;line-height:1.8}
  #hhLand .lead{font-size:13.5px}
}
@media (prefers-reduced-motion:reduce){
  #hhLand .gift{transition:none;opacity:1;filter:none;transform:none}
  #hhLand .cover{transition:none}
  #hhLand.anim .go{opacity:1;transform:none}
  #hhLand .cur{animation:none}
}`;

  var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

  var envSvg='<svg viewBox="0 0 152 104" aria-hidden="true">'
    +'<defs><linearGradient id="hhEnvG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf4e3"/><stop offset=".45" stop-color="#f6e6c9"/><stop offset="1" stop-color="#dfc198"/></linearGradient>'
    +'<linearGradient id="hhEnvF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf0da"/><stop offset="1" stop-color="#ecd8b4"/></linearGradient></defs>'
    +'<path d="M8 16h136a6 6 0 0 1 6 6v66a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V22a6 6 0 0 1 6-6z" fill="url(#hhEnvG)" stroke="#c8a676" stroke-width="1.1"/>'
    +'<path d="M2 20 76 70 150 20" fill="none" stroke="#c9a677" stroke-width="1.1" opacity=".9"/>'
    +'<path d="M2 18 76 66 150 18Z" fill="url(#hhEnvF)" opacity=".96"/>'
    +'<path d="M2 90 76 60 150 90" fill="none" stroke="#d3b389" stroke-width="1" opacity=".45"/>'
    +'</svg>';

  var land=document.createElement('div'); land.id='hhLand';
  land.innerHTML='<div class="in">'
    +'<p class="brand">باسورد الحب</p>'
    +'<a class="hgift" id="hhGift" hidden></a>'
    +'<div class="stage" id="hhStage" aria-hidden="true">'
      +'<div class="art" id="hhArt"></div><div class="veil"></div>'
      +'<div class="cover"><p class="cl">هدية لـ نور</p><div class="envbox">'+envSvg+'<i class="seal">ي</i></div><p class="cs">من يوسف</p></div>'
      +'<div class="gift">'
        +'<span class="to">إلى</span><h2 class="her">نور</h2><span class="orn">♥</span><span class="from">من يوسف</span>'
        +'<div class="cnt"><div><b id="hhY">0</b><span>سنة</span></div><div><b id="hhM">0</b><span>شهر</span></div><div><b id="hhD">0</b><span>يوم</span></div>'
        +'<div><b id="hhH">0</b><span>ساعة</span></div><div><b id="hhMi">0</b><span>دقيقة</span></div><div><b id="hhS">0</b><span>ثانية</span></div></div>'
        +'<div class="note"><p id="hhLine"></p><div class="sig">يوسف</div></div>'
      +'</div>'
    +'</div>'
    +'<p class="lead">دي هدية حقيقية من حد للي بيحبه: رسالة بكلامه، صورهم، وعداد بيحسب من أول يوم. الباسورد اللي اختاره هو اللي بيفتحها.</p>'
    +'<button class="go" id="hhGo" type="button">اعمل واحدة زيها</button>'
    +'<p class="free">مجاني وبدون حساب · جاهزة في دقيقتين من الموبايل</p>'
    +'<a class="demo" id="hhDemo" href="https://gift-for-you-eg.github.io/?s=h1_eyJ2Ijo0LCJtIjoiZSIsImsiOiJ1RnNLd0duR3dmZE1IOFdIRm53ZTdBIiwicCI6W1siZiIsIlRTRWs2VGNZUUpiWE5EVno4ZGJ4UXQ2ZyJdXSwibyI6IiJ9" target="_blank" rel="noopener">شوف مثال هدية</a>'
    +'<button class="demo" id="hhMine" type="button">هداياي · الهدايا اللي عملتها</button>'
    +'<ol class="steps"><li><b>1</b><span>اكتب رسالتك وضيف صورك والتاريخ اللي يخصكم</span></li><li><b>2</b><span>اختار باسورد من 4 لـ 6 أرقام</span></li><li><b>3</b><span>انسخ اللينك وابعته للشخص اللي بتحبه</span></li></ol>'
    +'<details><summary>الخصوصية والأمان (اقراها قبل ما تبعت)</summary><ul>'
      +'<li>مفيش حساب ولا تسجيل ومفيش إعلانات.</li>'
      +'<li>الهدية بتتشفر على جهازك قبل ما تتحفظ، ومفتاح الفك جوه اللينك نفسه. أي حد معاه اللينك كامل يقدر يفتحها، فابعته للشخص ده بس.</li>'
      +'<li>إحنا مش بنقرا الاسم ولا الرسالة ولا الصور. اللي بيوصلنا إن هدية اتعملت (عدد بس)، ومش بنعرف مين عملها ولا لمين.</li>'
      +'<li>الباسورد قفل خفيف علشان المفاجأة، مش حماية حقيقية.</li>'
      +'<li><b>مفيش حساب ولا استرجاع:</b> مفتاح الهدية في اللينك نفسه، فلو اللينك ضاع مش هينفع نرجّعه ولا نلاقيه. احتفظ باللينك في مكان آمن.</li>'
      +'<li>النسخة المشفرة بتتحفظ على قاعدة بيانات <bdi dir="ltr">Google Firebase</bdi> المجانية، ومفيش وقت محدد بتتمسح فيه. ومع كده خدمة مجانية مفيش ضمان إنها تفضل للأبد، فاحتفظ باللينك.</li>'
      +'<li>الخطوط بتتحمل من <bdi dir="ltr">Google Fonts</bdi>، والموسيقى من يوتيوب لو ضفت لينك.</li>'
      +'<li><a href="privacy.html" style="color:#ffe3cf">الخصوصية وبياناتي بالتفصيل</a></li>'
    +'</ul></details>'
    +'<p class="fine">باسورد الحب</p></div>';
  document.body.appendChild(land);

  /* خلفية الهدية: نفس صورة الموقع (hero.js بيحمّلها بعدين، فبنستناها) */
  (function(){
    var art=document.getElementById('hhArt');
    if(!art) return;
    function paint(){
      try{
        if(window.BH){ art.style.backgroundImage='url('+window.BH+')'; return true; }
        var el=document.querySelector('.bgimg.bg_hero');
        if(el){ var bg=getComputedStyle(el).backgroundImage; if(bg&&bg!=='none'){ art.style.backgroundImage=bg; return true; } }
      }catch(e){}
      return false;
    }
    if(paint()) return;
    var n=0, iv=setInterval(function(){ n++; if(paint()||n>40) clearInterval(iv); },150);
  })();

  try{ var gv=localStorage.getItem('hb_gift'), ga=document.getElementById('hhGift');
    if(gv&&ga){ ga.href=gv; ga.innerHTML='<b>فيه هدية مستنياك</b> · افتحها'; ga.removeAttribute('hidden'); }
  }catch(e){}

  /* ---------- العداد الحقيقي ---------- */
  var start=new Date(2023,1,14,0,0,0);
  function two(n){ return n<10?('0'+n):(''+n); }
  function tick(){
    var now=new Date();
    var y=now.getFullYear()-start.getFullYear();
    var m=now.getMonth()-start.getMonth();
    var d=now.getDate()-start.getDate();
    if(d<0){ m--; d+=new Date(now.getFullYear(),now.getMonth(),0).getDate(); }
    if(m<0){ y--; m+=12; }
    var set=function(id,v){ var el=document.getElementById(id); if(el) el.textContent=v; };
    set('hhY',y); set('hhM',m); set('hhD',d);
    set('hhH',now.getHours()); set('hhMi',two(now.getMinutes())); set('hhS',two(now.getSeconds()));
  }
  tick(); setInterval(tick,1000);

  /* ---------- الهدية بتتفتح لوحدها ---------- */
  var stage=document.getElementById('hhStage');
  var lineEl=document.getElementById('hhLine');
  var line='كل يوم بيعدّي وأنا حاسس إن حكايتنا لسه في أولها.';
  var reduce=false;
  try{ reduce=matchMedia('(prefers-reduced-motion:reduce)').matches; }catch(e){}
  function typeLine(){
    if(!lineEl) return;
    var i=0, cur=document.createElement('span'); cur.className='cur';
    lineEl.textContent=''; lineEl.appendChild(cur);
    if(reduce){ lineEl.textContent=line; stage.classList.add('typed'); return; }
    var step=function(){
      if(i>=line.length){ if(cur.parentNode) cur.parentNode.removeChild(cur); stage.classList.add('typed'); return; }
      cur.insertAdjacentText('beforebegin', line.charAt(i++));
      setTimeout(step, 26);
    };
    step();
  }
  function play(){
    if(reduce){ stage.classList.add('opening','open'); typeLine(); return; }
    land.classList.add('anim');
    setTimeout(function(){ stage.classList.add('opening'); }, 900);
    setTimeout(function(){ stage.classList.add('open'); }, 1450);
    setTimeout(typeLine, 2100);
    setTimeout(function(){ land.classList.add('cta'); }, 3200);
  }
  play();

  /* ---------- باقي الصفحة ---------- */
  var seo=document.getElementById('seoInfo');
  if(seo){ if(location.search||location.hash){ seo.parentNode.removeChild(seo); } else { land.appendChild(seo); } }

  var setup=document.getElementById('setup'), edit=document.getElementById('cancelEdit');
  var h1=setup&&setup.querySelector('h1');
  if(h1){ var bt=document.createElement('p'); bt.className='brandtag'; bt.textContent='هدية رومانسية بباسورد'; h1.parentNode.insertBefore(bt,h1); }

  var done=false;
  /* اللي جاي من زرار «اعمل هدية» (‎?new=1) يدخل على الفورم على طول، من غير ما يشوف صفحة البداية تاني */
  var skipLanding=/[?&]new=1(&|$)/.test(location.search);
  function check(){
    if(done||!setup) return;
    var showing=setup.classList.contains('show');
    var editing=edit&&edit.style.display==='block';
    if(showing&&!editing&&!skipLanding){ land.classList.add('on'); document.body.style.overflow='hidden'; }
  }
  document.getElementById('hhGo').addEventListener('click',function(){
    done=true;
    land.classList.remove('on'); document.body.style.overflow=''; window.scrollTo(0,0);
  });
  var mine=document.getElementById('hhMine');
  if(mine) mine.addEventListener('click',function(){
    try{ if(window.openMyGifts){ window.openMyGifts(); return; } }catch(e){}
  });
  if(setup&&window.MutationObserver) new MutationObserver(check).observe(setup,{attributes:true,attributeFilter:['class']});
  check();
})();
;(function(){try{var s=document.createElement('script');s.src='up1.js?v=6';document.body.appendChild(s);}catch(e){}})();
