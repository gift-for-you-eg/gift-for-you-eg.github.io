/* up1.js: دعوة المستلم، إنشاء على خطوات + معاينة حية + مسودة، وشاشة نجاح كاملة */
(function(){
 'use strict';
 var $=function(id){ return document.getElementById(id); };
 var setup=$('setup'); if(!setup) return;

 var css='\
.up-prog{display:flex;gap:6px;margin:4px 0 14px;direction:rtl}\
.up-prog i{flex:1;text-align:center;font-style:normal;font-size:12px;padding:7px 2px;border-radius:12px;color:rgba(246,201,204,.55);border:1px solid rgba(244,185,164,.2);background:rgba(255,255,255,.04)}\
.up-prog i.on{color:#3a1622;background:linear-gradient(180deg,#f7c6ad,#e29a8e);border-color:transparent;font-weight:700}\
.up-prog i.done{color:#f9d7c6;border-color:rgba(244,185,164,.55)}\
.up-hide{display:none!important}\
.up-nav{display:flex;gap:10px;margin:14px 0 6px;direction:rtl}\
.up-nav button{flex:1;margin:0!important}\
.up-bar{display:none;position:fixed;left:0;right:0;bottom:0;z-index:65;padding:10px 18px calc(10px + env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(21,12,20,0),rgba(21,12,20,.95) 38%);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);direction:rtl}\
body:has(.setup.show) .up-bar{display:block}\
.up-bar .up-nav{margin:0}\
.setup.show{padding-bottom:calc(124px + env(safe-area-inset-bottom))!important}\
.up-nav .up-back{flex:0 0 32%}\
.up-lv{margin:0 0 16px;border-radius:20px;border:1px solid rgba(244,185,164,.4);background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.03));padding:12px 14px;text-align:center;box-shadow:0 0 18px -6px rgba(240,165,143,.45)}\
.up-lv .t{font-size:11.5px;color:rgba(246,201,204,.7);margin:0 0 8px;letter-spacing:.04em}\
.up-lv .to{font-family:"Aref Ruqaa","Amiri",serif;font-size:24px;color:#fbdcc6;margin:0 0 4px;min-height:30px}\
.up-lv .cnt{font-size:12.5px;color:#f9d7c6;margin:0 0 8px;line-height:1.7}\
.up-lv .ltr{font-family:"Amiri",serif;font-size:15.5px;line-height:1.9;color:#fbf1ea;margin:0 0 8px;max-height:3.9em;overflow:hidden;white-space:pre-line}\
.up-lv .ph{display:none;width:84px;height:104px;margin:4px auto 8px;border-radius:42px 42px 8px 8px;border:2px solid #caa97c;overflow:hidden;background:#000}\
.up-lv .ph img{width:100%;height:100%;object-fit:cover;display:block}\
.up-lv .sur{font-size:12.5px;color:#f4b9a4;margin:0 0 4px;min-height:16px}\
.up-lv .fr{font-size:12px;color:rgba(246,201,204,.7)}\
.up-draft{margin:0 0 12px;padding:10px 12px;border-radius:14px;border:1px solid rgba(244,185,164,.4);background:rgba(255,255,255,.06);font-size:13px;color:#f9d7c6;line-height:1.7;display:flex;gap:10px;align-items:center;justify-content:space-between;direction:rtl}\
.up-draft button{flex:none;font:600 12.5px "Cairo",sans-serif;color:#3a1622;background:linear-gradient(180deg,#f7c6ad,#e29a8e);border:0;border-radius:999px;padding:7px 12px;cursor:pointer}\
.up-inv{display:none;margin:22px auto 6px;max-width:340px;padding:18px 16px;border-radius:22px;text-align:center;border:1px solid rgba(244,185,164,.45);background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.03));box-shadow:0 0 22px -6px rgba(240,165,143,.5);direction:rtl}\
.up-inv.show{display:block;animation:upfade 1.2s ease both}\
@keyframes upfade{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}\
.up-inv h4{margin:0 0 6px;font-family:"Aref Ruqaa","Amiri",serif;font-size:22px;color:#fbdcc6;font-weight:700}\
.up-inv p{margin:0 0 12px;font-size:13.5px;line-height:1.9;color:#f6c9cc}\
.up-inv a{display:block;text-decoration:none;text-align:center;padding:13px;border-radius:999px;font:700 16px "Cairo",sans-serif;color:#3a1622;background:linear-gradient(180deg,#f7c6ad,#e29a8e 60%,#cf7e86)}\
.up-inv small{display:block;margin-top:8px;font-size:11.5px;color:rgba(246,201,204,.6)}\
#shareModal{z-index:90}\
.up-keep{margin:14px 0 0;padding:10px 12px;border-radius:14px;border:1px solid rgba(244,185,164,.45);background:rgba(255,255,255,.07);font-size:12.5px;line-height:1.9;color:#f9d7c6;text-align:right}\
.up-keep b{color:#fbdcc6}\
#upWa{background:linear-gradient(180deg,#9be3b0,#4fb676 70%,#3a9c60);color:#0d2a18;font-weight:700}\
';
 var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

 /* ================= إنشاء على خطوات ================= */
 var flds=[].slice.call(setup.querySelectorAll(':scope > .fld'));
 var more=setup.querySelector(':scope > details.more');
 var err=$('setupErr'), save=$('saveBtn'), cancel=$('cancelEdit');
 var stepOf=[1,1,1,1,1,2,2,3];
 var groups={1:[],2:[],3:[]};
 flds.forEach(function(f,i){ groups[stepOf[i]||3].push(f); });
 if(more) groups[3].push(more);
 groups[3].push(err);
 groups[3]=groups[3].filter(function(el){ return el!==save; });

 var prog=document.createElement('div'); prog.className='up-prog';
 ['١ الرسالة','٢ الصور والأغنية','٣ الباسورد'].forEach(function(l){ var i=document.createElement('i'); i.textContent=l; prog.appendChild(i); });
 var nav=document.createElement('div'); nav.className='up-nav';
 var back=document.createElement('button'); back.type='button'; back.className='btn ghost up-back'; back.textContent='رجوع';
 var next=document.createElement('button'); next.type='button'; next.className='btn up-next'; next.textContent='التالي';
 var bar=document.createElement('div'); bar.className='up-bar';
 nav.appendChild(save); nav.appendChild(next); nav.appendChild(back);
 bar.appendChild(nav);
 var firstFld=flds[0];

 var lv=document.createElement('div'); lv.className='up-lv'; lv.setAttribute('aria-live','polite');
 lv.innerHTML='<div class="t">معاينة حية: كده هتظهر هديتك</div><div class="to"></div><div class="cnt"></div><div class="ph"><img alt=""></div><div class="ltr"></div><div class="sur"></div><div class="fr"></div>';

 var step=1;
 function showStep(n){
 step=n;
 [1,2,3].forEach(function(k){ groups[k].forEach(function(el){ if(el) el.classList.toggle('up-hide',k!==n); }); });
 [].forEach.call(prog.children,function(i,idx){ i.className=(idx+1===n)?'on':(idx+1<n?'done':''); });
 back.style.display=n>1?'':'none';
 next.style.display=n<3?'':'none';
 save.style.display=(n===3)?'':'none';
 nav.style.display='flex';
 window.scrollTo(0,0);
 }
 function problem(m){ err.classList.remove('up-hide'); err.textContent=m; try{ err.scrollIntoView({block:'center'}); }catch(e){} }
 next.addEventListener('click',function(){
 err.textContent='';
 if(step===1){
 var to=$('fTo').value.trim(), letter=$('fLetter').value.split('\n').map(function(x){return x.trim();}).filter(Boolean);
 var d=$('fDay').value, m=$('fMonth').value, y=$('fYear').value;
 var msg='';
 if(!to) msg=((window.SeasonTheme&&SeasonTheme.w&&SeasonTheme.w.err)||'اكتب اسم حبيبك أو حبيبتك.'); else if(!d||!m||!y) msg='اختار يوم وشهر وسنة العداد.'; else if(!letter.length) msg='اكتب الرسالة.';
 if(msg){ var e1=document.createElement('div'); e1.className='err'; e1.id='upErr1'; var old=$('upErr1'); if(old) old.remove(); e1.textContent=msg; groups[1][groups[1].length-1].appendChild(e1); try{ e1.scrollIntoView({block:'center'}); }catch(e){} return; }
 var o1=$('upErr1'); if(o1) o1.remove();
 }
 showStep(Math.min(3,step+1));
 });
 back.addEventListener('click',function(){ showStep(Math.max(1,step-1)); });
 var h1=setup.querySelector('h1');
 var anchor=setup.querySelector('.divider')||h1;
 anchor.parentNode.insertBefore(prog,anchor.nextSibling);
 prog.parentNode.insertBefore(lv,prog.nextSibling);
 document.body.appendChild(bar);
 /* خلّي الأزرار بعد آخر خطوة: nav قبل save، وsave يظهر في الخطوة الأخيرة بس */
 showStep(1);

 /* ================= معاينة حية ================= */
 var lastSig='';
 function render(){
 var to=$('fTo').value.trim(), from=$('fFrom').value.trim(), since=($('fSince').value||'من يوم').trim();
 var letter=$('fLetter').value.split('\n').map(function(x){return x.trim();}).filter(Boolean);
 var sur=$('fSurprise').value.trim();
 var d=$('fDay').value, m=$('fMonth').value, y=$('fYear').value, iso='';
 if(d&&m&&y){ iso=y+'-'+('0'+m).slice(-2)+'-'+('0'+d).slice(-2); }
 var src=''; try{ src=(items&&items[0]&&items[0].src)||''; }catch(e){}
 var sig=[to,from,since,letter.join('|'),sur,iso,src.length].join('~');
 if(sig===lastSig) return; lastSig=sig;
 lv.querySelector('.to').textContent=to?('إلى '+to):((window.SeasonTheme&&SeasonTheme.w&&SeasonTheme.w.prev)||'اسم حبيبك هنا');
 var cnt='';
 if(iso){ try{ var t=breakdown(iso+'T00:00:00'); cnt=since+' '+iso.split('-').reverse().join('/')+': '+t.y+' سنة · '+t.mo+' شهر · '+t.d+' يوم'; }catch(e){ cnt=''; } }
 lv.querySelector('.cnt').textContent=cnt||'العداد هيظهر هنا بعد ما تختار التاريخ';
 lv.querySelector('.ltr').textContent=letter.length?letter.slice(0,2).join('\n'):'أول سطرين من رسالتك هيظهروا هنا';
 var ph=lv.querySelector('.ph');
 if(src){ ph.style.display='block'; ph.querySelector('img').src=src; } else ph.style.display='none';
 lv.querySelector('.sur').textContent=sur||'';
 lv.querySelector('.fr').textContent=from?('من '+from):'';
 }

 /* ================= مسودة ================= */
 var DK='giftsite_draft_v1';
 function snapshot(withPhotos){
 var o={to:$('fTo').value,from:$('fFrom').value,day:$('fDay').value,month:$('fMonth').value,year:$('fYear').value,
 letter:$('fLetter').value,surprise:$('fSurprise').value,song:$('fSong').value,hint:$('fHint').value,since:$('fSince').value,outro:$('fOutro').value,ts:Date.now()};
 if(withPhotos){ try{ o.photos=(items||[]).map(function(p){return {src:p.src||'',caption:p.caption||'',date:p.date||''};}); }catch(e){} }
 return o;
 }
 function isEmpty(o){ return !(o.to||o.from||o.letter||o.surprise||o.song||(o.photos&&o.photos.some(function(p){return p.src||p.caption;}))); }
 var lastSaved='';
 function saveDraft(){
 var o=snapshot(true); if(isEmpty(o)) return;
 var s=JSON.stringify(o); var cmp=s.replace(/"ts":\d+/,'');
 if(cmp===lastSaved) return;
 try{ localStorage.setItem(DK,s); lastSaved=cmp; }
 catch(e){ try{ var o2=snapshot(false); localStorage.setItem(DK,JSON.stringify(o2)); lastSaved=cmp; }catch(e2){} }
 }
 function clearDraft(){ try{ localStorage.removeItem(DK); }catch(e){} lastSaved=''; }
 var banner=null;
 function restoreDraft(){
 var raw=null; try{ raw=localStorage.getItem(DK); }catch(e){}
 if(!raw) return false;
 var o; try{ o=JSON.parse(raw); }catch(e){ return false; }
 if(!o||isEmpty(o)) return false;
 $('fTo').value=o.to||''; $('fFrom').value=o.from||'';
 if(o.year){ $('fYear').value=o.year; try{ fillDays(); }catch(e){} $('fMonth').value=o.month||''; try{ fillDays(); }catch(e){} $('fDay').value=o.day||''; try{ updatePreview(); }catch(e){} }
 $('fLetter').value=o.letter||''; $('fSurprise').value=o.surprise||''; $('fSong').value=o.song||'';
 $('fHint').value=o.hint||''; if(o.since) $('fSince').value=o.since; $('fOutro').value=o.outro||'';
 if(o.photos&&o.photos.length){ try{ items=o.photos.slice(0,MAXP); buildSlots(); }catch(e){} }
 lastSig=''; render();
 banner=document.createElement('div'); banner.className='up-draft';
 var sp=document.createElement('span'); sp.textContent='رجّعنالك المسودة اللي كتبتها قبل كده'+'.';
 var b=document.createElement('button'); b.type='button'; b.textContent='ابدأ من جديد';
 b.addEventListener('click',function(){
 clearDraft();
 ['fTo','fFrom','fLetter','fSurprise','fSong','fHint','fOutro','fDay','fMonth','fYear'].forEach(function(id){ $(id).value=''; });
 $('fSince').value='من يوم'; try{ items=[]; buildSlots(); updatePreview(); }catch(e){}
 banner.remove(); banner=null; lastSig=''; render(); showStep(1);
 });
 banner.appendChild(sp); banner.appendChild(b);
 setup.insertBefore(banner,lv);
 return true;
 }

 function fillSender(){
 try{
  var el=$('fFrom'); if(!el || el.value.trim()) return;
  var raw=null; try{ raw=localStorage.getItem('giftsite_v1'); }catch(e){}
  if(!raw) return;
  var d=null; try{ d=JSON.parse(raw); }catch(e){}
  if(d&&d.sigName){ el.value=d.sigName; lastSig=''; render(); }
 }catch(e){}
 }
 var wasShown=false, restored=false;
 function editing(){ return cancel && cancel.style.display==='block'; }
 setInterval(function(){
 var shown=setup.classList.contains('show');
 if(shown&&!wasShown){ showStep(1); if(!restored&&!editing()){ restored=true; try{ restoreDraft(); }catch(e){} fillSender(); } }
 if(!shown&&banner){ banner.remove(); banner=null; }
 wasShown=shown;
 if(shown){ render(); if(!editing()) saveDraft(); }
 },700);
 setup.addEventListener('input',function(){ render(); });

 /* ================= شاشة النجاح ================= */
 var modal=$('shareModal');
 if(modal){
 var h2=modal.querySelector('h2'); if(h2) h2.textContent='هديتك جاهزة';
 var closeBtn=$('closeShare'); if(closeBtn) closeBtn.textContent='معاينة هديتك';
 var snote=modal.querySelector('.snote');
 var wa=document.createElement('button'); wa.type='button'; wa.id='upWa'; wa.className='btn'; wa.textContent='ابعتها على واتساب';
 var tr=document.createElement('button'); tr.type='button'; tr.id='upTry'; tr.className='btn ghost'; tr.textContent='افتح اللينك زي ما هيوصل لحبيبك';
 var keep=document.createElement('div'); keep.className='up-keep';
 keep.innerHTML=' احتفظ باللينك: مفيش حساب، فلو اللينك ضاع مش هنقدر نرجعه لك. ابعته لنفسك أو احفظه في الملاحظات قبل ما تقفل الصفحة.';
 if(closeBtn&&closeBtn.parentNode){
 closeBtn.parentNode.insertBefore(wa,closeBtn);
 closeBtn.parentNode.insertBefore(tr,closeBtn.nextSibling);
 if(snote) snote.parentNode.insertBefore(keep,snote);
 }
 function curUrl(){ var u=$('shareUrl'); return (u&&u.value)||''; }
 wa.addEventListener('click',function(){
 var u=curUrl(); if(!u){ var inf=$('shareInfo'); if(inf) inf.textContent='استنى ثانية لحد ما اللينك يجهز.'; return; }
 var msg='عملتلك هدية صغيرة على النت ❤️\nافتحها من هنا:\n'+u;
 try{ if(localStorage.getItem('giftsite_v1_pw')) msg+='\n\n(الباسورد هبعتهولك في رسالة لوحدها)'; }catch(e){}
 window.open('https://wa.me/?text='+encodeURIComponent(msg),'_blank');
 });
 tr.addEventListener('click',function(){ var u=curUrl(); if(u) window.open(u,'_blank'); });
 }
 /* بعد الحفظ افتح شاشة النجاح على طول */
 save.addEventListener('click',function(){
 setTimeout(function(){
 if(setup.classList.contains('show')) return; /* في خطأ، الفورم لسه ظاهر */
 clearDraft();
 var b=$('shareBtn'); if(b&&!(modal&&modal.classList.contains('show'))) b.click();
 },120);
 });

 /* ================= دعوة المستلم ================= */
 var outro=document.querySelector('.outro');
 if(outro){
 var inv=document.createElement('div'); inv.className='up-inv'; inv.id='upInv';
 inv.innerHTML='<h4>عجبتك الهدية؟</h4><p>اعمل واحدة للي بتحبه في دقيقتين: بكلامك إنت، وبصوركم، وباسورد من عندك.</p><a href="?new=1">اعمل هديتك دلوقتي</a><small>مجاني، من غير حساب، ومن الموبايل</small>';
 var tools=$('tools'); outro.insertBefore(inv,tools||null);
 var shownInv=false;
 function showInv(){ if(shownInv) return; if(typeof MODE==='undefined'||MODE!=='shared') return; shownInv=true; inv.classList.add('show'); }
 var bh=$('bigHeart'); if(bh) bh.addEventListener('click',function(){ setTimeout(showInv,2500); });
 if('IntersectionObserver' in window){
 var t=null;
 new IntersectionObserver(function(es){
 es.forEach(function(e){ if(e.isIntersecting&&!t&&!shownInv){ t=setTimeout(showInv,8000); } else if(!e.isIntersecting&&t){ clearTimeout(t); t=null; } });
 },{threshold:.6}).observe($('bigHeart')||outro);
 }
 }
})();
