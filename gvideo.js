/* ============================================================
   gvideo.js — فيديو قصير جوه الهدية
   ١) وقت الإنشاء: تسجيل ٥–٦ ثواني من كاميرا الموبايل (MediaRecorder).
   ٢) وقت الفتح: الفيديو بيتحمّل بس لما المستلم يدوس «شغّل الفيديو»،
      وبيفك تشفيره على جهازه بنفس مفتاح الهدية اللي جوه اللينك.
   مفيش أي خدمة بفلوس: الفيديو بيتحفظ مستند تاني في نفس المخزن المجاني.
   ============================================================ */
(function(){
  var FS='https://firestore.googleapis.com/v1/projects/hekayet-hobna/databases/(default)/documents/g';
  var ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  var MAX_MS=6000, VB=140000, AB=24000, MAX_BYTES=135000;
  var blob=null, rec=null, timer=null, left=0, busy=false, stream=null;

  function b64u8(t){ t=String(t||'').replace(/-/g,'+').replace(/_/g,'/'); while(t.length%4) t+='=';
    var bin=atob(t), a=new Uint8Array(bin.length); for(var i=0;i<bin.length;i++) a[i]=bin.charCodeAt(i); return a; }
  function u8b64(b){ var s='',a=new Uint8Array(b); for(var i=0;i<a.length;i++) s+=String.fromCharCode(a[i]);
    return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
  function unpack6(bytes,n,off){ var s='',acc=0,bits=0;
    for(var i=off;i<bytes.length;i++){ acc=((acc<<8)|bytes[i])&0xFFFFFF; bits+=8;
      while(bits>=6&&s.length<n){ bits-=6; var v=(acc>>bits)&63; s+=ALPHA[v<56?v:0]; }
      if(s.length>=n) break; }
    return s; }

  /* ---------- اللينك: مفتاح الهدية + معرّف الفيديو (لو موجود) ---------- */
  function tokenInfo(){
    try{
      var m=/[?&]s=(k1_[A-Za-z0-9_-]+)/.exec(String(location.href||''));
      if(!m) return null;
      var b=b64u8(m[1].replace(/^k1_/,''));
      if(b.length<20||b[0]!==1) return null;
      var flags=b[1], key=b.slice(2,18), n=b[18];
      if(!n) return null;
      var off=19+n*19;
      if(flags&1) off+=18;
      var vid='';
      if(flags&2) vid=unpack6(b,24,off);
      return {key:u8b64(key), vid:vid};
    }catch(e){ return null; }
  }

  /* ---------- ناحية اللي بيعمل الهدية: التسجيل ---------- */
  var CSS='.gvid{border:1px solid rgba(232,160,168,.3);border-radius:16px;padding:14px;background:rgba(255,255,255,.05)}'+
    '.gvid .gv-row{display:flex;gap:9px;align-items:center;flex-wrap:wrap}'+
    '.gvid button{font:700 14px/1.2 system-ui,Segoe UI,Tahoma,sans-serif;border-radius:12px;border:1px solid rgba(232,160,168,.5);'+
    'background:rgba(232,160,168,.16);color:#fff3f0;padding:11px 15px;cursor:pointer}'+
    '.gvid button:disabled{opacity:.55;cursor:default}'+
    '.gvid button.rec{background:#c2415a;border-color:#e06b80}'+
    '.gvid .gv-st{font-size:12.5px;color:rgba(255,243,240,.78);line-height:1.8}'+
    '.gvid video{width:100%;max-width:260px;border-radius:12px;margin-top:10px;display:none;background:#000}'+
    '.gvid .gv-del{background:transparent;border-color:rgba(255,255,255,.22);padding:9px 12px;font-size:12.5px}'+
    '.gvid .gv-warn{color:#ffc9a8;font-size:12.5px;margin-top:8px;display:none;line-height:1.8}'+
    '.gvidsec{margin:6px 0 22px;padding:0 16px}'+
    '.gvidsec .gv-t{text-align:center;font:800 17px/1.5 system-ui,Segoe UI,Tahoma,sans-serif;color:#fff3f0;margin:0 0 4px}'+
    '.gvidsec .gv-s{text-align:center;font-size:12px;color:rgba(255,243,240,.62);margin:0 0 12px}'+
    '.gvidcard{border:1px solid rgba(232,160,168,.34);border-radius:18px;padding:18px;background:rgba(0,0,0,.28);text-align:center}'+
    '.gvidcard .gv-play{font:800 15px/1.2 system-ui,Segoe UI,Tahoma,sans-serif;border:0;border-radius:14px;padding:14px 22px;'+
    'background:linear-gradient(180deg,#f0a0aa,#d4707f);color:#2a1020;cursor:pointer;display:inline-flex;gap:9px;align-items:center}'+
    '.gvidcard .gv-play:disabled{opacity:.7;cursor:default}'+
    '.gvidcard .gv-note{display:block;margin-top:9px;font-size:11.5px;color:rgba(255,243,240,.6);line-height:1.8}'+
    '.gvidcard video{width:100%;border-radius:14px;background:#000;display:block}';
  try{ var st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st); }catch(e){}

  function field(){
    var f=document.createElement('div');
    f.className='fld'; f.id='gvidFld';
    f.innerHTML='<label>فيديو قصير <span class="opt">(اختياري، ٥–٦ ثواني)</span></label>'+
      '<div class="gvid"><div class="gv-row">'+
      '<button type="button" id="gvRec">● سجّل فيديو</button>'+
      '<span class="gv-st" id="gvSt">من كاميرا الموبايل، بيتحفظ جوه الهدية</span>'+
      '<button type="button" class="gv-del" id="gvDel" style="display:none">امسح الفيديو</button>'+
      '</div><video id="gvPrev" playsinline muted loop></video>'+
      '<div class="gv-warn" id="gvWarn"></div></div>'+
      '<p class="note">الفيديو بيتشفر على جهازك زي باقي الهدية، وبيتحمّل بس لما اللي بيستلم يدوس «شغّل الفيديو».</p>';
    return f;
  }

  function warn(msg){ var w=document.getElementById('gvWarn'); if(w){ w.textContent=msg||''; w.style.display=msg?'block':'none'; } }
  function state(msg){ var s=document.getElementById('gvSt'); if(s) s.textContent=msg||''; }

  function pickMime(){
    var list=['video/webm;codecs=vp8,opus','video/webm;codecs=vp9,opus','video/webm','video/mp4'];
    for(var i=0;i<list.length;i++){ try{ if(window.MediaRecorder&&MediaRecorder.isTypeSupported(list[i])) return list[i]; }catch(e){} }
    return '';
  }

  function stopTracks(){ try{ if(stream) stream.getTracks().forEach(function(t){ t.stop(); }); }catch(e){} stream=null; }

  async function startRec(){
    if(busy||rec) return;
    var btn=document.getElementById('gvRec');
    warn('');
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder){
      warn('المتصفح ده مش بيدعم تسجيل الفيديو. جرّب من كروم على الموبايل، أو كمّل من غير فيديو.');
      return;
    }
    busy=true; if(btn) btn.disabled=true;
    state('بنجهز الكاميرا…');
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true,video:{facingMode:'user',width:{ideal:480},height:{ideal:360}}});
    }catch(e){
      busy=false; if(btn) btn.disabled=false;
      var n=String((e&&e.name)||'');
      warn(n==='NotAllowedError'||n==='SecurityError'
        ? 'الموقع مش مسموح له بالكاميرا. افتح إعدادات المتصفح واسمح بالكاميرا والميكروفون للموقع ده، وبعدين جرّب تاني.'
        : 'مش عارفين نفتح الكاميرا. اتأكد إنها مش مستخدمة في تطبيق تاني وجرّب تاني.');
      state('من كاميرا الموبايل، بيتحفظ جوه الهدية');
      return;
    }
    var mime=pickMime();
    var chunks=[];
    try{
      rec=new MediaRecorder(stream, mime? {mimeType:mime,videoBitsPerSecond:VB,audioBitsPerSecond:AB} : {videoBitsPerSecond:VB,audioBitsPerSecond:AB});
    }catch(e){
      try{ rec=new MediaRecorder(stream); }catch(e2){
        stopTracks(); rec=null; busy=false; if(btn) btn.disabled=false;
        warn('مش عارفين نبدأ التسجيل على المتصفح ده. كمّل من غير فيديو.');
        return;
      }
    }
    rec.ondataavailable=function(e){ if(e.data&&e.data.size) chunks.push(e.data); };
    rec.onstop=function(){
      clearInterval(timer); timer=null; stopTracks();
      var type=(rec&&rec.mimeType)||mime||'video/webm';
      blob=new Blob(chunks,{type:type});
      var v=document.getElementById('gvPrev');
      if(v){ try{ v.src=URL.createObjectURL(blob); v.style.display='block'; v.load(); v.play().catch(function(){}); }catch(e){} }
      var d=document.getElementById('gvDel'); if(d) d.style.display='inline-block';
      if(blob.size>MAX_BYTES){
        warn('الفيديو طلع كبير ('+(Math.round(blob.size/1024))+' كيلو). سجّله تاني وأقصر شوية.');
        blob=null; if(v){ v.style.display='none'; v.removeAttribute('src'); }
        if(d) d.style.display='none';
      }else{
        state('تم ✓ ('+(Math.round(blob.size/1024))+' كيلو)');
      }
      rec=null; busy=false; if(btn){ btn.disabled=false; btn.textContent='● سجّل تاني'; }
    };
    rec.start(250);
    left=MAX_MS/1000;
    state('بنسجّل… '+left+' ث');
    if(btn) btn.textContent='■ وقّف';
    timer=setInterval(function(){
      left=Math.max(0,left-1);
      if(left<=0){ stopRec(); return; }
      state('بنسجّل… '+left+' ث');
    },1000);
    busy=false; if(btn) btn.disabled=false;
  }

  function stopRec(){ try{ if(rec&&rec.state!=='inactive') rec.stop(); }catch(e){} }

  function bindSetup(){
    var anchor=document.getElementById('pslots');
    var host=anchor&&anchor.closest? anchor.closest('.fld') : null;
    if(!host||document.getElementById('gvidFld')) return;
    var f=field();
    host.parentNode.insertBefore(f, host.nextSibling);
    var btn=document.getElementById('gvRec');
    if(btn) btn.addEventListener('click',function(){
      if(rec){ stopRec(); return; }
      startRec();
    });
    var del=document.getElementById('gvDel');
    if(del) del.addEventListener('click',function(){
      blob=null; warn('');
      var v=document.getElementById('gvPrev');
      if(v){ v.pause&&v.pause(); v.style.display='none'; v.removeAttribute('src'); }
      del.style.display='none';
      var b=document.getElementById('gvRec'); if(b) b.textContent='● سجّل فيديو';
      state('من كاميرا الموبايل، بيتحفظ جوه الهدية');
    });
  }

  /* ---------- ناحية اللي بيستلم: تشغيل عند الطلب ---------- */
  function playSection(info){
    var sec=document.createElement('section');
    sec.className='gvidsec'; sec.id='gvidSec';
    sec.innerHTML='<h2 class="gv-t">فيديو منّي ليك</h2><p class="gv-s">دوس تشغيل وشوفه</p>'+
      '<div class="gvidcard" id="gvCard"><button type="button" class="gv-play" id="gvPlay">'+
      '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>'+
      'شغّل الفيديو</button><span class="gv-note" id="gvNote">الفيديو بيتحمّل بس لما تدوس تشغيل</span></div>';
    var anchor=document.querySelector('.letter-wrap');
    if(anchor&&anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    else document.body.appendChild(sec);
    var btn=document.getElementById('gvPlay');
    if(btn) btn.addEventListener('click',function(){ play(info); });
  }

  async function play(info){
    if(busy) return; busy=true;
    var btn=document.getElementById('gvPlay'), note=document.getElementById('gvNote'), card=document.getElementById('gvCard');
    if(btn){ btn.disabled=true; btn.textContent='بنحمّل الفيديو…'; }
    if(note) note.textContent='بيتحمّل وبيتفك على جهازك';
    try{
      if(!(window.crypto&&crypto.subtle)) throw new Error('nocrypto');
      var r=await fetch(FS+'/'+encodeURIComponent(info.vid),{cache:'no-store'});
      if(r.status===404) throw new Error('gone');
      if(!r.ok) throw new Error('h'+r.status);
      var j=await r.json();
      var t=(j&&j.fields&&j.fields.t&&j.fields.t.stringValue)||'';
      if(!t) throw new Error('gone');
      var all=b64u8(String(t).replace(/^v1:/,''));
      var key=await crypto.subtle.importKey('raw',b64u8(info.key),{name:'AES-GCM'},false,['decrypt']);
      var pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:all.slice(0,12)},key,all.slice(12));
      var u8=new Uint8Array(pt);
      var type=u8[0]===2?'video/mp4':'video/webm';
      var body=u8.slice(1);
      var b=new Blob([body],{type:type});
      var url=URL.createObjectURL(b);
      var v=document.createElement('video');
      v.controls=true; v.autoplay=true; v.playsInline=true; v.setAttribute('playsinline',''); v.preload='auto';
      v.src=url;
      if(card){ card.innerHTML=''; card.appendChild(v); }
      var p=v.play(); if(p&&p.catch) p.catch(function(){});
    }catch(e){
      var msg=String((e&&e.message)||'');
      if(btn){ btn.disabled=false; btn.textContent='جرّب تشغيل تاني'; }
      if(note) note.textContent=(msg==='gone')? 'الفيديو مش موجود دلوقتي.' : 'مش عارفين نحمّل الفيديو. اتأكد من النت وجرّب تاني.';
    }
    busy=false;
  }

  function bindOpen(){
    var info=tokenInfo();
    if(!info||!info.vid||document.getElementById('gvidSec')) return;
    playSection(info);
  }

  function boot(){
    bindSetup();
    bindOpen();
    /* الهدية بتتبني بعد فتح القفل، فبنحاول كام مرة من غير ما نحمّل أي حاجة */
    var tries=0;
    var iv=setInterval(function(){
      tries++;
      if(document.getElementById('gvidSec')||tries>20){ clearInterval(iv); return; }
      bindOpen();
    },700);
  }

  window.GVideo={
    has:function(){ return !!blob; },
    clear:function(){ blob=null; },
    bytesForSeal:async function(){
      if(!blob) return null;
      var raw=new Uint8Array(await blob.arrayBuffer());
      var type=/mp4/i.test(blob.type)?2:1;
      var out=new Uint8Array(raw.length+1); out[0]=type; out.set(raw,1);
      return out;
    }
  };

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot);
  else boot();
})();
