/* ============================================================
   invite.js — دعوة هادية في آخر الهدية: «اعمل واحدة للي بتحبه»
   • بتظهر بعد كارت الردّ، بنفس لغة الموقع، من غير أي إحساس إعلاني.
   • القياس بنفس طريقة الفتحات: مستندات «إنشاء» بس، بمعرّفات مشتقة
     من الهدية (v = الدعوة ظهرت، i = الدعوة اتداست). مفيش قواعد اتلمست.
   • اختبار نصّين: الاختيار بمعرّف الهدية نفسه، فكل هدية بتشوف نص واحد
     باستمرار، والتوزيع بيتقسم بالتساوي على الهدايا.
   ============================================================ */
(function(){
  var FS='https://firestore.googleapis.com/v1/projects/hekayet-hobna/databases/(default)/documents/g';
  var MAXCLICK=3;
  var TXT={
    A:{line:'اعمل واحدة للي بتحبه.'},
    B:{line:'في حد تاني يستاهل واحدة زيها؟'}
  };
  var BTN='اعمل هدية';

  function tokenOf(href){
    try{ if(window.FolToken) return window.FolToken(href); }catch(e){}
    return null;
  }
  /* معرّف مشتق خاص بالدعوة. مش بنستخدم FolDerive بتاع follow.js لأن عنده
     نفس المساحة للفتحات ('o')، فأي نوع تاني كان هيتصادم معاها. هنا الصيغة
     مختلفة (قلب الحروف + خطوات مختلفة) فمستحيل تقريبًا تتقاطع مع 'o' أو 'r'. */
  var AB='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  function derive(gid,kind,k){
    gid=String(gid||''); if(!gid) return '';
    var b=(kind==='v')?3:19, step=(kind==='v')?23:29, out='';
    for(var i=0;i<24;i++){
      var idx=AB.indexOf(gid.charAt(23-i)); if(idx<0) idx=0;
      out+=AB[((idx+b+k*step+i*5)%AB.length+AB.length)%AB.length];
    }
    return out;
  }

  /* ---------- ستايل: أهدى من كارت الردّ، مفيش زرار لامع ---------- */
  try{
    var st=document.createElement('style');
    st.textContent=
      '.invsec{margin:0 16px 30px;padding:0}'+
      '.invsec .inv-line{height:1px;background:linear-gradient(90deg,transparent,rgba(232,160,168,.28),transparent);margin:0 0 16px}'+
      '.invbox{text-align:center}'+
      '.invbox .inv-t{font:400 13px/1.9 system-ui,Segoe UI,Tahoma,sans-serif;color:rgba(255,243,240,.74);margin:0 0 11px}'+
      '.invbox .inv-btn{font:700 13.5px/1.2 system-ui,Segoe UI,Tahoma,sans-serif;border:1px solid rgba(232,160,168,.45);'+
      'border-radius:999px;background:transparent;color:#f6c9cc;padding:11px 22px;cursor:pointer}'+
      '.invbox .inv-btn:active{background:rgba(232,160,168,.12)}'+
      '.invbox .inv-btn:disabled{opacity:.6}'+
      '.ginv{margin-top:7px;font-size:12px;line-height:1.8;color:rgba(246,201,204,.8);text-align:center}'+
      '.ginv b{color:#ffe3cf;font-weight:700}'+
      '.ginv-sum{margin:0 0 10px;padding:9px 12px;border-radius:12px;background:rgba(232,160,168,.09);'+
      'border:1px solid rgba(232,160,168,.28);font-size:12px;line-height:1.85;color:#f6c9cc;text-align:center}';
    document.head.appendChild(st);
  }catch(e){}

  function variant(gid){
    var h=0; for(var i=0;i<gid.length;i++){ h=(h*31+gid.charCodeAt(i))>>>0; }
    return (h&1)?'B':'A';
  }
  function isOwner(){
    try{
      var oid=String(window.__hbOid||''), mine='';
      try{ mine=localStorage.getItem('giftsite_v1_oid')||''; }catch(e){}
      return !!(oid&&mine&&oid===mine);
    }catch(e){ return false; }
  }
  function fsCreate(id,text){
    return fetch(FS+'?documentId='+encodeURIComponent(id),{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,
      body:JSON.stringify({fields:{t:{stringValue:text}}})}).then(function(r){
      if(r.ok) return true; if(r.status===409) return 'exists'; throw new Error('fs'+r.status); });
  }
  function fsGet(id){
    return fetch(FS+'/'+encodeURIComponent(id),{cache:'no-store'}).then(function(r){
      if(r.status===404) return null; if(!r.ok) throw new Error('h'+r.status); return r.json(); });
  }
  async function nextSlot(gid,kind,max){
    for(var k=1;k<=max;k++){ var d=await fsGet(derive(gid,kind,k)); if(!d) return k; }
    return 0;
  }

  /* ---------- ناحية اللي بيستلم ---------- */
  var state={gid:'',v:'A',shown:false};

  function place(sec){
    var rep=document.getElementById('folReply');
    if(rep&&rep.parentNode){ rep.parentNode.insertBefore(sec,rep.nextSibling); return true; }
    var anchor=document.querySelector('.outro')||document.querySelector('.gallery');
    if(anchor&&anchor.parentNode){ anchor.parentNode.insertBefore(sec,anchor); return true; }
    document.body.appendChild(sec); return true;
  }

  function render(tok){
    if(document.getElementById('invSec')) return;
    var v=variant(tok.gid);
    state.gid=tok.gid; state.v=v;
    var sec=document.createElement('section');
    sec.className='invsec'; sec.id='invSec';
    sec.innerHTML='<div class="inv-line"></div><div class="invbox">'+
      '<p class="inv-t">'+TXT[v].line+'</p>'+
      '<button type="button" class="inv-btn" id="invGo">'+BTN+'</button></div>';
    place(sec);
    var btn=document.getElementById('invGo');
    if(btn) btn.addEventListener('click',async function(){
      if(btn.disabled) return; btn.disabled=true;
      if(!isOwner()){ try{ var k=await nextSlot(tok.gid,'i',MAXCLICK); if(k) await fsCreate(derive(tok.gid,'i',k),'i'+state.v); }catch(e){} }
      location.href=location.pathname+'?new=1';
    });
    if(!isOwner()) recordShown(tok.gid,v);
  }

  async function recordShown(gid,v){
    try{
      if(state.shown) return; state.shown=true;
      await fsCreate(derive(gid,'v',1),'v'+v);
    }catch(e){}
  }

  /* ---------- ناحية صاحب الهدية: سطر صغير جوه «هداياي» ---------- */
  var cache={};
  async function cardInfo(gid){
    if(cache[gid]) return cache[gid];
    var o={imp:false,v:'',clicks:0};
    try{
      var d=await fsGet(derive(gid,'v',1));
      if(d){ o.imp=true; var t=(d.fields&&d.fields.t&&d.fields.t.stringValue)||''; o.v=/vB$/.test(t)?'B':(/vA$/.test(t)?'A':''); }
      for(var k=1;k<=MAXCLICK;k++){ var c=await fsGet(derive(gid,'i',k)); if(!c) break; o.clicks++; if(!o.v){ var t2=(c.fields&&c.fields.t&&c.fields.t.stringValue)||''; o.v=/iB$/.test(t2)?'B':(/iA$/.test(t2)?'A':''); } }
    }catch(e){ return null; }
    cache[gid]=o; return o;
  }

  function decorate(){
    var box=document.getElementById('myGiftsList'); if(!box) return;
    var cards=box.querySelectorAll('.gcard'); if(!cards.length) return;
    var totals={shown:0,clicked:0}, ready=0;
    Array.prototype.forEach.call(cards,function(card){
      var linkEl=card.querySelector('.glnk'); if(!linkEl) return;
      var tok=tokenOf(linkEl.textContent||''); if(!tok||!tok.gid) return;
      cardInfo(tok.gid).then(function(o){
        ready++;
        if(o&&o.imp) totals.shown++;
        if(o&&o.clicks) totals.clicked++;
        if(o&&(o.imp||o.clicks)){
          var line=card.querySelector('.ginv');
          if(!line){ line=document.createElement('div'); line.className='ginv'; card.appendChild(line); }
          var vt=o.v?(' (نص '+(o.v==='A'?'أ':'ب')+')'):'';
          line.innerHTML=o.clicks?('<b>داس «اعمل هدية» ✓</b>'+vt):'شاهد الدعوة، لسه ماداسش';
        }
        if(ready===cards.length) summary(box,totals);
      });
    });
  }
  function summary(box,totals){
    var el=document.getElementById('invSum');
    if(!el){ el=document.createElement('div'); el.id='invSum'; el.className='ginv-sum'; box.insertBefore(el,box.firstChild); }
    if(!totals.shown&&!totals.clicked){ el.style.display='none'; return; }
    el.style.display='block';
    el.textContent='دعوة الانتشار: ظهرت في '+totals.shown+' هدية، واتداست '+totals.clicked+' مرة.';
  }
  function watch(){
    var box=document.getElementById('myGiftsList'); if(!box) return;
    var t=null;
    try{
      var mo=new MutationObserver(function(){ clearTimeout(t); t=setTimeout(decorate,350); });
      mo.observe(box,{childList:true});
    }catch(e){}
    decorate();
  }

  function boot(){
    watch();
    var tok=tokenOf(location.href);
    if(tok&&tok.gid) render(tok);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot);
  else boot();
})();
