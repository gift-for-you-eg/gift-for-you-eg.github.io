(function(){
  var DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  function fmt(t){var d=new Date(t);var h=d.getHours(),m=('0'+d.getMinutes()).slice(-2),ap=h>=12?'م':'ص';h=h%12||12;
    return DAYS[d.getDay()]+' '+d.getDate()+'/'+(d.getMonth()+1)+' الساعة '+h+':'+m+' '+ap;}
  function expired(){try{return !!(window.CFG||CFG)&&(CFG.exp||0)>0&&Date.now()>CFG.exp}catch(e){return false}}
  var ended=false;
  function end(){
    if(ended) return; ended=true;
    try{ if(MODE==='own'){localStorage.removeItem(LS_KEY);localStorage.removeItem(LS_KEY+'_pw');} }catch(e){}
    try{ CFG.photos=[];CFG.letter=[];CFG.yt='';CFG.surprise='';CFG.pwh=''; }catch(e){}
    var s=document.getElementById('site'); if(s){ s.innerHTML=''; s.style.display='none'; }
    var l=document.getElementById('lock'); if(l) l.classList.add('hidden');
    var t=document.getElementById('tools'); if(t) t.remove();
    var f=document.querySelectorAll('iframe'); f.forEach(function(x){x.remove()});
    var m=document.getElementById('shareModal'); if(m) m.classList.remove('show');
    document.body.style.overflow='';
    var w=document.getElementById('loadWrap'); if(!w) return;
    document.getElementById('loadTxt').textContent='الهدية دي خلصت';
    document.getElementById('loadSub').textContent='كانت متاحة لمدة محددة وانتهت، ومحتواها اتقفل. لو عايز هدية جديدة اعملها من الزرار تحت.';
    var r=document.getElementById('loadRetry'); r.textContent='اعمل هدية جديدة'; r.style.display='block';
    var nr=r.cloneNode(true); r.parentNode.replaceChild(nr,r);
    nr.addEventListener('click',function(){location.href=location.pathname+'?new=1'});
    var seal=w.querySelector('.loadseal'); if(seal) seal.style.animation='none';
    w.classList.add('show');
  }
  var _i=initLock;
  initLock=function(){ if(expired()){end();return;} _i.apply(this,arguments); };
  var _u=unlock;
  unlock=function(){ if(expired()){end();return;} _u.apply(this,arguments); };
  setInterval(function(){ if(expired()) end(); },20000);
  document.addEventListener('visibilitychange',function(){ if(expired()) end(); });
  /* setup: show end time */
  var sel=document.getElementById('fLife'), nS=document.getElementById('lifeNoteS');
  function upS(){ if(sel&&nS) nS.textContent='هتتقفل '+fmt(Date.now()+(parseInt(sel.value,10)||1)*86400000)+' (من وقت ما تحفظها).'; }
  if(sel){ sel.addEventListener('change',upS); upS(); }
  /* share modal: show end time */
  var mod=document.getElementById('shareModal'), nM=document.getElementById('lifeNote');
  function upM(){ try{ if(nM&&CFG&&CFG.exp) nM.textContent='الهدية هتتقفل '+fmt(CFG.exp)+'.'; }catch(e){} }
  if(mod&&window.MutationObserver) new MutationObserver(upM).observe(mod,{attributes:true,attributeFilter:['class']});
  if(expired()) end();
  window.__giftExpire={expired:expired,end:end};
})();
