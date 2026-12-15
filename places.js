/* ============================================================
   places.js — أماكن لحظاتنا على خريطة
   • وقت الإنشاء: بحث عن مكان (Nominatim، طلب واحد لكل دوسة، بحث بيطلبه المستخدم)
     وتخزين الإحداثيات في الهدية نفسها. مفيش بحث تلقائي ولا دوري.
   • وقت الفتح: خريطة Leaflet بتتحمّل بس لما القسم يبان في الشاشة،
     والبلاطات من tile.openstreetmap.org مع نسبة الملكية ظاهرة.
   ============================================================ */
(function(){
  var MAXP=3;
  var CSS='.plcwrap{margin-top:14px}'+'.plcwrap>label{display:block;font-size:15px;font-weight:600;color:#f9d7c6;margin:0 2px 7px}'+
    '.plcwrap .opt{font-size:11.5px;font-weight:400;color:rgba(246,201,204,.66)}'+'.plcbox{border:1px solid rgba(232,160,168,.3);border-radius:16px;padding:14px;background:rgba(255,255,255,.05)}'+
    '.plcrow{display:flex;gap:8px}'+
    '.plcrow input{flex:1;min-width:0;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.07);'+
    'color:#fff3f0;font:400 14px/1.6 system-ui,Segoe UI,Tahoma,sans-serif;padding:10px 12px;direction:rtl}'+
    '.plcrow button{font:700 13.5px/1.2 system-ui,Segoe UI,Tahoma,sans-serif;border:1px solid rgba(232,160,168,.5);border-radius:12px;'+
    'background:rgba(232,160,168,.16);color:#fff3f0;padding:10px 14px;cursor:pointer}'+
    '.plcrow button:disabled{opacity:.55}'+
    '.plres{margin-top:9px;display:none}'+
    '.plres button{display:block;width:100%;text-align:right;margin:6px 0 0;padding:10px 12px;border-radius:11px;'+
    'border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#fff3f0;font:400 13px/1.7 system-ui,Segoe UI,Tahoma,sans-serif;cursor:pointer}'+
    '.plchips{margin-top:10px}'+
    '.plchip{display:flex;align-items:center;gap:8px;margin:6px 0 0;padding:9px 11px;border-radius:12px;'+
    'background:rgba(126,217,167,.1);border:1px solid rgba(126,217,167,.32);font-size:12.5px;color:#eafff3}'+
    '.plchip span{flex:1;text-align:right;line-height:1.7}'+
    '.plchip button{border:0;background:transparent;color:#ffb3bd;font:700 12px system-ui;cursor:pointer}'+
    '.plnote{margin:8px 0 0;font-size:11.5px;color:rgba(255,243,240,.6);line-height:1.8}'+
    '.plcpriv{margin:5px 0 0;font-size:11.5px;color:rgba(255,243,240,.66);line-height:1.85}'+
    '.mapsec{margin:6px 16px 24px;padding:0}'+
    '.mapsec .mp-t{text-align:center;font:800 17px/1.5 system-ui,Segoe UI,Tahoma,sans-serif;color:#fff3f0;margin:0 0 4px}'+
    '.mapsec .mp-s{text-align:center;font-size:12px;color:rgba(255,243,240,.62);margin:0 0 12px}'+
    '.mpbox{border:1px solid rgba(232,160,168,.34);border-radius:18px;overflow:hidden;background:rgba(0,0,0,.28)}'+
    '.mpbox .mpplay{display:block;width:100%;border:0;padding:26px 16px;background:transparent;color:#fff3f0;'+
    'font:800 15px/1.3 system-ui,Segoe UI,Tahoma,sans-serif;cursor:pointer}'+
    '.mpmap{height:260px;width:100%}'+
    '.mpattr{font-size:10px;color:rgba(255,243,240,.5);padding:6px 10px;text-align:center;background:rgba(0,0,0,.2)}'+
    '.mpattr a{color:rgba(255,243,240,.75)}'+
    '.mplist{margin:8px 0 0;padding:0;list-style:none;font-size:12.5px;color:rgba(255,243,240,.8);text-align:center}'+
    '.mplist li{margin:2px 0}';
  try{ var st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st); }catch(e){}

  var picked=[];

  /* ---------- الإنشاء: اختيار الأماكن ---------- */
  function esc(v){ return String(v==null?'':v).replace(/[&<>"']/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  function field(){
    var f=document.createElement('div');
    f.className='plcwrap'; f.id='plcFld';
    f.innerHTML='<label>أماكن لحظاتكم <span class="opt">(اختياري، لحد ٣)</span></label>'+
      '<div class="plcbox">'+
      '<div class="plcrow"><input type="text" id="plcQ" placeholder="اسم المكان أو المدينة" autocomplete="off">'+
      '<button type="button" id="plcGo">دوّر</button></div>'+
      '<div class="plres" id="plcRes"></div>'+
      '<div class="plchips" id="plcChips"></div>'+
      '<p class="plnote" id="plcNote">بنبحث من خريطة OpenStreetMap. لو مضفتش مكان، مفيش خريطة بتظهر في الهدية.</p>'+
      '<p class="plcpriv">يفضّل اسم مكان عام (مدينة أو كافيه)، مش عنوان بيتك. البحث بيتبعت لخريطة OpenStreetMap.</p>'+
      '</div>';
    return f;
  }

  function paintChips(){
    var box=document.getElementById('plcChips'); if(!box) return;
    box.innerHTML=picked.map(function(p,i){
      return '<div class="plchip"><span>'+esc(p.n)+'</span><button type="button" data-i="'+i+'">امسح</button></div>';
    }).join('');
  }

  var lastSearch=0, cooling=false;

  async function search(){
    var now=Date.now();
    if(cooling) return;
    if(now-lastSearch<1200){
      var nn=document.getElementById('plcNote');
      if(nn) nn.textContent='استنى ثانية بين كل بحث والتاني.';
      return;
    }
    lastSearch=now;
    var q=document.getElementById('plcQ'), res=document.getElementById('plcRes'), go=document.getElementById('plcGo'),
        note=document.getElementById('plcNote');
    var term=String((q&&q.value)||'').trim();
    if(!term) return;
    if(picked.length>=MAXP){ if(note) note.textContent='خلاص، الحد ٣ أماكن. امسح واحد لو عايز تضيف تاني.'; return; }
    if(go) go.disabled=true;
    if(res){ res.style.display='none'; res.innerHTML=''; }
    if(note) note.textContent='بندوّر…';
    try{
      var r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=ar&q='+encodeURIComponent(term),{headers:{'Accept':'application/json'}});
      if(r.status===429){
        cooling=true;
        if(note) note.textContent='بحث كتير في وقت قصير. استنى ١٠ ثواني وجرّب تاني.';
        if(go) go.disabled=true;
        setTimeout(function(){ cooling=false; if(go) go.disabled=false;
          var n2=document.getElementById('plcNote'); if(n2) n2.textContent='تقدر تدوّر تاني دلوقتي.'; },10000);
        return;
      }
      if(!r.ok) throw new Error('h'+r.status);
      var list=await r.json();
      if(!Array.isArray(list)||!list.length){ if(note) note.textContent='مفيش نتايج. جرّب اسم تاني أو أقرب.'; if(go) go.disabled=false; return; }
      if(res){
        res.innerHTML=list.map(function(it,i){
          return '<button type="button" data-i="'+i+'">'+esc(String(it.display_name||'').split(',').slice(0,3).join('، '))+'</button>';
        }).join('');
        res.style.display='block';
        res._list=list;
      }
      if(note) note.textContent='دوس على المكان الصح.';
    }catch(e){
      if(note) note.textContent='مش عارفين ندوّر دلوقتي. جرّب تاني.';
    }
    if(go) go.disabled=false;
  }

  function bindSetup(){
    var anchor=document.getElementById('pslots');
    var host=anchor&&anchor.closest? anchor.closest('.fld') : null;
    if(!host||document.getElementById('plcFld')) return;
    var f=field();
    host.appendChild(f);
    var go=document.getElementById('plcGo'), q=document.getElementById('plcQ');
    if(go) go.addEventListener('click',search);
    if(q) q.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); search(); } });
    var res=document.getElementById('plcRes');
    if(res) res.addEventListener('click',function(e){
      var b=e.target&&e.target.closest?e.target.closest('button[data-i]'):null; if(!b) return;
      var list=res._list||[]; var it=list[+b.getAttribute('data-i')]; if(!it) return;
      var name=String(it.display_name||'').split(',').slice(0,2).join('، ');
      picked.push({n:name,lat:+it.lat,lon:+it.lon});
      res.style.display='none'; res.innerHTML='';
      if(q) q.value='';
      var note=document.getElementById('plcNote');
      if(note) note.textContent='اتضاف ✓';
      paintChips();
    });
    var chips=document.getElementById('plcChips');
    if(chips) chips.addEventListener('click',function(e){
      var b=e.target&&e.target.closest?e.target.closest('button[data-i]'):null; if(!b) return;
      picked.splice(+b.getAttribute('data-i'),1); paintChips();
    });
  }

  /* ---------- الفتح: الخريطة ---------- */
  function loadLeaflet(){
    if(window.__LF) return Promise.resolve(window.__LF);
    if(window.__lf) return window.__lf;
    window.__lf=new Promise(function(res,rej){
      var css=document.createElement('link'); css.rel='stylesheet'; css.href='vendor/leaflet.css';
      document.head.appendChild(css);
      var s=document.createElement('script'); s.src='vendor/leaflet.js';
      s.onload=function(){
        try{
          var LF=window.L;
          if(LF&&typeof LF.noConflict==='function') LF=LF.noConflict();  /* نرجّع L بتاع الموقع زي ما كان */
          if(!LF||typeof LF.map!=='function') return rej(new Error('leaflet'));
          window.__LF=LF; res(LF);
        }catch(e){ rej(e); }
      };
      s.onerror=function(){ rej(new Error('leaflet')); };
      document.head.appendChild(s);
    });
    return window.__lf;
  }

  function mapSection(places){
    if(!places||!places.length) return;
    if(document.getElementById('mapSec')) return;
    var sec=document.createElement('section');
    sec.className='mapsec'; sec.id='mapSec';
    sec.innerHTML='<h2 class="mp-t">أماكن لحظاتنا</h2><p class="mp-s">'+(places.length===1?'مكان واحد':(places.length===2?'مكانين':places.length+' أماكن'))+'</p>'+
      '<div class="mpbox"><button type="button" class="mpplay" id="mpGo">اعرض الخريطة</button>'+
      '<ul class="mplist">'+places.map(function(p){ return '<li>'+esc(p.n)+'</li>'; }).join('')+'</ul>'+
      '</div>';
    var anchor=document.querySelector('.gallery')||document.querySelector('.letter-wrap');
    if(anchor&&anchor.parentNode) anchor.parentNode.insertBefore(sec,anchor.nextSibling); else document.body.appendChild(sec);
    var btn=document.getElementById('mpGo');
    if(btn) btn.addEventListener('click',function(){ draw(places); });
  }

  async function draw(places){
    var box=document.querySelector('#mapSec .mpbox'); if(!box) return;
    var LF=null;
    try{ LF=await loadLeaflet(); }catch(e){ return; }
    if(!LF) return;
    box.innerHTML='<div class="mpmap" id="mpMap"></div>';
    try{
      var map=LF.map('mpMap',{scrollWheelZoom:false,zoomControl:true});
      LF.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'© OpenStreetMap'}).addTo(map);
      var pts=[];
      places.forEach(function(p){
        if(!isFinite(p.lat)||!isFinite(p.lon)) return;
        var ic=LF.divIcon({className:'',html:'<div style="width:16px;height:16px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#e8607a;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4)"></div>',iconSize:[16,16],iconAnchor:[8,16]});
        LF.marker([p.lat,p.lon],{icon:ic}).addTo(map).bindPopup(String(p.n||''));
        pts.push([p.lat,p.lon]);
      });
      if(pts.length===1) map.setView(pts[0],13); else if(pts.length>1) map.fitBounds(pts,{padding:[28,28]});
    }catch(e){ try{ window.__mapErr=String((e&&e.message)||e); }catch(_){} }
  }

  function boot(){
    bindSetup();
    var cfg=null;
    try{ cfg=(window.__hbCfg&&window.__hbCfg.places)||null; }catch(e){}
    if(cfg&&cfg.length) mapSection(cfg);
  }

  window.Places={
    picked:function(){ return picked.slice(); },
    set:function(a){ picked=(a||[]).slice(0,MAXP); paintChips(); },
    show:mapSection
  };

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot);
  else boot();
})();
