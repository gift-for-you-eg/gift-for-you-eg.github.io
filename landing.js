(function(){
  var css='\
#hhLand{position:fixed;inset:0;z-index:60;overflow-y:auto;-webkit-overflow-scrolling:touch;display:none;direction:rtl;color:#fbf1ea;font-family:"Cairo","Segoe UI",Tahoma,sans-serif;\
background:radial-gradient(120% 80% at 50% 0%,#3d1a2b 0%,#24101c 42%,#150c14 72%,#0c0609 100%)}\
#hhLand.on{display:block}\
#hhLand .in{max-width:460px;margin:0 auto;padding:44px 22px calc(40px + env(safe-area-inset-bottom));text-align:center}\
#hhLand .ico{width:74px;height:68px;margin:0 auto 6px;filter:drop-shadow(0 0 18px rgba(240,160,170,.55))}\
#hhLand h1{font-family:"Amiri",serif;font-size:46px;line-height:1.3;margin:6px 0 4px;color:#fbdcc6;font-weight:700}\
#hhLand .lead{font-size:16px;line-height:1.9;color:#f6c9cc;margin:2px 0 20px}\
#hhLand .steps{list-style:none;margin:0 0 24px;padding:0;text-align:right}\
#hhLand .steps li{display:flex;gap:12px;align-items:center;padding:12px 14px;margin-bottom:10px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(244,185,164,.2);font-size:15px;line-height:1.7}\
#hhLand .steps b{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(180deg,#f7c6ad,#e29a8e);color:#3a1622;font-size:15px}\
#hhLand .go{display:block;width:100%;min-height:54px;border:1px solid rgba(255,230,215,.5);border-radius:999px;font:700 18px "Cairo",sans-serif;cursor:pointer;color:#3a1622;\
background:linear-gradient(180deg,#f7c6ad,#e29a8e 60%,#cf7e86);box-shadow:0 0 26px -2px rgba(240,165,143,.6),inset 0 1px 0 rgba(255,255,255,.45)}\
#hhLand .demo{display:block;width:100%;box-sizing:border-box;min-height:48px;line-height:46px;margin-top:10px;border:1px solid rgba(244,185,164,.5);border-radius:999px;text-align:center;text-decoration:none;font:700 16px "Cairo",sans-serif;color:#f9d7c6;background:rgba(255,255,255,.06)}\
#hhLand .hooks{margin:2px 0 12px;line-height:1.55}\
#hhLand .hooks .free{display:block;font-size:13px;color:rgba(246,201,204,.72);margin:0}\
#hhLand .hooks .lockline{display:block;font-size:13.5px;color:#f9d7c6;margin-top:3px}\
#hhLand .free{font-size:13px;color:rgba(246,201,204,.7);margin:10px 0 26px}\
#hhLand details{text-align:right;border:1px solid rgba(244,185,164,.22);border-radius:16px;background:rgba(255,255,255,.04);padding:4px 14px}\
#hhLand summary{cursor:pointer;padding:12px 0;font-size:15px;color:#f9d7c6;list-style:none}\
#hhLand summary::-webkit-details-marker{display:none}\
#hhLand details ul{margin:0 0 10px;padding:0 18px 0 0;font-size:14px;line-height:1.95;color:rgba(251,241,234,.88)}\
#hhLand details li{margin-bottom:6px}\
#hhLand .hgift{display:block;margin:0 auto 16px;max-width:340px;box-sizing:border-box;text-decoration:none;padding:10px 16px;border-radius:999px;border:1px solid rgba(244,185,164,.34);background:rgba(255,255,255,.055);color:#f9d7c6;font-size:13.5px;line-height:1.7}\
#hhLand .hgift b{color:#ffe3cf;font-weight:600}\
#hhLand .hgift[hidden]{display:none}\
#hhLand .fine{font-size:12px;color:rgba(246,201,204,.5);margin-top:22px}\
#seoInfo{max-width:460px;margin:0 auto;padding:8px 22px 30px;text-align:right;color:rgba(251,241,234,.88);font-family:"Cairo","Segoe UI",Tahoma,sans-serif}\
#seoInfo h2{font-family:"Amiri",serif;font-size:24px;line-height:1.5;color:#fbdcc6;margin:22px 0 8px}\
#seoInfo h3{font-size:15px;color:#f9d7c6;margin:14px 0 2px}\
#seoInfo p,#seoInfo li{font-size:14px;line-height:1.95;margin:0 0 6px}\
#seoInfo ol{margin:0;padding:0 20px 0 0}\
.brandtag{font-family:"Amiri",serif;font-size:20px;color:#e8b9a6;text-align:center;margin:0 0 -6px;letter-spacing:.02em}';
  var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
  var land=document.createElement('div'); land.id='hhLand';
  land.innerHTML='<div class="in">\
<a class="hgift" id="hhGift" hidden></a>\
<svg class="ico" viewBox="0 0 32 29" aria-hidden="true"><defs><linearGradient id="hhg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbd3cc"/><stop offset="1" stop-color="#e8a0a8"/></linearGradient></defs><path d="M16 28C5 20 1 14 1 8.5 1 4.3 4.200 1 8.300 1c3 0 5.700 1.700 7.700 4.700C18 2.700 20.700 1 23.700 1 27.800 1 31 4.300 31 8.500 31 14 27 20 16 28z" fill="url(#hhg)"/></svg>\
<h1>باسورد الحب</h1>\
<p class="hooks"><span class="free">مجاني وبدون حساب</span><span class="lockline">هدية مقفولة، مش هتفتح غير بالباسورد اللي تختاره انت</span></p>\
<p class="lead">اعمل هدية رومانسية لحد بتحبه من الموبايل في دقيقتين: رسالة بكلامك، صور ذكرياتكم، عداد بيحسب من يوم ما حكايتكم بدأت، ولحن من يوتيوب لو حابب. وكل ده في لينك واحد بباسورد.</p>\
<ol class="steps"><li><b>1</b><span>اكتب رسالتك وضيف صورك والتاريخ اللي يخصكم</span></li><li><b>2</b><span>اختار باسورد من 4 لـ 6 أرقام</span></li><li><b>3</b><span>انسخ اللينك وابعته للشخص اللي بتحبه</span></li></ol>\
<button class="go" id="hhGo" type="button">اعمل هديتك دلوقتي</button>\
<a class="demo" id="hhDemo" href="https://gift-for-you-eg.github.io/?s=h1_eyJ2Ijo0LCJtIjoiZSIsImsiOiJ1RnNLd0duR3dmZE1IOFdIRm53ZTdBIiwicCI6W1siZiIsIlRTRWs2VGNZUUpiWE5EVno4ZGJ4UXQ2ZyJdXSwibyI6IiJ9" target="_blank" rel="noopener">شوف مثال هدية</a>\
<button class="demo" id="hhMine" type="button">هداياي · الهدايا اللي عملتها</button>\
<details><summary>الخصوصية والأمان (اقراها قبل ما تبعت)</summary><ul>\
<li>مفيش حساب ولا تسجيل ومفيش إعلانات.</li>\
<li>الهدية بتتشفر على جهازك قبل ما تتحفظ، ومفتاح الفك جوه اللينك نفسه. أي حد معاه اللينك كامل يقدر يفتحها، فابعته للشخص ده بس.</li>\
<li>إحنا مش بنقرا الاسم ولا الرسالة ولا الصور. اللي بيوصلنا إن هدية اتعملت (عدد بس)، ومش بنعرف مين عملها ولا لمين.</li>\
<li>الباسورد قفل خفيف علشان المفاجأة، مش حماية حقيقية.</li>\
<li><b>مفيش حساب ولا استرجاع:</b> مفتاح الهدية في اللينك نفسه، فلو اللينك ضاع مش هينفع نرجّعه ولا نلاقيه. احتفظ باللينك في مكان آمن.</li>\
<li>النسخة المشفرة بتتحفظ على قاعدة بيانات <bdi dir="ltr">Google Firebase</bdi> المجانية، ومفيش وقت محدد بتتمسح فيه. ومع كده خدمة مجانية مفيش ضمان إنها تفضل للأبد، فاحتفظ باللينك.</li>\
<li>الخطوط بتتحمل من <bdi dir="ltr">Google Fonts</bdi>، والموسيقى من يوتيوب لو ضفت لينك.</li>\
<li><a href="privacy.html" style="color:#ffe3cf">الخصوصية وبياناتي بالتفصيل</a></li>\
</ul></details>\
<p class="fine">باسورد الحب</p></div>';
  document.body.appendChild(land);
  try{ var gv=localStorage.getItem('hb_gift'), ga=document.getElementById('hhGift');
    if(gv&&ga){ ga.href=gv; ga.innerHTML='<b>فيه هدية مستنياك</b> · افتحها'; ga.removeAttribute('hidden'); }
  }catch(e){}
  var seo=document.getElementById('seoInfo');
  if(seo){ if(location.search||location.hash){ seo.parentNode.removeChild(seo); } else { land.appendChild(seo); } }
  var setup=document.getElementById('setup'), edit=document.getElementById('cancelEdit');
  var h1=setup&&setup.querySelector('h1');
  if(h1){ var bt=document.createElement('p'); bt.className='brandtag'; bt.textContent='هدية رومانسية بباسورد'; h1.parentNode.insertBefore(bt,h1); }
  var done=false;
  function check(){
    if(done||!setup) return;
    var showing=setup.classList.contains('show');
    var editing=edit&&edit.style.display==='block';
    if(showing&&!editing){ land.classList.add('on'); document.body.style.overflow='hidden'; }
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
;(function(){try{var s=document.createElement('script');s.src='up1.js?v=5';document.body.appendChild(s);}catch(e){}})();
