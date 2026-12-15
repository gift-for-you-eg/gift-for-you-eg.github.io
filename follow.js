/* ============================================================
   follow.js — ردّ المستلم + متابعة صاحب الهدية
   كل حاجة بتتحفظ بمستندات «إنشاء» بس في نفس المخزن المجاني،
   من غير أي تعديل على قواعد Firestore:
   • كل فتحة = مستند جديد بمعرّف مشتق من معرّف الهدية.
   • الردّ = مستند واحد بمعرّف مشتق، ومحتواه مشفّر بنفس مفتاح الهدية.
   مفيش قواعد بتسمح بقراءة أو تعديل هدايا حد تاني: القراءة بالمعرّف المشتق
   اللي مش ممكن حد يوصله غير من اللينك نفسه.
   ============================================================ */
(function(){
  var FS='https://firestore.googleapis.com/v1/projects/hekayet-hobna/databases/(default)/documents/g';
  var A='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  var MAX_OPEN=25, MAX_REPLY=200;
  var busy=false, doneOpens=false, decorated=false;

  function b64u8(t){ t=String(t||'').replace(/-/g,'+').replace(/_/g,'/'); while(t.length%4) t+='=';
    var bin=atob(t), a=new Uint8Array(bin.length); for(var i=0;i<bin.length;i++) a[i]=bin.charCodeAt(i); return a; }
  function u8b64(b){ var s='',a=new Uint8Array(b); for(var i=0;i<a.length;i++) s+=String.fromCharCode(a[i]);
    return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
  function unpack6(bytes,n,off){ var s='',acc=0,bits=0;
    for(var i=off;i<bytes.length;i++){ acc=((acc<<8)|bytes[i])&0xFFFFFF; bits+=8;
      while(bits>=6&&s.length<n){ bits-=6; var v=(acc>>bits)&63; s+=A[v<55?v:0]; }
      if(s.length>=n) break; }
    return s; }

  /* ---------- اللينك: المفتاح + معرّف الهدية ---------- */
  function tokenOf(href){
    try{
      var k=/[?&]s=(k1_[A-Za-z0-9_-]+)/.exec(String(href||''));
      if(k){
        var b=b64u8(k[1].replace(/^k1_/,''));
        if(b.length<20||b[0]!==1) return null;
        var key=b.slice(2,18), n=b[18];
        if(!n) return null;
        return {key:u8b64(key), gid:unpack6(b,24,19)};
      }
      var h=/[?&]s=(h1_[A-Za-z0-9_-]+)/.exec(String(href||''));
      if(h){
        var t=h[1].replace(/^h1_/,'').replace(/-/g,'+').replace(/_/g,'/');
        while(t.length%4) t+='=';
        var o=JSON.parse(decodeURIComponent(escape(atob(t))));
        var p=(o&&o.p&&o.p[0]&&o.p[0][1])||'';
        if(!o||!o.k||!p) return null;
        return {key:String(o.k), gid:String(p)};
      }
    }catch(e){}
    return null;
  }

  /* معرّف مشتق: ٢٤ حرف من نفس الأبجدية، تدوير ثابت من معرّف الهدية.
     kind: 'o' فتحة، 'r' ردّ. k: رقم الفتحة. */
  function derive(gid,kind,k){
    gid=String(gid||''); var out='', base=(kind==='r')?11:0, step=(kind==='r')?5:7;
    for(var i=0;i<24;i++){
      var idx=A.indexOf(gid.charAt(i)); if(idx<0) idx=0;
      var off=base+((k||1)*step)+i*3;
      out+=A[((idx+off)%A.length+A.length)%A.length];
    }
    return out;
  }

  function fsGet(id){
    return fetch(FS+'/'+encodeURIComponent(id),{cache:'no-store'}).then(function(r){
      if(r.status===404) return null;
      if(!r.ok) throw new Error('h'+r.status);
      return r.json();
    });
  }
  function fsCreate(id,text){
    return fetch(FS+'?documentId='+encodeURIComponent(id),{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({fields:{t:{stringValue:text}}})}).then(function(r){
      if(r.ok) return true;
      if(r.status===409) return 'exists';
      throw new Error('fs'+r.status);
    });
  }

  async function openPayload(keyStr,text){
    if(!(window.crypto&&crypto.subtle)) throw new Error('nocrypto');
    var key=await crypto.subtle.importKey('raw',b64u8(keyStr),{name:'AES-GCM'},false,['decrypt']);
    var zipped=/^e2:/.test(String(text).trim());
    var all=b64u8(String(text).trim().replace(/^e[12]:/,'').replace(/\s+/g,''));
    var pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:all.slice(0,12)},key,all.slice(12));
    var bytes=new Uint8Array(pt);
    if(zipped){ var w=new DecompressionStream('deflate-raw'); var wr=w.writable.getWriter(); wr.write(bytes); wr.close();
      bytes=new Uint8Array(await new Response(w.readable).arrayBuffer()); }
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  async function sealPayload(keyStr,obj){
    if(!(window.crypto&&crypto.subtle)) throw new Error('nocrypto');
    var key=await crypto.subtle.importKey('raw',b64u8(keyStr),{name:'AES-GCM'},false,['encrypt']);
    var iv=crypto.getRandomValues(new Uint8Array(12));
    var data=new TextEncoder().encode(JSON.stringify(obj));
    if(window.CompressionStream){ var w=new CompressionStream('deflate-raw'); var wr=w.writable.getWriter(); wr.write(data); wr.close();
      data=new Uint8Array(await new Response(w.readable).arrayBuffer()); }
    var ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},key,data));
    var all=new Uint8Array(iv.length+ct.length); all.set(iv,0); all.set(ct,iv.length);
    return (window.CompressionStream?'e2:':'e1:')+u8b64(all);
  }


  /* ---------- ستايل ---------- */
  try{
    var st=document.createElement('style');
    st.textContent=
      '.folsec{margin:22px 16px 26px;padding:0}'+
      '.folsec .fol-t{text-align:center;font:800 17px/1.5 system-ui,Segoe UI,Tahoma,sans-serif;color:#fff3f0;margin:0 0 4px}'+
      '.folsec .fol-s{text-align:center;font-size:12px;color:rgba(255,243,240,.62);margin:0 0 12px}'+
      '.folcard{border:1px solid rgba(232,160,168,.34);border-radius:18px;padding:14px;background:rgba(0,0,0,.26)}'+
      '.folcard textarea{width:100%;box-sizing:border-box;border-radius:13px;border:1px solid rgba(255,255,255,.18);'+
      'background:rgba(255,255,255,.06);color:#fff3f0;font:400 14px/1.8 system-ui,Segoe UI,Tahoma,sans-serif;padding:11px 12px;resize:vertical;direction:rtl}'+
      '.folcard textarea::placeholder{color:rgba(255,243,240,.42)}'+
      '.folrow{display:flex;gap:10px;align-items:center;justify-content:space-between;margin-top:10px;flex-wrap:wrap}'+
      '.folrow button{font:800 14px/1.2 system-ui,Segoe UI,Tahoma,sans-serif;border:0;border-radius:12px;padding:12px 18px;'+
      'background:linear-gradient(180deg,#f0a0aa,#d4707f);color:#2a1020;cursor:pointer}'+
      '.folrow button:disabled{opacity:.6}'+
      '.folrow .fol-note{font-size:11.5px;color:rgba(255,243,240,.6);line-height:1.8;flex:1;min-width:140px;text-align:center}'+
      '.gfol{margin-top:9px;padding:9px 11px;border-radius:12px;background:rgba(255,255,255,.055);'+
      'border:1px solid rgba(232,160,168,.26);font-size:12.5px;line-height:1.9;color:#f6c9cc;text-align:center}'+
      '.gfol-rep{margin-top:8px;padding:11px 12px;border-radius:12px;background:rgba(126,217,167,.1);'+
      'border:1px solid rgba(126,217,167,.35);font-size:13px;line-height:1.95;color:#eafff3;text-align:right}'+
      '.gfol-rep b{color:#fff}'+
      '.gfol-rep em{display:block;font-style:normal;font-size:11px;opacity:.7;margin-top:5px}';
    document.head.appendChild(st);
  }catch(e){}

  function fmt(iso){
    try{ var d=new Date(iso); if(isNaN(d.getTime())) return '';
      return d.toLocaleString('ar-EG',{day:'numeric',month:'long',hour:'numeric',minute:'2-digit'});
    }catch(e){ return ''; }
  }
  function nfmt(n){ try{ return Number(n).toLocaleString('ar-EG',{useGrouping:false}); }catch(e){ return String(n); } }
  function times(n){
    if(n===1) return 'مرة واحدة';
    if(n===2) return 'مرتين';
    if(n>=3&&n<=10) return nfmt(n)+' مرات';
    return nfmt(n)+' مرة';
  }

  /* ---------- ناحية اللي بيستلم: عدّ الفتحات + الردّ ---------- */
  async function markOpen(tok){
    if(doneOpens||!tok) return; doneOpens=true;
    try{
      var k=1;
      for(;k<=MAX_OPEN;k++){
        var d=await fsGet(derive(tok.gid,'o',k));
        if(!d) break;
      }
      if(k<=MAX_OPEN) await fsCreate(derive(tok.gid,'o',k),'o1');
    }catch(e){}
  }

  function replyCard(tok){
    if(document.getElementById('folReply')) return;
    var sec=document.createElement('section');
    sec.className='folsec'; sec.id='folReply';
    sec.innerHTML='<h2 class="fol-t">عجبتك الهدية؟</h2>'+
      '<p class="fol-s">اكتب ردّ قصير لصاحبها، هيوصله في «هداياي» عنده.</p>'+
      '<div class="folcard">'+
      '<textarea id="folTa" maxlength="'+MAX_REPLY+'" rows="3" placeholder="مثلا: مش عارفة أقولك إيه… ربنا يخليك ليا"></textarea>'+
      '<div class="folrow"><button type="button" id="folSend">ابعت الردّ</button>'+
      '<span class="fol-note" id="folNote">الردّ بيتشفر على جهازك زي الهدية.</span></div></div>';
    var anchor=document.querySelector('.outro')||document.querySelector('.gallery');
    if(anchor&&anchor.parentNode) anchor.parentNode.insertBefore(sec,anchor);
    else document.body.appendChild(sec);
    var btn=document.getElementById('folSend'), note=document.getElementById('folNote'), ta=document.getElementById('folTa');
    if(btn) btn.addEventListener('click',async function(){
      if(busy) return; busy=true; btn.disabled=true;
      var txt=String((ta&&ta.value)||'').trim();
      if(!txt){ note.textContent='اكتب حاجة الأول.'; btn.disabled=false; busy=false; return; }
      note.textContent='بنبعت…';
      try{
        var sealed=await sealPayload(tok.key,{r:txt.slice(0,MAX_REPLY),at:new Date().toISOString()});
        var res=await fsCreate(derive(tok.gid,'r',1),sealed);
        if(res==='exists'){ note.textContent='الردّ اتبعت قبل كده، ووصل.'; if(ta){ta.value='';ta.disabled=true;} btn.style.display='none'; }
        else { note.textContent='وصل ✓ شكرًا.'; if(ta){ta.value='';ta.disabled=true;} btn.style.display='none'; }
      }catch(e){ note.textContent='مش عارفين نبعته دلوقتي. جرّب تاني.'; btn.disabled=false; }
      busy=false;
    });
  }

  function recipient(tok){
    if(!tok||!tok.gid) return;
    replyCard(tok);
    var tries=0;
    var iv=setInterval(function(){
      tries++;
      var opened=document.getElementById('site')&&document.getElementById('site').classList.contains('show');
      if(opened||tries>25){ clearInterval(iv); if(opened) markOpen(tok); }
    },800);
    var prev=window.unlock;
    if(typeof prev==='function'){
      window.unlock=function(){ try{ prev.apply(this,arguments); }catch(e){} markOpen(tok); };
    }
  }

  /* ---------- ناحية صاحب الهدية: «هداياي» ---------- */
  async function decorateCard(card){
    var linkEl=card.querySelector('.glnk');
    if(!linkEl) return;
    var tok=tokenOf(linkEl.textContent||'');
    if(!tok||!tok.gid) return;
    if(card.getAttribute('data-fol')) return;
    card.setAttribute('data-fol','1');
    var line=document.createElement('div'); line.className='gfol';
    line.textContent='بنتأكد من الفتحات…';
    card.appendChild(line);
    var count=0, first='', last='';
    try{
      for(var k=1;k<=MAX_OPEN;k++){
        var d=await fsGet(derive(tok.gid,'o',k));
        if(!d) break;
        count++;
        if(!first) first=d.createTime||'';
        last=d.createTime||'';
      }
    }catch(e){ line.textContent='مش عارفين نجيب الفتحات دلوقتي.'; return; }
    var txt='';
    if(count) txt='اتفتحت '+times(count)+(last?(' • آخر مرة '+fmt(last)):'');
    else txt='لسه ما اتفتحتش من الرابط.';
    line.innerHTML='<span class="gfol-o">'+txt+'</span>';
    try{
      var rep=await fsGet(derive(tok.gid,'r',1));
      var t=rep&&rep.fields&&rep.fields.t&&rep.fields.t.stringValue;
      if(t){
        var o=await openPayload(tok.key,t);
        if(o&&o.r){
          var box=document.createElement('div'); box.className='gfol-rep';
          box.innerHTML='<b>الردّ:</b> '+String(o.r).replace(/[&<>"']/g,function(c){
            return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; })+
            (o.at?'<em>'+fmt(o.at)+'</em>':'');
          card.appendChild(box);
        }
      }
    }catch(e){}
  }
  function decorateMyGifts(){
    var box=document.getElementById('myGiftsList'); if(!box) return;
    var cards=box.querySelectorAll('.gcard');
    for(var i=0;i<cards.length;i++) decorateCard(cards[i]);
  }
  function watchMyGifts(){
    var box=document.getElementById('myGiftsList'); if(!box) return;
    var mo=new MutationObserver(function(){ decorateMyGifts(); });
    mo.observe(box,{childList:true});
    decorateMyGifts();
  }

  window.FolToken=tokenOf; window.FolDerive=derive;

  function boot(){
    watchMyGifts();
    var tok=tokenOf(location.href);
    if(tok) recipient(tok);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot);
  else boot();
})();
