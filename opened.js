/* ============================================================
   «هديتك اتفتحت» — إشعار لصاحب الهدية إن اللي بيحبه فتحها
   بيسجّل علامة واحدة بس (إن الهدية اتفتحت + وقت أول فتحة).
   مفيش أي قراءة للاسم ولا الرسالة ولا الصور — دول مشفّرين ومفتاحهم مع اللينك.
   ============================================================ */
(function(){
  var FS='https://firestore.googleapis.com/v1/projects/hekayet-hobna/databases/(default)/documents/g';
  var LS='giftsite_v1', OID=LS+'_oid', ONAME=LS+'_oidname', OAT=LS+'_oidat';
  function ls(k){ try{ return localStorage.getItem(k)||''; }catch(e){ return ''; } }
  function lss(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }

  /* علامة «اتفتحت» بتتكتب مرة واحدة، ومعرّفها مشتق من معرّف الهدية نفسها،
     فمفيش تكرار ولا عدّاد مزيف: المحاولة التانية بترجع «موجودة» ومش بتغير حاجة. */
  function oidFromUrl(){
    try{ if(window.__hbOid) return String(window.__hbOid); }catch(e){}
    var href=String(location.href||'');
    var m=/h1_([A-Za-z0-9_-]{8,})/.exec(href);
    if(m){
      try{
        var t=m[1].replace(/-/g,'+').replace(/_/g,'/');
        while(t.length%4) t+='=';
        var o=JSON.parse(decodeURIComponent(escape(atob(t))));
        return String((o&&o.o)||'');
      }catch(e){}
    }
    /* اللينك الجديد k1_: معرّف الهدية محزوم في بايتات */
    var k=/k1_([A-Za-z0-9_-]{8,})/.exec(href);
    if(k){
      try{
        var s=k[1].replace(/-/g,'+').replace(/_/g,'/');
        while(s.length%4) s+='=';
        var bin=atob(s), b=new Uint8Array(bin.length);
        for(var i=0;i<bin.length;i++) b[i]=bin.charCodeAt(i);
        if(b[1]&1){
          var A='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
          var n=b[18], off=19+n*19, oid='', acc=0, bits=0;
          for(var j=off;j<off+18&&j<b.length;j++){
            acc=((acc<<8)|b[j])&0xFFFFFF; bits+=8;
            while(bits>=6&&oid.length<24){ bits-=6; var v=(acc>>bits)&63; oid+=A[v<55?v:0]; }
          }
          return oid;
        }
      }catch(e){}
    }
    return '';
  }

  function fmt(iso){
    try{
      var d=new Date(iso);
      if(isNaN(d.getTime())) return '';
      return d.toLocaleString('ar-EG',{day:'numeric',month:'long',hour:'numeric',minute:'2-digit'});
    }catch(e){ return ''; }
  }

  function markOpened(oid){
    if(!oid) return;
    if(ls(OID)===oid) return;                 /* صاحب الهدية بيعاين لنفسه — مش بنعدّها */
    if(ls(LS+'_seen_'+oid)) return;
    try{
      fetch(FS+'?documentId='+encodeURIComponent(oid),{
        method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,
        body:JSON.stringify({fields:{t:{stringValue:'o1'}}})
      }).then(function(){ lss(LS+'_seen_'+oid,'1'); }).catch(function(){});
    }catch(e){}
  }

  function check(oid,cb){
    fetch(FS+'/'+encodeURIComponent(oid),{cache:'no-store'})
      .then(function(r){
        if(r.status===200) return r.json();
        if(r.status===404) return null;
        throw new Error('h'+r.status);
      })
      .then(function(j){ cb(null, j?(j.createTime||''):''); })
      .catch(function(e){ cb(e||new Error('net')); });
  }

  /* ---------- ستايل ---------- */
  try{
    var st=document.createElement('style');
    st.textContent=
      '.up-open{margin:14px 0 0;padding:11px 13px;border-radius:13px;background:rgba(255,255,255,.06);'+
      'border:1px solid rgba(232,160,168,.3);font-size:12.5px;line-height:1.9;color:var(--rose-soft,#f6c9cc);text-align:center}'+
      '.up-open .u-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#e8a0a8;margin:0 0 0 7px;vertical-align:middle;animation:upPulse 1.7s ease-in-out infinite}'+
      '.up-open.open .u-dot{background:#7ed9a7;animation:none}'+
      '.up-open.open{border-color:rgba(126,217,167,.45);background:rgba(126,217,167,.1)}'+
      '.up-open em{display:block;font-style:normal;font-size:11px;opacity:.72;margin-top:5px}'+
      '@keyframes upPulse{0%,100%{opacity:.3}50%{opacity:1}}'+
      '.up-giftnote{margin:0 0 18px;padding:11px 14px;border-radius:14px;background:rgba(255,255,255,.055);'+
      'border:1px solid rgba(232,160,168,.28);font-size:12.5px;line-height:1.9;color:var(--rose-soft,#f6c9cc);text-align:center}'+
      '.up-giftnote b{color:#fff;font-weight:700}'+
      '.up-giftnote.open{border-color:rgba(126,217,167,.45);background:rgba(126,217,167,.1)}'+
      '.up-giftnote em{display:block;font-style:normal;font-size:11px;opacity:.72;margin-top:4px}';
    document.head.appendChild(st);
  }catch(e){}

  /* ---------- ناحية اللي بيفتح الهدية ---------- */
  var shareOid=oidFromUrl();
  var prevUnlock=window.unlock;
  if(typeof prevUnlock==='function'){
    window.unlock=function(){
      try{ prevUnlock.apply(this,arguments); }catch(e){}
      var o=shareOid||oidFromUrl();
      if(o) markOpened(o);
    };
  }else if(shareOid){
    markOpened(shareOid);
  }

  /* ---------- ناحية صاحب الهدية: شاشة «هديتك جاهزة» ---------- */
  var modal=document.getElementById('shareModal');
  var note=null;
  if(modal){
    var box=modal.querySelector('.mbox')||modal;
    note=document.createElement('div');
    note.id='upOpen'; note.className='up-open';
    note.innerHTML='<span class="u-dot"></span><span class="u-txt">بنتأكد لو الهدية اتفتحت…</span>'+
      '<em>بنعرف إنها اتفتحت بس — مش بنقرا الاسم ولا الرسالة ولا الصور.</em>';
    var sn=box.querySelector('.snote');
    if(sn&&sn.parentNode) sn.parentNode.insertBefore(note,sn); else box.appendChild(note);
  }

  function setNote(state,txt){
    if(!note) return;
    note.className='up-open'+(state==='open'?' open':'');
    var t=note.querySelector('.u-txt');
    if(t) t.textContent=txt;
  }

  var timer=null, tries=0, lastOid='';
  function refreshCreator(){
    if(!note) return;
    var oid=ls(OID);
    if(!oid){ setNote('wait','هنعرفك أول ما اللينك يجهز.'); setTimeout(refreshCreator,1500); return; }
    if(oid!==lastOid){ lastOid=oid; tries=0; }
    check(oid,function(err,created){
      if(err){ setNote('wait','مش قادرين نتأكد دلوقتي. ارجع للصفحة دي بعد شوية وهنقولك.'); return; }
      if(created){
        setNote('open','هديتك اتفتحت ✓'+(fmt(created)?' — أول مرة: '+fmt(created):''));
        stopPoll();
      }else{
        setNote('wait','لسه متفتحتش. سيب الصفحة دي مفتوحة، أو ارجع لها في أي وقت وهنقولك.');
      }
    });
  }
  function stopPoll(){ if(timer){ clearInterval(timer); timer=null; } }
  function startPoll(){
    stopPoll(); tries=0;
    refreshCreator();
    timer=setInterval(function(){
      if(document.hidden) return;
      if(++tries>40){ stopPoll(); return; }
      refreshCreator();
    },15000);
  }
  if(modal){
    var mo=new MutationObserver(function(){
      if(modal.classList.contains('show')) startPoll(); else stopPoll();
    });
    try{ mo.observe(modal,{attributes:true,attributeFilter:['class']}); }catch(e){}
    if(modal.classList.contains('show')) startPoll();
  }

  /* ---------- ناحية صاحب الهدية: لو رجع للموقع تاني ---------- */
  var setup=document.getElementById('setup');
  var mine=ls(OID);
  if(setup && mine && !shareOid){
    var card=document.createElement('div');
    card.className='up-giftnote';
    var who=ls(ONAME);
    card.innerHTML='<span class="g-txt">هديتك'+(who?' لـ«'+who+'»':'')+': بنتأكد لو اتفتحت…</span>'+
      '<em>بنعرف إنها اتفتحت بس — مش بنقرا الاسم ولا الرسالة ولا الصور.</em>';
    try{ setup.insertBefore(card,setup.firstChild); }catch(e){ setup.appendChild(card); }
    var done=false;
    function checkMine(){
      if(done) return;
      check(mine,function(err,created){
        if(err) return;
        var t=card.querySelector('.g-txt');
        if(created){
          done=true;
          card.className='up-giftnote open';
          if(t) t.textContent='هديتك'+(who?' لـ«'+who+'»':'')+' اتفتحت ✓'+(fmt(created)?' — أول مرة: '+fmt(created):'');
        }else if(t){
          t.textContent='هديتك'+(who?' لـ«'+who+'»':'')+': لسه متفتحتش';
        }
      });
    }
    checkMine();
    var n=0;
    var iv=setInterval(function(){
      if(done||document.hidden){ if(done) clearInterval(iv); return; }
      if(++n>20){ clearInterval(iv); return; }
      checkMine();
    },60000);
  }
})();
