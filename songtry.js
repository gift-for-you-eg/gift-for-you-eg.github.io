/* ============================================================
   songtry.js — «جرّب الأغنية» و«ابدأ من هنا»
   بيفتح مشغل يوتيوب صغير جوه صفحة الإنشاء لما المستخدم يدوس،
   وبياخد الثانية اللي وقف عندها ويكتبها في خانة «تبدأ من ثانية».
   المشغل مبيتحمّلش غير بالدوسة (وزن الصفحة ما يتقلش).
   ============================================================ */
(function(){
  var player=null, apiP=null, hostId='stHost';

  var CSS='.stwrap{margin-top:16px}'+'.stwrap>label{display:block;font-size:15px;font-weight:600;color:#f9d7c6;margin:0 2px 7px}'+
    '.stwrap .opt{font-size:11.5px;font-weight:400;color:rgba(246,201,204,.66)}'+'.stbox{margin-top:10px}'+
    '.strow{display:flex;gap:8px;flex-wrap:wrap}'+
    '.strow button{font:700 13.5px/1.2 system-ui,Segoe UI,Tahoma,sans-serif;border:1px solid rgba(232,160,168,.5);'+
    'border-radius:12px;background:rgba(232,160,168,.16);color:#fff3f0;padding:10px 14px;cursor:pointer}'+
    '.strow button.prim{background:linear-gradient(180deg,#f0a0aa,#d4707f);color:#2a1020;border:0}'+
    '.strow button:disabled{opacity:.55}'+
    '.stframe{margin-top:10px;border-radius:14px;overflow:hidden;background:#000;display:none;position:relative;width:100%;aspect-ratio:16/9}'+
    '.stframe.on{display:block}'+
    '.stframe iframe,.stframe>div{position:absolute;inset:0;width:100%;height:100%;border:0}'+
    '.stpicked{margin-top:9px;font-size:12.5px;line-height:1.9;color:#ffd9c9;display:none}'+
    '.stpicked.on{display:block}';
  try{ var st=document.createElement('style'); st.textContent=CSS; document.head.appendChild(st); }catch(e){}

  function ar(v){ return String(v).replace(/[0-9]/g,function(d){ return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function fmt(s){ s=Math.max(0,Math.floor(s||0)); var m=Math.floor(s/60), r=s%60;
    return m+':'+(r<10?'0':'')+r; }
  function fmtAr(s){ return ar(fmt(s)); }

  function loadApi(){
    if(window.YT&&window.YT.Player) return Promise.resolve();
    if(apiP) return apiP;
    apiP=new Promise(function(res){
      var prev=window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady=function(){ try{ if(prev) prev(); }catch(e){} res(); };
      var s=document.createElement('script'); s.src='https://www.youtube.com/iframe_api';
      s.onerror=function(){ res(); }; document.head.appendChild(s);
    });
    return apiP;
  }

  function vid(){
    var el=document.getElementById('fSong'); var u=String((el&&el.value)||'').trim();
    var m=u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/)||u.match(/^([A-Za-z0-9_-]{11})$/);
    return m?m[1]:'';
  }

  function field(){
    var f=document.createElement('div');
    f.className='stwrap'; f.id='stFld';
    f.innerHTML='<label>جرّب الأغنية واختار بدايتها <span class="opt">(اختياري)</span></label>'+
      '<div class="stbox"><div class="strow">'+
      '<button type="button" class="prim" id="stTry">▶ جرّب الأغنية</button>'+
      '<button type="button" id="stPick" disabled>ابدأ من هنا</button>'+
      '<button type="button" id="stClear" disabled>امسح الاختيار</button>'+
      '</div><div class="stframe" id="stFrame"></div>'+
      '<div class="stpicked" id="stPicked"></div></div>'+
      '<p class="note">شغّل، وقّف عند اللحظة اللي تعجبك، ودوس «ابدأ من هنا». الخانة اللي فوق بتتكتب لوحدها.</p>';
    return f;
  }

  function setStart(sec){
    var el=document.getElementById('fStart');
    if(el){ el.value=sec?fmt(sec):''; el.dispatchEvent(new Event('input',{bubbles:true})); }
    var p=document.getElementById('stPicked');
    if(p){ p.textContent=sec?('هتبدأ من '+fmtAr(sec)):''; p.classList.toggle('on',!!sec); }
  }

  function bind(){
    var anchor=document.getElementById('fStart');
    var host=anchor&&anchor.closest? anchor.closest('.fld') : null;
    if(!host||document.getElementById('stFld')) return;
    var f=field();
    host.appendChild(f);
    var tryB=document.getElementById('stTry'), pickB=document.getElementById('stPick'),
        clrB=document.getElementById('stClear'), frame=document.getElementById('stFrame');
    var startVal=String((document.getElementById('fStart')||{}).value||'').trim();
    if(startVal){
      var mm=/^(\d{1,2}):(\d{1,2})$/.exec(startVal);
      setStart(mm?((+mm[1])*60+(+mm[2])):(parseInt(startVal,10)||0));
    }
    if(clrB) clrB.addEventListener('click',function(){
      setStart(0);
      try{ if(player&&player.seekTo) player.seekTo(0,true); }catch(e){}
      if(pickB) pickB.disabled=false;
    });
    if(pickB) pickB.addEventListener('click',function(){
      var t=0; try{ t=player&&player.getCurrentTime?player.getCurrentTime():0; }catch(e){}
      setStart(t);
      if(clrB) clrB.disabled=false;
    });
    if(tryB) tryB.addEventListener('click',function(){
      var id=vid();
      if(!id){ var p=document.getElementById('stPicked');
        if(p){ p.textContent='حط لينك يوتيوب صح الأول.'; p.classList.add('on'); } return; }
      tryB.disabled=true;
      frame.classList.add('on');
      loadApi().then(function(){
        if(!(window.YT&&window.YT.Player)){ tryB.disabled=false;
          var p=document.getElementById('stPicked'); if(p){ p.textContent='مش عارفين نحمّل المشغل دلوقتي.'; p.classList.add('on'); } return; }
        if(player&&player.loadVideoById){ try{ player.loadVideoById(id); }catch(e){} tryB.disabled=false; return; }
        var box=document.createElement('div'); box.id=hostId; frame.appendChild(box);
        player=new window.YT.Player(hostId,{videoId:id,width:'100%',height:'100%',
          playerVars:{controls:1,rel:0,modestbranding:1,playsinline:1,iv_load_policy:3,fs:0},
          events:{
            onReady:function(){ tryB.disabled=false; if(pickB) pickB.disabled=false; if(clrB) clrB.disabled=false; },
            onError:function(){ tryB.disabled=false; }
          }});
      });
    });
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',bind);
  else bind();
})();
