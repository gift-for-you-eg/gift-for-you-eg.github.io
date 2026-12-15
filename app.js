var __IS_TEST=(function(){try{ if(/(^|[?&])test=1(&|$)/.test(location.search)){ localStorage.setItem('gs_test','1'); } return localStorage.getItem('gs_test')==='1'; }catch(e){ return /(^|[?&])test=1(&|$)/.test(location.search); }})(); /* وضع الاختبار: ?test=1 يمنع العدّاد وعلامة «اتفتحت» */
/* ============================================================
   ★★★  من هنا بتغيّر كل حاجة  ★★★
   عدّل القيم اللي تحت بس، ومتلمسش أي حاجة تانية.
   ============================================================ */
let CFG = null, MODE = 'setup', SHARED = false;
const LS_KEY = 'giftsite_v1';
/* ---------- فتح دائم على نفس الموبايل (لكل هدية ولوحدها) ---------- */
let GIFTKEY='', GIFTLINK='', LASTTOK=null;
const UNL_PREFIX='hb_unl_', UNL_GIFT='hb_gift';
function giftWasUnlocked(){ try{ return !!(GIFTKEY && localStorage.getItem(UNL_PREFIX+GIFTKEY)==='1'); }catch(e){ return false; } }
function rememberUnlocked(){
  try{ if(!GIFTKEY) return; localStorage.setItem(UNL_PREFIX+GIFTKEY,'1'); if(GIFTLINK) localStorage.setItem(UNL_GIFT,GIFTLINK); }catch(e){}
}
function hashPw(p){ // تشفير بسيط (مش حماية قوية، مجرد قفل شكلي)
  let h1=0xdeadbeef^7, h2=0x41c6ce57^7, ch;
  const t='gift:'+p;
  for(let i=0;i<t.length;i++){ ch=t.charCodeAt(i); h1=Math.imul(h1^ch,2654435761); h2=Math.imul(h2^ch,1597334677); }
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
  h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return (4294967296*(2097151&h2)+(h1>>>0)).toString(36);
}
/* ============ كلام المناسبة: الكلمات اللي بتتغير مع عالم المناسبة ============
   الهدايا القديمة (من غير w) بتاخد OCC_BASE بالظبط زي النهاردة. */
var OCC_BASE={
  to:'اسم الشخص',toPh:'مثلا: سارة',toErr:'اكتب اسم حبيبك أو حبيبتك.',
  letter:'رسالتك',letterPh:'اكتب رسالتك بكلامك إنت. مثال:\nمن أول يوم عرفتك فيه والدنيا بقت أحلى...',
  starters:[
    ['لو رجع بيا الزمن لأول يوم...','لو رجع بيا الزمن لأول يوم عرفتك فيه...'],
    ['أول مرة شفتك...','أول مرة شفتك...'],
    ['أكتر حاجة بحبها فيكي...','أكتر حاجة بحبها فيكي...'],
    ['مكنتش أعرف إن...','مكنتش أعرف إن...'],
    ['كل يوم بصحى فيه وأنا...','كل يوم بصحى فيه وأنا...'],
    ['لو سألوني عن أحلى حاجة...','لو سألوني عن أحلى حاجة حصلتلي في حياتي...']
  ],
  surpriseLbl:'رسالة المفاجأة',surprisePh:'بحبك يا أغلى من عمري',
  surpriseNote:'القلب الكبير في آخر الصفحة، لما حبيبك يدوس عليه بتظهر الجملة دي.',
  surprise:'بحبك يا أغلى من عمري',outro:'وكل ده نقطة صغيرة في بحر حبي ليكي',since:'من يوم',
  photos:'صور الذكريات',mem:'ذكرياتنا الحلوة',sub:'كل صورة فيها حكاية',
  song:'أغنيتنا',songSub:'شغّل اللحن واسمعها وإنت بتقرا',
  lead:'هدية رومانسية بلينك وباسورد من الموبايل',preview:'اسم حبيبك هنا',brand:'هدية رومانسية بباسورد',
  dateLbl:'تاريخ ووقت العداد',dateLblLeft:'التاريخ اللي بيتعدّ له'
};
var OCC={
  mother:{
    to:'اسم مامتك',toPh:'مثلا: أمي',toErr:'اكتب اسم مامتك.',
    letter:'رسالة لعيد الأم',letterPh:'اكتب لمامتك بكلامك إنت. مثال:\nكل سنة وانتي طيبة يا أغلى واحدة في الدنيا...',
    starters:[['كل سنة وانتي طيبة يا ماما...','كل سنة وانتي طيبة يا ماما...'],['أغلى حاجة في الدنيا إنك أمي...','أغلى حاجة في الدنيا إنك أمي...'],['مش هقدر أوفيكي حقك...','مش هقدر أوفيكي حقك...'],['أحلى حاجة في يومي إنك بتكلميني...','أحلى حاجة في يومي إنك بتكلميني...'],['ربنا يخليكي ليا...','ربنا يخليكي ليا...'],['لو رجع بيا الزمن هختارك تكوني أمي...','لو رجع بيا الزمن هختارك تكوني أمي...']],
    surpriseLbl:'جملة المفاجأة',surprisePh:'كل سنة وانتي طيبة يا أمي',
    surpriseNote:'القلب الكبير في آخر الصفحة، لما مامتك تدوس عليه بتظهر الجملة دي.',
    surprise:'كل سنة وانتي طيبة يا أمي',outro:'وانتي أغلى حاجة في الدنيا',since:'من يوم',
    photos:'صورك مع مامتك',mem:'صور مع مامتي',sub:'كل صورة فيها حكاية',
    song:'أغنية لماما',songSub:'شغّل اللحن واسمعها وإنت بتقرا',
    lead:'بلينك واحد وباسورد، من الموبايل في دقيقتين',preview:'اسم مامتك هنا',brand:'هدية لعيد الأم بباسورد'
  },
  ramadan:{
    letter:'تهنئة رمضان',letterPh:'اكتب تهنئتك بكلامك إنت. مثال:\nكل سنة وانتي طيبة، رمضان كريم عليكي...',
    starters:[['رمضان كريم عليك...','رمضان كريم عليك...'],['كل سنة وانتي طيبة...','كل سنة وانتي طيبة...'],['فوانيس رمضان منورة بوجودك...','فوانيس رمضان منورة بوجودك...'],['أحلى حاجة في رمضان إن...','أحلى حاجة في رمضان إن...'],['عايز أقولك في رمضان إن...','عايز أقولك في رمضان إن...'],['يا رب رمضان ده يكون أحلى من اللي فات...','يا رب رمضان ده يكون أحلى من اللي فات...']],
    surprisePh:'كل سنة وانتي طيبة ورمضان كريم',surprise:'كل سنة وانتي طيبة ورمضان كريم',
    surpriseNote:'القلب الكبير في آخر الصفحة، لما يدوس عليه بتظهر الجملة دي.',
    outro:'ورمضان كريم عليك وعلى اللي بتحبهم',since:'من يوم',
    photos:'صور رمضان',mem:'ذكريات رمضان',sub:'كل صورة فيها حكاية',
    song:'أغنية رمضان',songSub:'شغّل اللحن واسمعها وإنت بتقرا',
    lead:'بلينك واحد وباسورد، من الموبايل في دقيقتين',preview:'اسم الشخص هنا',brand:'هدية رمضان بباسورد',dateLblLeft:'آخر يوم في رمضان'
  },
  eid:{
    letter:'تهنئة العيد',letterPh:'اكتب تهنئتك بكلامك إنت. مثال:\nكل سنة وانتي طيبة، عيد سعيد عليكي...',
    starters:[['عيد سعيد عليك...','عيد سعيد عليك...'],['كل سنة وانتي طيبة...','كل سنة وانتي طيبة...'],['العيد من غيرك مش عيد...','العيد من غيرك مش عيد...'],['أحلى حاجة في العيد إن...','أحلى حاجة في العيد إن...'],['عايز أقولك في العيد إن...','عايز أقولك في العيد إن...'],['يا رب كل عيد وأنتي معايا...','يا رب كل عيد وأنتي معايا...']],
    surprisePh:'كل سنة وانتي طيبة وعيد سعيد',surprise:'كل سنة وانتي طيبة وعيد سعيد',
    surpriseNote:'القلب الكبير في آخر الصفحة، لما يدوس عليه بتظهر الجملة دي.',
    outro:'وعيد سعيد عليك وعلى اللي بتحبهم',since:'من يوم',
    photos:'صور العيد',mem:'ذكريات العيد',sub:'كل صورة فيها حكاية',
    song:'أغنية العيد',songSub:'شغّل اللحن واسمعها وإنت بتقرا',
    lead:'بلينك واحد وباسورد، من الموبايل في دقيقتين',preview:'اسم الشخص هنا',brand:'هدية العيد بباسورد',dateLblLeft:'يوم العيد'
  },
  graduation:{
    to:'اسم المتخرج',toPh:'مثلا: محمد',toErr:'اكتب اسم المتخرج.',
    letter:'رسالة تخرج',letterPh:'اكتب رسالة التخرج بكلامك إنت. مثال:\nمبروك التخرج، تعبت وشقيت والنهاردة كلنا فرحانين بيك...',
    starters:[['مبروك التخرج يا...','مبروك التخرج يا...'],['تعبت كتير والنهاردة الحصاد...','تعبت كتير والنهاردة الحصاد...'],['أنا فخور بيك...','أنا فخور بيك...'],['البداية الحقيقية من النهاردة...','البداية الحقيقية من النهاردة...'],['فاكر أول يوم دخلت الكلية...','فاكر أول يوم دخلت الكلية...'],['ربنا يوفقك في اللي جاي...','ربنا يوفقك في اللي جاي...']],
    surprisePh:'مبروك التخرج يا بطل',surprise:'مبروك التخرج يا بطل',
    surpriseNote:'القلب الكبير في آخر الصفحة، لما المتخرج يدوس عليه بتظهر الجملة دي.',
    outro:'وألف مبروك التخرج',since:'من يوم التخرج',
    photos:'صور يوم التخرج',mem:'يوم التخرج',sub:'كل صورة فيها حكاية',
    song:'أغنية التخرج',songSub:'شغّل اللحن واسمعها وإنت بتقرا',
    lead:'بلينك واحد وباسورد، من الموبايل في دقيقتين',preview:'اسم المتخرج هنا',brand:'هدية تخرج بباسورد',dateLbl:'تاريخ التخرج'
  },
  newborn:{
    to:'اسم البيبي',toPh:'مثلا: يوسف',toErr:'اكتب اسم البيبي.',
    letter:'رسالة للمولود',letterPh:'اكتب رسالة للمولود بكلامك إنت. مثال:\nجيت الدنيا وخلت كل حاجة أحلى...',
    starters:[['أهلا بيك في الدنيا يا...','أهلا بيك في الدنيا يا...'],['أول مرة شفتك فيها...','أول مرة شفتك فيها...'],['ربنا يحفظك ويخليك...','ربنا يحفظك ويخليك...'],['كل حاجة اتغيرت من يوم ما جيت...','كل حاجة اتغيرت من يوم ما جيت...'],['بكتبلك الكلام ده عشان لما تكبر...','بكتبلك الكلام ده عشان لما تكبر...'],['أحلى يوم في حياتي كان...','أحلى يوم في حياتي كان...']],
    surprisePh:'ربنا يخليك ويحفظك',surprise:'ربنا يخليك ويحفظك',
    surpriseNote:'القلب الكبير في آخر الصفحة، لما يدوس عليه بتظهر الجملة دي.',
    outro:'وكل سنة وأنت أحلى حاجة في الدنيا',since:'من يوم ما اتولد',
    photos:'صور البيبي',mem:'أول لحظات',sub:'كل صورة فيها حكاية',
    song:'أغنية البيبي',songSub:'شغّل اللحن واسمعها وإنت بتقرا',
    lead:'بلينك واحد وباسورد، من الموبايل في دقيقتين',preview:'اسم البيبي هنا',brand:'هدية مولود بباسورد',dateLbl:'تاريخ الميلاد'
  }
};
var SEASON_W0=(function(){ try{ return (window.SeasonTheme&&window.SeasonTheme.w)||null; }catch(e){ return null; } })();
var _occCache={};
function occFor(w){
  var k=String(w||'').toLowerCase();
  if(_occCache[k]) return _occCache[k];
  var o=OCC[k]||null, r={}, a;
  for(a in OCC_BASE) r[a]=OCC_BASE[a];
  if(!o&&SEASON_W0) o={to:SEASON_W0.lbl,toPh:SEASON_W0.ph,toErr:SEASON_W0.err};
  if(o) for(a in o) r[a]=o[a];
  _occCache[k]=r; return r;
}
function normalize(d){
  return {
    pwh:d.pwh, pwlen:d.pwlen, hint:d.hint||'', lockTitle:d.lockTitle||'في حاجة مستنياكي',
    herName:d.herName, fromLine:d.fromLine, sigName:d.sigName,
    startDate:d.startDate, sinceLabel:d.sinceLabel||occFor(d.w).since,
    cm:(d.cm==='left'||d.cm==='none')?d.cm:'since',
    letter:d.letter||[], photos:d.photos||[], gallerySub:d.gallerySub||occFor(d.w).sub,
    outroText:d.outroText||occFor(d.w).outro, surprise:d.surprise||occFor(d.w).surprise, song:'', yt:d.yt||'', yst:Math.max(0,Math.min(3600,parseInt(d.yst,10)||0)), sp:String(d.sp||''), th:d.th||'',
    w:d.w||'', pal:d.pal||'', sc:d.sc||'', places:(Array.isArray(d.places)?d.places.filter(function(x){return x&&isFinite(x.lat)&&isFinite(x.lon);}).slice(0,3):[]), fe:(d.fe&&d.fe.t&&d.fe.d)?{t:String(d.fe.t),d:String(d.fe.d)}:null
  };
}
/* ================= نهاية الحاجات اللي بتتغير ================= */

/* ---------- إعدادات تقنية ---------- */
const SKIP_LOCK = false;   // (بيتغير في نسخة المعاينة بس)

/* ================= شاشة القفل ================= */
const lockEl = document.getElementById('lock');
const lockCard = document.getElementById('lockCard');
const dotsEl = document.getElementById('dots');
const padEl = document.getElementById('pad');
const hintEl = document.getElementById('hint');
let entered = "";
let L=0, dotEls=[];
function initLock(){
  document.getElementById('lockTitle').textContent = (CFG.lockTitle==='في حاجة مستنياكي')?'هديتك مستنياك':CFG.lockTitle;
  var tagEl=document.getElementById('envTag'), sealEl=document.getElementById('sealName');
  if(tagEl&&sealEl){ var nm=String(CFG.herName||'').trim(); if(nm){ sealEl.textContent=nm; tagEl.style.display=''; } else { tagEl.style.display='none'; } }
  hintEl.textContent = CFG.hint ? ('تلميح: '+CFG.hint) : "";
  L = CFG.pwlen;
  dotsEl.innerHTML=''; padEl.innerHTML=''; entered='';
  for (let i=0;i<L;i++) dotsEl.appendChild(document.createElement('i'));
  dotEls = [...dotsEl.children];
  const KEYS = ["1","2","3","4","5","6","7","8","9","del","0","ok"];
  KEYS.forEach(k=>{
    const b=document.createElement('button');
    b.type='button';
    if(k==='del'){ b.className='fn'; b.textContent='⌫'; b.setAttribute('aria-label','مسح'); }
    else if(k==='ok'){ b.className='fn'; b.textContent='♥'; b.setAttribute('aria-label','تأكيد'); }
    else b.textContent=k;
    b.addEventListener('click',()=>press(k));
    padEl.appendChild(b);
  });
  lockEl.classList.remove('hidden');
}

function paint(){
  dotEls.forEach((d,i)=>d.classList.toggle('on', i<entered.length));
}
function press(k){
  if(k==='del'){ entered=entered.slice(0,-1); paint(); return; }
  if(k==='ok'){ check(); return; }
  if(entered.length>=L) return;
  entered+=k; paint();
  if(entered.length===L) setTimeout(check,180);
}
function check(){
  if(hashPw(entered)===CFG.pwh){ if(SHARED) rememberUnlocked(); unlock(); }
  else{
    lockCard.classList.add('shake');
    hintEl.style.color='#f3a3a9';
    hintEl.textContent='مش ده، جرّب تاني';
    setTimeout(()=>{
      lockCard.classList.remove('shake');
      entered=''; paint();
      hintEl.style.color='';
      hintEl.textContent=CFG.hint ? ('تلميح: '+CFG.hint) : "";
    },1100);
  }
}
document.getElementById('openBtn').addEventListener('click',()=>press('ok'));
(function(){
  const mb=document.getElementById('musicBtn'), sec=document.getElementById('songsec'), pl=document.getElementById('songPlay');
  const sync=()=>sec.classList.toggle('playing',mb.classList.contains('playing'));
  new MutationObserver(sync).observe(mb,{attributes:true,attributeFilter:['class']});
  pl.addEventListener('click',()=>mb.click());
})();
document.addEventListener('keydown',e=>{
  if(lockEl.classList.contains('away')||lockEl.classList.contains('hidden')) return;
  if(/^[0-9]$/.test(e.key)) press(e.key);
  else if(e.key==='Backspace') press('del');
  else if(e.key==='Enter') press('ok');
});

/* ================= فتح الموقع ================= */
let unlocked=false;
function unlock(){
  if(unlocked) return; unlocked=true;
  lockEl.classList.add('away');
  const site=document.getElementById('site');
  site.classList.add('show');
  setTimeout(()=>{ lockEl.style.display='none'; },800);
  startSite();
  try{ if((CFG.yt||CFG.song) && !playing) toggleMusic(); }catch(e){}  /* autoplay on unlock (user gesture) */
}

/* ================= ظرف المستقبل ================= */
function renderFuture(){
  var host=document.getElementById('fenv'); if(!host) return;
  var fe=CFG&&CFG.fe;
  if(!fe||!fe.t||!fe.d){ host.hidden=true; host.innerHTML=''; return; }
  var dd=new Date(fe.d+'T00:00:00'); if(isNaN(dd)){ host.hidden=true; host.innerHTML=''; return; }
  var fmtD=function(v){ try{ return new Date(v+'T00:00:00').toLocaleDateString('ar-EG-u-nu-latn',{day:'numeric',month:'long',year:'numeric'}); }catch(e){ return v; } };
  var fmt=fmtD(fe.d);
  var now=new Date(), t0=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  var days=Math.round((dd-t0)/86400000);
  var envDefs='<defs><linearGradient id="fenvg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e8cf"/><stop offset="1" stop-color="#e3c9a2"/></linearGradient></defs>';
  var envSealed='<svg class="env" viewBox="0 0 120 84" aria-hidden="true">'+envDefs+
    '<rect x="4" y="14" width="112" height="64" rx="6" fill="url(#fenvg)" stroke="#caa97c"/>'+
    '<path d="M4 20l56 34 56-34" fill="none" stroke="#d9bc90" stroke-width="1.5"/>'+
    '<path d="M4 78l40-26M116 78l-40-26" fill="none" stroke="#caa97c" stroke-width="1" opacity=".55"/>'+
    '<circle class="wax" cx="60" cy="54" r="15"/>'+
    '<path class="waxh" d="M60 62c-4.4-4.8-9.6-1.6-8 3.4.8 2.6 4.4 5 8 7.6 3.6-2.6 7.2-5 8-7.6 1.6-5-3.6-8.2-8-3.4z"/>'+
    '</svg>';
  var envOpen='<svg class="env" viewBox="0 0 120 84" aria-hidden="true">'+envDefs+
    '<rect x="22" y="4" width="76" height="48" rx="3" fill="#fff7f4" stroke="#e3c9a2"/>'+
    '<path d="M30 16h60M30 26h60M30 36h44" stroke="#e8d3bb" stroke-width="2" stroke-linecap="round"/>'+
    '<rect x="4" y="30" width="112" height="50" rx="6" fill="url(#fenvg)" stroke="#caa97c"/>'+
    '<path d="M4 30l56 32 56-32" fill="none" stroke="#caa97c" stroke-width="1.5"/>'+
    '</svg>';
  var html;
  if(days>0){
    var left=(days===1)?'فاضل يوم واحد':('فاضل '+days+' يوم');
    html='<div class="fcard2">'+envSealed+
      '<p class="eyebrow">ظرف المستقبل</p>'+
      '<p class="until">متفتحوش قبل '+fmt+'</p>'+
      '<p class="left">'+left+'</p></div>';
  }else{
    html='<div class="fcard2 open">'+envOpen+
      '<p class="eyebrow">ظرف المستقبل</p>'+
      '<p class="promise" dir="auto">'+esc(fe.t)+'</p>'+
      '<p class="on"><svg class="hrt2"><use href="#heartShape"/></svg>اتفتح في '+fmt+'</p></div>';
  }
  host.innerHTML=html; host.hidden=false;
}
function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }
/* ================= بناء المحتوى ================= */
function startSite(){
  document.getElementById('herName').textContent = CFG.herName;
  document.getElementById('fromLine').textContent = CFG.fromLine;
  document.getElementById('sigName').textContent = CFG.sigName;
  document.getElementById('outroText').textContent = CFG.outroText;
  document.getElementById('surpriseText').textContent = CFG.surprise || 'بحبك يا أغلى من عمري';
  document.getElementById('footName').textContent = 'اتعمل بحب • '+CFG.sigName;
  document.getElementById('gallerySub').textContent = CFG.gallerySub || "";
  try{
    const OC=occFor(CFG.w);
    const mt=document.getElementById('memTitle'); if(mt) mt.textContent=OC.mem;
    const st=document.getElementById('songTitle'); if(st) st.textContent=OC.song;
    const ss=document.getElementById('songSub'); if(ss) ss.textContent=OC.songSub;
  }catch(e){}

  // العداد: يتشغل الأول عشان يظهر مهما حصل
  try{
    setCounterMode(CFG.cm);
    if(CFG.cm!=='none'){
      let sd=new Date(CFG.startDate);
      if(isNaN(sd)){ CFG.startDate=new Date().toISOString(); sd=new Date(CFG.startDate); }
      const fmt=sd.toLocaleDateString('ar-EG-u-nu-latn',{day:'numeric',month:'long',year:'numeric'});
      const lbl=(CFG.cm==='left')?'فاضل لحد':(CFG.sinceLabel||'من يوم');
      document.getElementById('sinceLine').textContent = fmt ? (lbl+" "+fmt) : "";
      tickCounter(); setInterval(tickCounter,1000);
    }
  }catch(e){}

  try{
    const body=document.getElementById('letterBody');
    (CFG.letter||[]).forEach(t=>{
      const p=document.createElement('p'); p.textContent=t; body.appendChild(p);
    });
  }catch(e){}

  try{ renderFuture(); }catch(e){}

  // الصور
  try{
  const shots=document.getElementById('shots'); const shotCards=[];
  const fmtD=v=>{ if(!v) return ''; try{ return new Date(v+'T00:00:00').toLocaleDateString('ar-EG-u-nu-latn',{day:'numeric',month:'long',year:'numeric'}); }catch(e){ return v; } };
  const HS='<svg viewBox="0 0 24 22"><path d="M12 21C5 15.5 1.5 12 1.5 7.6 1.5 4.5 3.9 2.2 6.9 2.2c2 0 3.8 1.1 5.1 3 1.3-1.9 3.1-3 5.1-3 3 0 5.4 2.3 5.4 5.4 0 4.4-3.5 7.9-10.5 13.4z"/></svg>';
  (CFG.photos||[]).forEach((ph,idx)=>{
    const card=document.createElement('figure'); card.className='polaroid'+(idx===0?' feat':'');
    const box=document.createElement('div'); box.className='ph';
    if(ph.src){
      const img=document.createElement('img');
      img.src=ph.src; img.alt=ph.caption||''; img.loading='lazy';
      img.onerror=()=>{ img.remove(); box.innerHTML='<svg><use href="#heartShape"/></svg>'; };
      box.appendChild(img);
    }else{
      box.innerHTML='<svg><use href="#heartShape"/></svg>';
    }
    const meta=document.createElement('figcaption'); meta.className='meta';
    const cap=document.createElement('div'); cap.className='cap'; cap.setAttribute('dir','auto'); cap.textContent=ph.caption||'';
    meta.appendChild(cap);
    const dt=fmtD(ph.date);
    if(dt){ const d=document.createElement('div'); d.className='dt'; d.setAttribute('dir','auto'); d.innerHTML=HS; d.appendChild(document.createTextNode(dt)); meta.appendChild(d); }
    card.appendChild(box); card.appendChild(meta); shots.appendChild(card); shotCards.push(card);
  });
  revealShots(shotCards);

  }catch(e){}
  observeReveals();
  setupMusic();
  showTip();
}

/* ================= العداد ================= */
function breakdown(startDate, now){
  now=now||new Date();
  const start=new Date(startDate);
  let y=0,mo=0,d=0,h=0,mi=0,se=0;
  if(!isNaN(start) && now>start){
    y=now.getFullYear()-start.getFullYear();
    mo=now.getMonth()-start.getMonth();
    d=now.getDate()-start.getDate();
    h=now.getHours()-start.getHours();
    mi=now.getMinutes()-start.getMinutes();
    se=now.getSeconds()-start.getSeconds();
    if(se<0){ se+=60; mi--; }
    if(mi<0){ mi+=60; h--; }
    if(h<0){ h+=24; d--; }
    if(d<0){ mo--; d+=new Date(now.getFullYear(),now.getMonth(),0).getDate(); }
    if(mo<0){ y--; mo+=12; }
    if(y<0){ y=0; mo=0; d=0; h=0; mi=0; se=0; }
  }
  return {y:y,mo:mo,d:d,h:h,mi:mi,se:se};
}
/* أوضاع العداد: since «من يوم» / left «فاضل» / none «من غير عداد» */
function setCounterMode(m){
  try{ document.documentElement.setAttribute('data-cm',(m==='left'||m==='none')?m:'since'); }catch(e){}
}
function leftBreakdown(target, now){
  now=now||new Date();
  let ms=new Date(target).getTime()-now.getTime();
  if(isNaN(ms)||ms<0) ms=0;
  const s=Math.floor(ms/1000);
  return {d:Math.floor(s/86400), h:Math.floor(s%86400/3600), mi:Math.floor(s%3600/60), se:s%60};
}
function tickCounter(){
  const mode=(CFG&&CFG.cm)||'since';
  if(mode==='none') return;
  const set=(id,v)=>{const el=document.getElementById(id); if(el&&el.textContent!==String(v)) el.textContent=v;};
  if(mode==='left'){
    const l=leftBreakdown(CFG.startDate);
    set('cD',l.d); set('cH',String(l.h).padStart(2,'0')); set('cMin',String(l.mi).padStart(2,'0')); set('cS',String(l.se).padStart(2,'0'));
    const sl=document.getElementById('sinceLine');
    if(sl && !l.d && !l.h && !l.mi && !l.se && sl.getAttribute('data-arrived')!=='1'){
      sl.setAttribute('data-arrived','1'); sl.textContent='اليوم ده وصل';
    }
    return;
  }
  const t=breakdown(CFG.startDate);
  set('cY',t.y); set('cM',t.mo); set('cD',t.d);
  set('cH',String(t.h).padStart(2,'0')); set('cMin',String(t.mi).padStart(2,'0')); set('cS',String(t.se).padStart(2,'0'));
}

/* ================= الصور تتكشف واحدة واحدة ================= */
function revealShots(cards){
  if(!cards||!cards.length) return;
  if(!('IntersectionObserver' in window)){ cards.forEach(function(c){ c.classList.add('in'); }); return; }
  var io=new IntersectionObserver(function(es){
    var k=0;
    es.forEach(function(e){
      if(!e.isIntersecting) return;
      var el=e.target; io.unobserve(el);
      setTimeout(function(){ el.classList.add('in'); }, 150*(k++));
    });
  },{threshold:.18});
  cards.forEach(function(c){ io.observe(c); });
}

/* ================= ظهور العناصر ================= */
function observeReveals(){
  const io=new IntersectionObserver(es=>{
    es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  },{threshold:.15});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
}

/* ================= الموسيقى ================= */
const musicBtn=document.getElementById('musicBtn');
const audio=document.getElementById('audio');
let synth=null, playing=false, ytPlayer=null, ytReady=false, ytFailed=false, ytApi=null;

/* يوتيوب بيشتغل جوه الصفحة نفسها (مشغل مخفي)، من غير ما يفتح أي تطبيق تاني */
function loadYTApi(){
  if(window.YT && window.YT.Player) return Promise.resolve();
  if(!ytApi){
    ytApi=new Promise(function(res){
      const prev=window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady=function(){ try{ if(prev) prev(); }catch(e){} res(); };
      const sc=document.createElement('script');
      sc.src='https://www.youtube.com/iframe_api';
      sc.onerror=function(){ res(); };
      document.head.appendChild(sc);
    });
  }
  return ytApi;
}
function prepareYT(id){
  if(!id) return;
  loadYTApi().then(function(){
    if(!(window.YT && window.YT.Player) || ytPlayer) return;
    const host=document.getElementById('ytHost');
    if(!host) return;
    let box=document.getElementById('ytPlayerEl');
    if(!box){ box=document.createElement('div'); box.id='ytPlayerEl'; host.appendChild(box); }
    try{
      ytPlayer=new window.YT.Player('ytPlayerEl',{
        height:'200', width:'240', videoId:id,
        playerVars:{autoplay:0,controls:0,disablekb:1,playsinline:1,loop:1,playlist:id,rel:0,modestbranding:1,iv_load_policy:3,fs:0},
        events:{
          onReady:function(){ ytReady=true; if(playing){ try{ ytPlayer.setVolume(85); if(CFG&&CFG.yst) ytPlayer.seekTo(CFG.yst,true); ytPlayer.playVideo(); }catch(e){} } },
          onError:function(){ ytFailed=true; },
          onStateChange:function(e){
            if(e.data===1){ playing=true; musicBtn.classList.add('playing'); }
            if(e.data===0){ try{ ytPlayer.seekTo((CFG&&CFG.yst)||0,true); ytPlayer.playVideo(); }catch(_){} }
          }
        }
      });
    }catch(e){ ytFailed=true; }
  });
}
function playingTip(){
  const t=document.getElementById('tip');
  if(!t) return;
  t.textContent='الموسيقى شغالة ♪';
  t.classList.add('on');
  setTimeout(function(){ t.classList.remove('on'); },2600);
}
function spCard(){
  const url=String((CFG&&CFG.sp)||''); if(!url) return;
  if(document.getElementById('spSec')) return;
  let host='', emb='';
  try{ const u=new URL(url);
    if(/(^|\.)spotify\.com$/.test(u.hostname)){ host='سبوتيفاي'; emb='https://open.spotify.com/embed'+u.pathname; }
    else if(/(^|\.)music\.apple\.com$/.test(u.hostname)){ host='أبل ميوزك'; emb='https://embed.music.apple.com'+u.pathname+u.search; }
  }catch(e){ return; }
  if(!host) return;
  try{
    const st=document.createElement('style');
    st.textContent='.spsec{margin:6px 16px 24px;padding:0}.spsec .sp-t{text-align:center;font:800 17px/1.5 system-ui,Segoe UI,Tahoma,sans-serif;color:#fff3f0;margin:0 0 4px}'+
      '.spsec .sp-s{text-align:center;font-size:12px;color:rgba(255,243,240,.62);margin:0 0 12px}'+
      '.spcard{border:1px solid rgba(232,160,168,.34);border-radius:18px;padding:16px;background:rgba(0,0,0,.26);text-align:center}'+
      '.spcard .sp-open{display:inline-block;text-decoration:none;font:800 15px/1.2 system-ui,Segoe UI,Tahoma,sans-serif;border-radius:14px;padding:13px 20px;'+
      'background:linear-gradient(180deg,#f0a0aa,#d4707f);color:#2a1020}'+
      '.spcard .sp-note{display:block;margin-top:9px;font-size:11px;color:rgba(255,243,240,.55);line-height:1.8}';
    document.head.appendChild(st);
  }catch(e){}
  const sec=document.createElement('section');
  sec.className='spsec'; sec.id='spSec';
  sec.innerHTML='<h2 class="sp-t">الأغنية</h2><p class="sp-s">'+host+'</p>'+
    '<div class="spcard" id="spCard">'+
    '<a class="sp-open" id="spOpen" href="'+url.replace(/"/g,'&quot;')+'" target="_blank" rel="noopener">افتح الأغنية على '+host+'</a>'+
    '<span class="sp-note">اللي مش مشترك على '+host+' بيسمع ٣٠ ثانية بس.</span></div>';
  const anchor=document.querySelector('.songsec')||document.querySelector('.gallery');
  if(anchor&&anchor.parentNode) anchor.parentNode.insertBefore(sec,anchor.nextSibling); else document.body.appendChild(sec);
  window.__spEmb=emb;
}
function setupMusic(){
  if(CFG.song){ audio.src=CFG.song; }
  try{ spCard(); }catch(e){}
  musicBtn.classList.add('show');
  musicBtn.addEventListener('click',toggleMusic);
  if(CFG.yt){ prepareYT(CFG.yt); }   /* نجهزه بدري عشان أول دوسة تشغله على طول */
}
async function toggleMusic(){
  if(playing){ stopMusic(); return; }
  if(CFG.yt && !ytFailed){
    if(ytPlayer && ytReady){
      try{ ytPlayer.setVolume(85); if(CFG.yst) ytPlayer.seekTo(CFG.yst,true); ytPlayer.playVideo(); }catch(e){ ytFailed=true; }
      if(!ytFailed){ playing=true; musicBtn.classList.add('playing'); hideTip(); playingTip(); return; }
    }else{
      prepareYT(CFG.yt);
      playing=true; musicBtn.classList.add('playing'); hideTip(); playingTip();
      setTimeout(function(){
        if(playing && ytPlayer && ytReady && !ytFailed){
          try{ ytPlayer.setVolume(85); if(CFG.yst) ytPlayer.seekTo(CFG.yst,true); ytPlayer.playVideo(); }catch(e){}
        }
      },1200);
      return;
    }
  }
  if(CFG.song){
    try{ await audio.play(); playing=true; musicBtn.classList.add('playing'); hideTip(); playingTip(); return; }catch(e){}
  }
  startSynth(); playing=true; musicBtn.classList.add('playing'); hideTip(); playingTip();
}
function stopMusic(){
  playing=false; musicBtn.classList.remove('playing');
  try{ audio.pause(); }catch(e){}
  try{ if(ytPlayer && ytPlayer.pauseVideo) ytPlayer.pauseVideo(); }catch(e){}
  const yf=document.getElementById('ytf'); if(yf){ yf.remove(); }
  if(synth){ synth.stop(); synth=null; }
}

/* لحن هادي بيتولّد في المتصفح (بدون ملف) */
function startSynth(){
  const AC=window.AudioContext||window.webkitAudioContext;
  const ctx=new AC();
  const master=ctx.createGain(); master.gain.value=.0; master.connect(ctx.destination);
  const delay=ctx.createDelay(); delay.delayTime.value=.42;
  const fb=ctx.createGain(); fb.gain.value=.32;
  const wet=ctx.createGain(); wet.gain.value=.5;
  delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
  master.gain.linearRampToValueAtTime(.28, ctx.currentTime+2.5);

  // Am - F - C - G  (أربع كوردات، أربعة نوتات لكل واحد)
  const chords=[[220.00,261.63,329.63,440.00],[174.61,220.00,261.63,349.23],
                [130.81,164.81,196.00,261.63],[196.00,246.94,293.66,392.00]];
  let step=0, timer=null;
  const beat=.62;

  function note(freq,t){
    const o=ctx.createOscillator(), g=ctx.createGain();
    o.type='sine'; o.frequency.value=freq;
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(.22,t+.06);
    g.gain.exponentialRampToValueAtTime(.0008,t+2.6);
    o.connect(g); g.connect(master); g.connect(delay);
    o.start(t); o.stop(t+2.8);
  }
  function bar(){
    const t0=ctx.currentTime+.05;
    const ch=chords[step%chords.length];
    ch.forEach((f,i)=>note(f, t0+i*beat));
    note(ch[0]/2, t0);                    // بيس ناعم
    step++;
    timer=setTimeout(bar, ch.length*beat*1000);
  }
  bar();
  synth={ stop(){ clearTimeout(timer); try{ master.gain.linearRampToValueAtTime(0,ctx.currentTime+.4);}catch(e){} setTimeout(()=>ctx.close(),600); } };
}

function showTip(){
  const tip=document.getElementById('tip');
  setTimeout(()=>{ tip.classList.add('on'); },1400);
  setTimeout(hideTip, 5200);
  window.addEventListener('scroll', hideTip, {once:true, passive:true});
}
function hideTip(){ document.getElementById('tip').classList.remove('on'); }

/* ================= قلوب بتقع ================= */
const cv=document.getElementById('hearts');
const cx=cv.getContext('2d');
let W=0,H=0,DPR=1;
const parts=[];
function sizeCanvas(){
  DPR=Math.min(window.devicePixelRatio||1,2);
  W=cv.clientWidth; H=cv.clientHeight;
  cv.width=W*DPR; cv.height=H*DPR; cx.setTransform(DPR,0,0,DPR,0,0);
}
sizeCanvas();
window.addEventListener('resize',()=>{ sizeCanvas(); });

function heartPath(ctx,x,y,s,rot){
  ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s);
  ctx.beginPath();
  ctx.moveTo(0,0);
  ctx.bezierCurveTo(-1,-1.2,-3,-.4,-3,1);
  ctx.bezierCurveTo(-3,2.6,-1,4,0,5.2);
  ctx.bezierCurveTo(1,4,3,2.6,3,1);
  ctx.bezierCurveTo(3,-.4,1,-1.2,0,0);
  ctx.closePath(); ctx.fill(); ctx.restore();
}
function spawn(){
  const s=.9+Math.random()*2.2;
  parts.push({
    x:Math.random()*W, y:H+20, s,
    vy:-(.18+Math.random()*.55)*(s*.9),
    vx:(Math.random()-.5)*.32,
    rot:(Math.random()-.5)*.9, vr:(Math.random()-.5)*.012,
    a:.10+Math.random()*.30, hue:Math.random()>.5?'232,160,168':'246,201,204',
    sway:Math.random()*Math.PI*2, swaySp:.6+Math.random()*.9
  });
}
let lastSpawn=0;
function loop(ts){
  if(!W) sizeCanvas();
  cx.clearRect(0,0,W,H);
  if(ts-lastSpawn>230 && parts.length<34){ spawn(); lastSpawn=ts; }
  for(let i=parts.length-1;i>=0;i--){
    const p=parts[i];
    p.sway+=.012*p.swaySp;
    p.y+=p.vy; p.x+=p.vx+Math.sin(p.sway)*.42; p.rot+=p.vr;
    if(p.y<-40){ parts.splice(i,1); continue; }
    cx.globalAlpha=p.a; cx.fillStyle='rgba('+p.hue+',1)';
    heartPath(cx,p.x,p.y,p.s,p.rot);
  }
  cx.globalAlpha=1;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ================= القلب الكبير ================= */
let taps=0;
document.getElementById('bigHeart').addEventListener('click',()=>{
  taps++; document.getElementById('tapCount').textContent=taps;
  const sp=document.getElementById('surprise');
  if(sp){ sp.classList.remove('show'); void sp.offsetWidth; sp.classList.add('show'); }
  for(let i=0;i<10;i++){
    const s=.9+Math.random()*2;
    parts.push({x:W/2+(Math.random()-.5)*70, y:H*.72, s,
      vy:-(1.1+Math.random()*1.6), vx:(Math.random()-.5)*1.4,
      rot:(Math.random()-.5), vr:(Math.random()-.5)*.05, a:.5+Math.random()*.4,
      hue:'246,201,204', sway:Math.random()*6, swaySp:1.2});
  }
});

/* ================= تشغيل ================= */


/* ================= الإعداد والحفظ والمشاركة ================= */
const $=id=>document.getElementById(id);
function ytId(u){ u=(u||'').trim(); const m=u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/)||u.match(/^([A-Za-z0-9_-]{11})$/); return m?m[1]:''; }
function ytStart(v){ v=String(v||'').trim(); if(!v) return 0;
  const mm=/^(\d{1,2}):(\d{1,2})$/.exec(v); if(mm) return Math.min(3600,(+mm[1])*60+(+mm[2]));
  const n=parseInt(v.replace(/\D/g,''),10); return isFinite(n)?Math.min(3600,Math.max(0,n)):0; }
function spLink(u){ u=String(u||'').trim(); if(!u) return '';
  if(!/^https?:\/\//i.test(u)) u='https://'+u;
  try{ const x=new URL(u);
    if(!/(^|\.)spotify\.com$/.test(x.hostname)&&!/(^|\.)music\.apple\.com$/.test(x.hostname)) return '';
    return x.href;
  }catch(e){ return ''; } }
const setupEl=$('setup');
let items=[]; const MAXP=10;
const DEF_CAPS=['أول مرة','أحلى يوم','ضحكتك','أول خروجة','حاجة بحبها','وكل اللي جاي'];

const IC={
 cam:'<svg viewBox="0 0 24 24"><path d="M4 8h3l1.6-2.2h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/></svg>',
 up:'<svg viewBox="0 0 24 24"><path d="M6 14l6-6 6 6"/></svg>',
 dn:'<svg viewBox="0 0 24 24"><path d="M6 10l6 6 6-6"/></svg>',
 del:'<svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12M10 11v5M14 11v5"/></svg>',
 ht:'<svg viewBox="0 0 24 22"><path d="M12 21C5 15.5 1.5 12 1.5 7.6 1.5 4.5 3.9 2.2 6.9 2.2c2 0 3.8 1.1 5.1 3 1.3-1.9 3.1-3 5.1-3 3 0 5.4 2.3 5.4 5.4 0 4.4-3.5 7.9-10.5 13.4z"/></svg>'};
function buildSlots(){
  const box=$('pslots'); box.innerHTML='';
  items.forEach((it,i)=>{
    const w=document.createElement('div'); w.className='pitem';
    w.innerHTML='<div class="pth">'+(i===0?'<em>الصورة الكبيرة</em>':'')+'</div><div class="pfields"><input type="text" class="pc" maxlength="40" dir="auto" placeholder="كابشن للذكرى"><input type="date" class="pd" aria-label="تاريخ الذكرى"></div><div class="pact"><button type="button" class="u" aria-label="فوق">'+IC.up+'</button><button type="button" class="d" aria-label="تحت">'+IC.dn+'</button><button type="button" class="x" aria-label="مسح الصورة">'+IC.del+'</button></div>';
    const th=w.querySelector('.pth');
    if(it.src){ const im=document.createElement('img'); im.src=it.src; im.alt=''; th.appendChild(im); } else { th.insertAdjacentHTML('afterbegin',IC.ht); }
    const c=w.querySelector('.pc'), d=w.querySelector('.pd');
    c.value=it.caption||''; d.value=it.date||'';
    c.addEventListener('input',()=>{it.caption=c.value;}); d.addEventListener('change',()=>{it.date=d.value;});
    w.querySelector('.u').disabled=(i===0); w.querySelector('.d').disabled=(i===items.length-1);
    w.querySelector('.u').addEventListener('click',()=>{ if(i>0){ [items[i-1],items[i]]=[items[i],items[i-1]]; buildSlots(); } });
    w.querySelector('.d').addEventListener('click',()=>{ if(i<items.length-1){ [items[i+1],items[i]]=[items[i],items[i+1]]; buildSlots(); } });
    w.querySelector('.x').addEventListener('click',()=>{ items.splice(i,1); buildSlots(); });
    box.appendChild(w);
  });
  const add=document.createElement('label'); add.className='addph'+(items.length>=MAXP?' full':'');
  add.innerHTML=IC.cam+'<span>'+(items.length>=MAXP?'وصلت للحد (10 صور)':(items.length?'إضافة صورة':'إضافة أول صورة'))+'</span><input type="file" accept="image/*" multiple>';
  const f=add.querySelector('input');
  f.addEventListener('change',async()=>{
    const fs=[...f.files].slice(0,MAXP-items.length);
    for(const file of fs){ try{ items.push({src:await shrink(file),caption:'',date:''}); }catch(e){ $('setupErr').textContent='الصورة دي مش اتفتحت، جرّب صورة تانية.'; } }
    buildSlots();
  });
  if(items.length>=MAXP) f.disabled=true;
  box.appendChild(add);
}
function shrink(file){
  return new Promise((res,rej)=>{
    const url=URL.createObjectURL(file), img=new Image();
    img.onload=()=>{
      const M=820, r=Math.min(1,M/Math.max(img.width,img.height));
      const w=Math.round(img.width*r), h=Math.round(img.height*r);
      const c=document.createElement('canvas'); c.width=w; c.height=h;
      c.getContext('2d').drawImage(img,0,0,w,h);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg',.72));
    };
    img.onerror=()=>{URL.revokeObjectURL(url);rej();};
    img.src=url;
  });
}
const MONTHS_AR=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function buildDateSelects(){
  const dS=$('fDay'), mS=$('fMonth'), yS=$('fYear');
  if(mS.options.length<=1){
    MONTHS_AR.forEach((n,i)=>{ const o=document.createElement('option'); o.value=String(i+1); o.textContent=n; mS.appendChild(o); });
    const thisYear=new Date().getFullYear();
    for(let y=thisYear+8;y>=1990;y--){ const o=document.createElement('option'); o.value=String(y); o.textContent=String(y); yS.appendChild(o); }
    mS.addEventListener('change',()=>{fillDays();updatePreview();});
    yS.addEventListener('change',()=>{fillDays();updatePreview();});
    dS.addEventListener('change',updatePreview);
  }
  fillDays();
}
function fillDays(){
  const dS=$('fDay'), mS=$('fMonth'), yS=$('fYear');
  const mo=parseInt(mS.value||'1',10), yr=parseInt(yS.value||String(new Date().getFullYear()),10);
  const max=new Date(yr,mo,0).getDate();
  const cur=parseInt(dS.value||'',10);
  if(dS.options.length-1!==max){
    while(dS.options.length>1) dS.remove(1);
    for(let i=1;i<=max;i++){ const o=document.createElement('option'); o.value=String(i); o.textContent=String(i); dS.appendChild(o); }
  }
  if(cur && cur<=max) dS.value=String(cur);
}
function updatePreview(){
  const el=$('dPreview'); if(!el) return;
  if(CM_SEL==='none'){ el.textContent='من غير عداد: مش هيظهر عدّاد في الهدية خالص.'; return; }
  const v=getDateValue();
  if(!v){ el.textContent=(CM_SEL==='left')?'اختار التاريخ اللي فاضل عليه عشان تشوف شكل العداد.':'اختار اليوم والشهر والسنة عشان تشوف شكل العداد.'; return; }
  const fmt=new Date(v+'T00:00:00').toLocaleDateString('ar-EG-u-nu-latn',{day:'numeric',month:'long',year:'numeric'});
  if(CM_SEL==='left'){
    const l=leftBreakdown(v+'T00:00:00');
    el.innerHTML = (l.d*86400+l.h*3600+l.mi*60+l.se)>0
      ? ('العداد هيفضل ينقص لحد <b>'+fmt+'</b>، وفاضل دلوقتي <b>'+l.d+' يوم · '+l.h+' ساعة · '+l.mi+' دقيقة</b>')
      : ('التاريخ <b>'+fmt+'</b> عدّى خلاص، اختار تاريخ في المستقبل.');
    return;
  }
  const t=breakdown(v+'T00:00:00');
  el.innerHTML='العداد هيبدأ من <b>'+fmt+'</b> وهيظهر: <b>'+t.y+' سنة · '+t.mo+' شهر · '+t.d+' يوم</b> + الساعة والدقيقة والثانية';
}

/* ---------- وضع العداد في الإعداد ---------- */
let CM_SEL='', CM_TOUCHED=false;
function todayISO(){ const n=new Date(), p=x=>String(x).padStart(2,'0'); return n.getFullYear()+'-'+p(n.getMonth()+1)+'-'+p(n.getDate()); }
function cmDefaultFor(world, th){
  const k=String(world||'').toLowerCase()||String(th||'').toLowerCase();
  if(!k) return 'since';
  if(/love|hob|valentin|roman/.test(k)) return 'since';      /* عيد الحب / الرومانسي / مولود */
  if(/mother|mama|mom|eid-el-om|(^|-)om(-|$)/.test(k)) return 'none';  /* عيد الأم */
  if(/eid|fitr|adha/.test(k)) return 'left';                 /* عيد الفطر / الأضحى */
  if(/ramadan|ramdan|kareem/.test(k)) return 'left';         /* رمضان */
  if(/grad|takhar/.test(k)) return 'none';                   /* تخرج */
  return 'since';
}
function ensureDate(){
  try{
    if(getDateValue()) return;
    const n=new Date();
    $('fYear').value=String(n.getFullYear());
    $('fMonth').value=String(n.getMonth()+1);
    fillDays();
    $('fDay').value=String(n.getDate());
  }catch(e){}
}
const CM_LS='giftsite_cm_v1';
function cmLoad(){ try{ const o=JSON.parse(localStorage.getItem(CM_LS)||'null'); return (o&&(o.cm==='left'||o.cm==='none'||o.cm==='since'))?o:null; }catch(e){ return null; } }
function cmSave(){ try{ localStorage.setItem(CM_LS,JSON.stringify({cm:CM_SEL,t:CM_TOUCHED?1:0})); }catch(e){} }
function draftAlive(){ try{ const o=JSON.parse(localStorage.getItem('giftsite_draft_v1')||'null'); return !!(o&&(o.to||o.letter)); }catch(e){ return false; } }
function cmWorld(){
  try{ const a=document.documentElement.getAttribute('data-world'); if(a) return a; }catch(e){}
  try{ return (window.Worlds&&Worlds.payload)?(Worlds.payload().world||''):''; }catch(e){ return ''; }
}
function cmTheme(){ try{ return (window.SeasonTheme&&SeasonTheme.active)||''; }catch(e){ return ''; } }
function paintCM(){
  const row=document.getElementById('cmRow'); if(!row) return;
  Array.prototype.forEach.call(row.querySelectorAll('.cmbtn'),function(b){ b.classList.toggle('sel', b.getAttribute('data-cm')===CM_SEL); });
  const lbl=document.querySelector('label[for="fDay"]'), OC=occFor(cmWorld());
  if(lbl) lbl.textContent=(CM_SEL==='left')?OC.dateLblLeft:OC.dateLbl;
  try{ updatePreview(); }catch(e){}
}
function setCM(m, touched){
  CM_SEL=(m==='left'||m==='none')?m:'since';
  if(touched) CM_TOUCHED=true;
  setCounterMode(CM_SEL);
  if(CM_SEL==='none') ensureDate();
  cmSave();
  paintCM();
}
(function(){
  const row=document.getElementById('cmRow'); if(!row) return;
  row.addEventListener('click',function(e){
    const b=e.target&&e.target.closest?e.target.closest('.cmbtn'):null;
    if(!b) return;
    setCM(b.getAttribute('data-cm'),true);
  });
  /* لو المرسل غيّر العالم ومختارش وضع بنفسه، الوضع الافتراضي بيتبع العالم */
  try{
    new MutationObserver(function(){
      if(CM_TOUCHED) return;
      const d=cmDefaultFor(cmWorld(),cmTheme());
      if(d!==CM_SEL){ setCM(d,false); }
    }).observe(document.documentElement,{attributes:true,attributeFilter:['data-world']});
  }catch(e){}
})();
/* ---------- كلام المناسبة في الإعداد: بيتبع العالم من غير ما يمسح اللي اتكتب ---------- */
var LAST_SINCE='من يوم';
function applyOcc(){
  var C=occFor(cmWorld());
  var tx=function(id,v){ var e=document.getElementById(id); if(e&&v&&e.textContent!==v) e.textContent=v; };
  var ph=function(id,v){ var e=document.getElementById(id); if(e&&v&&e.placeholder!==v) e.placeholder=v; };
  var tx2=function(sel,v){ var e=document.querySelector(sel); if(e&&v&&e.textContent!==v) e.textContent=v; };
  tx('lblTo',C.to); ph('fTo',C.toPh);
  tx('lblLetter',C.letter); ph('fLetter',C.letterPh);
  tx('lblSurprise',C.surpriseLbl); ph('fSurprise',C.surprisePh); tx('surpriseNote',C.surpriseNote);
  tx('lblPhotos',C.photos); tx('leadline',C.lead); ph('fOutro',C.outro);
  tx2('#setup .brandtag',C.brand);
  var st=document.getElementById('starters');
  if(st&&C.starters&&C.starters.length){
    var btns=st.querySelectorAll('button[data-line]');
    if(btns.length!==C.starters.length||(btns[0]&&btns[0].getAttribute('data-line')!==C.starters[0][1])){
      while(btns.length){ btns[0].parentNode.removeChild(btns[0]); btns=st.querySelectorAll('button[data-line]'); }
      C.starters.forEach(function(p){
        var b=document.createElement('button'); b.type='button';
        b.setAttribute('data-line',p[1]); b.textContent=p[0]; st.appendChild(b);
      });
    }
  }
  var fs=document.getElementById('fSince');
  if(fs){ var v=String(fs.value||'').trim(); if(!v||v===LAST_SINCE){ if(fs.value!==C.since){ fs.value=C.since; try{ fs.dispatchEvent(new Event('input',{bubbles:true})); }catch(e){} } } }
  LAST_SINCE=C.since;
  /* كلام المعاينة الحية + رسايل الخطوات بتقرا من SeasonTheme.w */
  try{ if(window.SeasonTheme) window.SeasonTheme.w={lbl:C.to,ph:C.toPh,prev:C.preview,err:C.toErr}; }catch(e){}
  try{
    var pv=document.querySelector('.up-lv .to');
    if(pv){ var tov=(document.getElementById('fTo')||{}).value||''; pv.textContent=tov?('إلى '+tov.trim()):C.preview; }
  }catch(e){}
  try{ paintCM(); }catch(e){}
}
(function(){
  function run(){ try{ applyOcc(); }catch(e){} }
  try{ new MutationObserver(run).observe(document.documentElement,{attributes:true,attributeFilter:['data-world']}); }catch(e){}
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run); else run();
  window.addEventListener('load',run);
})();
function setDateValue(iso){
  buildDateSelects();
  const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(iso||'');
  if(!m){ return; }
  $('fYear').value=m[1]; $('fMonth').value=String(parseInt(m[2],10)); fillDays();
  $('fDay').value=String(parseInt(m[3],10));
  updatePreview();
}
function getDateValue(){
  const d=$('fDay').value, m=$('fMonth').value, y=$('fYear').value;
  if(!d||!m||!y) return '';
  const p=n=>String(n).padStart(2,'0');
  return y+'-'+p(m)+'-'+p(d);
}
function showErr(m){
  const e=$('setupErr'); e.textContent=m;
  try{ e.scrollIntoView({behavior:'smooth',block:'center'}); }catch(_){}
  return m;
}
function fillForm(d){
  CM_TOUCHED=!!d.cm; setCM(d.cm||cmDefaultFor(d.w||'', d.th||''));
  $('fTo').value=d.herName||''; $('fFrom').value=(d.sigName||'');
  $('fHint').value=d.hint||''; setDateValue(d.startDate||'');
  $('fSince').value=d.sinceLabel||'من يوم'; $('fLetter').value=(d.letter||[]).join('\n');
  $('fOutro').value=d.outroText||''; $('fSurprise').value=d.surprise||''; $('fSong').value=d.yt?('https://youtu.be/'+d.yt):''; if($('fStart')) $('fStart').value=d.yst?String(d.yst):''; if($('fSp')) $('fSp').value=d.sp||''; try{ if(window.Places&&d.places&&d.places.length) Places.set(d.places); }catch(_){}
  try{ $('fFuture').value=(d.fe&&d.fe.t)||''; $('fFutureD').value=(d.fe&&d.fe.d)||''; }catch(_){}
  items=(d.photos||[]).slice(0,MAXP).map(p=>({src:p.src||'',caption:p.caption||'',date:p.date||''}));
  try{ if(window.Scenes) Scenes.set(d.sc||''); }catch(_){}
}
function showSetup(edit){
  setupEl.classList.add('show'); lockEl.classList.add('hidden');
  buildDateSelects();
  if(!CM_TOUCHED){
    const sv=draftAlive()?cmLoad():null;
    setCM(sv?sv.cm:cmDefaultFor(cmWorld(), cmTheme()), sv?!!sv.t:false);
  }
  updatePreview();
  buildSlots();
  if(edit) $('cancelEdit').style.display='block';
  window.scrollTo(0,0);
}
$('saveBtn').addEventListener('click',()=>{
  const err=$('setupErr'); err.textContent='';
  const to=$('fTo').value.trim(), from=$('fFrom').value.trim(), pw=$('fPw').value.replace(/\D/g,''),
        date=getDateValue(), letter=$('fLetter').value.split('\n').map(x=>x.trim()).filter(Boolean);
  const editing=MODE==='own' && !!localStorage.getItem(LS_KEY);
  const old=editing?JSON.parse(localStorage.getItem(LS_KEY)):null;
  const OC=occFor((function(){try{return window.Worlds?Worlds.payload().world:'';}catch(_){return '';}})());
  if(!to) return showErr(OC.toErr);
  if(!from) return showErr('اكتب اسمك.');
  /* الباسورد اختياري: من 4 لـ 6 أرقام لو اتكتب، أو الخانة فاضية = هدية بتفتح على طول. */
  if(pw.length && (pw.length<4 || pw.length>6)) return showErr('الباسورد من 4 لـ 6 أرقام، أو سيب الخانة فاضية لو مش عايز باسورد.');
  const keepPw = !pw && editing && !!(old&&old.pwh);   /* تعديل هدية ليها باسورد وسايب الخانة فاضية = الباسورد زي ما هو */
  { const hV=$('fHint').value.trim(); if(pw && hV && hV.replace(/\D/g,'').indexOf(pw)>=0) return showErr('التلميح فيه الباسورد نفسه. خليه تلميح من غير الأرقام.'); }
  if(!date && CM_SEL!=='none') return showErr('اختار يوم وشهر وسنة العداد.');
  if(!letter.length) return showErr('اكتب الرسالة.');
  const photos=items.filter(it=>it.src||it.caption).map(it=>({src:it.src||'',caption:it.caption||'',date:it.date||''}));
  const d={
    pwh: pw? hashPw(pw) : (keepPw? old.pwh : ''), pwlen: pw? pw.length : (keepPw? (old.pwlen||0) : 0),
    hint:$('fHint').value.trim(), herName:to, fromLine:'من '+from, sigName:from,
    startDate:(date||todayISO())+'T00:00:00', sinceLabel:$('fSince').value.trim()||OC.since,
    cm:CM_SEL||'since',
    letter, photos, outroText:$('fOutro').value.trim()||OC.outro, surprise:$('fSurprise').value.trim()||OC.surprise, yt:ytId($('fSong').value), yst:ytStart($('fStart')?$('fStart').value:''), sp:spLink($('fSp')?$('fSp').value:''),
    th:(window.SeasonTheme&&window.SeasonTheme.active)||'default',
    w:(function(){try{return window.Worlds?Worlds.payload().world:'';}catch(_){return '';}})(),
    pal:(function(){try{return window.Worlds?Worlds.payload().pal:'';}catch(_){return '';}})(),
    sc:(function(){try{return window.Scenes?Scenes.payload():'';}catch(_){return '';}})(),
    places:(function(){try{return (window.Places&&Places.picked)?Places.picked().slice(0,3):[];}catch(_){return [];}})(),
    fe:(function(){try{var ft=$('fFuture').value.trim(),fd=$('fFutureD').value;return (ft&&fd)?{t:ft,d:fd}:null;}catch(_){return null;}})()
  };
  const effPw = pw || (keepPw ? (localStorage.getItem(LS_KEY+'_pw')||'') : '');
  try{
    if(pw) localStorage.setItem(LS_KEY+'_pw',pw);
    else if(!effPw) localStorage.removeItem(LS_KEY+'_pw');
    localStorage.setItem(LS_KEY,JSON.stringify(d));
  }
  catch(e){ return showErr('الصور كبيرة على الموبايل. شيل صورة أو اتنين وجرّب تاني.'); }
  history.replaceState(null,'',location.pathname);
  try{ myGiftRecord({ id: MYG_CUR, name: to, date: date, pw: effPw }); }catch(e){}
  CFG=normalize(d); MODE='own'; SHARED=false; setupEl.classList.remove('show');
  try{ window.__hbCfg=CFG; if(window.Places&&CFG.places&&CFG.places.length) Places.show(CFG.places); }catch(_){}
  try{ if(window.Scenes) Scenes.apply(CFG.sc); }catch(_){}
  try{ setTimeout(function(){ if(MODE==='own') refreshShare(); }, 60); }catch(e){}
  if(unlocked) startSite(); else if(!CFG.pwh) unlock(); else initLock(); window.scrollTo(0,0);  /* هدية من غير باسورد: تفتح على طول زي اللينك المنشور */
});
$('cancelEdit').addEventListener('click',()=>{ setupEl.classList.remove('show'); window.scrollTo(0,0); });

/* ================= بدايات جاهزة للرسالة ================= */
(function(){
  var box=$('starters'); if(!box) return;
  box.addEventListener('click',function(e){
    var b=e.target&&e.target.closest?e.target.closest('button[data-line]'):null;
    if(!b) return;
    var ta=$('fLetter'), line=b.getAttribute('data-line')||'';
    if(!ta||!line) return;
    var v=String(ta.value||'').replace(/\s+$/,'');
    ta.value=(v? v+'\n':'')+line;
    try{ ta.focus(); ta.setSelectionRange(ta.value.length,ta.value.length); }catch(_){}
    try{ ta.dispatchEvent(new Event('input',{bubbles:true})); }catch(_){}
  });
})();

function b64enc(o){ return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
function b64dec(t){ t=t.replace(/-/g,'+').replace(/_/g,'/'); while(t.length%4) t+='='; return JSON.parse(decodeURIComponent(escape(atob(t)))); }

/* ================= لينك قصير: الهدية بتتحفظ مشفرة في مخزن مجاني، واللينك بيبقى id صغير ================= */
const FS_BASE='https://firestore.googleapis.com/v1/projects/hekayet-hobna/databases/(default)/documents/g';
const OPEN_ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
const OPEN_MAP=(function(){ const m={}; for(let i=0;i<OPEN_ALPHA.length;i++) m[OPEN_ALPHA[i]]=OPEN_ALPHA[(i+17)%OPEN_ALPHA.length]; return m; })();
function openIdFor(id){ id=String(id||''); let s=''; for(let i=0;i<id.length;i++){ const ch=OPEN_MAP[id[i]]; s+=ch||OPEN_ALPHA[(i*7+11)%OPEN_ALPHA.length]; } return s; }
function fsId(){ const a=new Uint8Array(24); crypto.getRandomValues(a); const c='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'; let s=''; for(let i=0;i<a.length;i++) s+=c[a[i]%c.length]; return s; }
const STORES=[
  { tag:'f', max:190000,
    put:async t=>{
      const id=fsId();
      const r=await fetch(FS_BASE+'?documentId='+id,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:{t:{stringValue:t}}})});
      if(!r.ok) throw new Error('fs'+r.status);
      return id;
    },
    get:async id=>{
      const t=await fetchText(FS_BASE+'/'+encodeURIComponent(id));
      try{ const j=JSON.parse(t); return (j&&j.fields&&j.fields.t&&j.fields.t.stringValue)||''; }catch(e){ return ''; }
    } }
];
let SHORT_MAX=190000;   // سقف حجم الهدية المشفرة — قواعد Firestore بترفض t.size() >= 200000
const HARD_CAP=190000;  // أقصى سقف مسموح، أي سكربت تاني ميرفعوش

function u8b64(b){ let s=''; const a=new Uint8Array(b); for(let i=0;i<a.length;i++) s+=String.fromCharCode(a[i]); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
function b64u8(t){ t=String(t||'').replace(/-/g,'+').replace(/_/g,'/'); while(t.length%4) t+='='; const bin=atob(t); const a=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) a[i]=bin.charCodeAt(i); return a; }

async function pipeBytes(u8,ts){ const w=ts.writable.getWriter(); w.write(u8); w.close(); return new Uint8Array(await new Response(ts.readable).arrayBuffer()); }
async function sealPayload(obj){
  if(!(window.crypto&&crypto.subtle)) throw new Error('nocrypto');
  const key=await crypto.subtle.generateKey({name:'AES-GCM',length:128},true,['encrypt','decrypt']);
  const iv=crypto.getRandomValues(new Uint8Array(12));
  let data=new TextEncoder().encode(JSON.stringify(obj)), tag='e2:';
  if(!window.CompressionStream) throw new Error('nocompress');
  data=await pipeBytes(data,new CompressionStream('deflate-raw'));
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},key,data));
  const raw=new Uint8Array(await crypto.subtle.exportKey('raw',key));
  const all=new Uint8Array(iv.length+ct.length); all.set(iv,0); all.set(ct,iv.length);
  return {key:u8b64(raw), body:tag+u8b64(all)};
}
async function openPayload(keyStr, text){
  if(!(window.crypto&&crypto.subtle)) throw new Error('nocrypto');
  const key=await crypto.subtle.importKey('raw',b64u8(keyStr),{name:'AES-GCM'},false,['decrypt']);
  const zipped=/^e2:/.test(String(text).trim());
  const all=b64u8(String(text).trim().replace(/^e[12]:/,'').replace(/\s+/g,''));
  const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:all.slice(0,12)},key,all.slice(12));
  let bytes=new Uint8Array(pt);
  if(zipped){ if(!window.DecompressionStream) throw new Error('nocrypto'); bytes=await pipeBytes(bytes,new DecompressionStream('deflate-raw')); }
  return JSON.parse(new TextDecoder().decode(bytes));
}

/* ---------- قراءة من المخازن: بالتوازي، وبأول نسخة سليمة ---------- */
async function fetchText(url,opts,ms){
  const o=Object.assign({},opts||{});
  let ctl=null, timer=null;
  if(window.AbortController){ ctl=new AbortController(); o.signal=ctl.signal; }
  timer=setTimeout(function(){ try{ if(ctl) ctl.abort(); }catch(e){} }, ms||30000);
  try{
    const r=await fetch(url,o);
    if(!r.ok) throw new Error('h'+r.status);
    return await r.text();
  } finally { clearTimeout(timer); }
}
function looksPayloadText(t){
  t=String(t||'').trim();
  if(!t) return false;
  if(/^(e1:|e2:|g1:)/.test(t)) return true;
  return /^[A-Za-z0-9+/=_-]{40,}$/.test(t);
}
function readStores(pairs){
  return new Promise(function(res,rej){
    let pending=0, done=false, lastErr=null;
    const list=(pairs||[]).filter(function(p){ return p&&p[0]&&p[1]; });
    if(!list.length) return rej(new Error('nopairs'));
    list.forEach(function(pr){
      const st=STORES.filter(function(x){ return x.tag===pr[0]; })[0];
      if(!st) return;
      pending++;
      st.get(pr[1]).then(function(t){
        if(done) return;
        if(!looksPayloadText(t)) throw new Error('badtext');
        done=true; res(String(t).trim());
      }).catch(function(e){
        lastErr=e; pending--;
        if(pending<=0&&!done) rej(lastErr||new Error('notfound'));
      });
    });
    if(!pending) rej(lastErr||new Error('notfound'));
  });
}

/* ---------- اللينك الجديد: ?s=h1_xxxx (حروف وأرقام بس، من غير نقط ولا #) ---------- */
function shareBase(){
  try{ return location.origin+location.pathname.replace(/[^\/]*$/,''); }
  catch(e){ return location.origin+'/'; }
}
function tokenEncode(o){
  const s=JSON.stringify(o);
  return 'h1_'+btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function tokenDecode(t){
  t=String(t||'').replace(/^h1_/,'').replace(/-/g,'+').replace(/_/g,'/');
  while(t.length%4) t+='=';
  const o=JSON.parse(decodeURIComponent(escape(atob(t))));
  if(!o||typeof o!=='object'||!o.p) throw new Error('badtoken');
  return {v:o.v||0, m:o.m||'e', k:o.k||'', o:String(o.o||''), p:(o.p||[]).map(function(x){ return [String(x[0]),String(x[1])]; })};
}
/* ---------- اللينك الأقصر: k1_ — حزمة بايتات بدل JSON جوه base64 ----------
   نفس المعلومة (مفتاح الهدية + مكانها) بتيجي 38 بايت بدل ~150 حرف.
   اللينكات القديمة (h1_) بتفضل شغالة زي ما هي، والفك هنا بيقرا الجديد بس. */
const K1_ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
const K1_TAGS=['f'];
function pack6(s){                      /* حروف معرّف الهدية (6 بت للحرف) → بايتات */
  s=String(s||'');
  const out=new Uint8Array(Math.ceil(s.length*6/8));
  let acc=0,bits=0,oi=0;
  for(let i=0;i<s.length;i++){
    let v=K1_ALPHA.indexOf(s[i]); if(v<0) v=0;
    acc=((acc<<6)|v)&0xFFFFFF; bits+=6;
    if(bits>=8){ bits-=8; out[oi++]=(acc>>bits)&255; }
  }
  if(bits>0) out[oi++]=(acc<<(8-bits))&255;
  return out.slice(0,oi);
}
function unpack6(bytes,n){              /* بايتات → حروف المعرّف */
  let s='',acc=0,bits=0;
  for(let i=0;i<bytes.length;i++){
    acc=((acc<<8)|bytes[i])&0xFFFFFF; bits+=8;
    while(bits>=6&&s.length<n){ bits-=6; const v=(acc>>bits)&63; s+=K1_ALPHA[v<55?v:0]; }
    if(s.length>=n) break;
  }
  return s;
}
function tokenEncodeShort(o){
  const pairs=(o.p||[]).map(function(x){ return [String(x[0]),String(x[1])]; });
  const oid=String(o.o||'');
  const key=b64u8(o.k);
  if(key.length!==16) throw new Error('badkey');
  for(let i=0;i<pairs.length;i++){ if(pairs[i][1].length!==24) throw new Error('badid'); }
  if(oid&&oid.length!==24) throw new Error('badoid');
  const b=new Uint8Array(2+key.length+1+pairs.length*19+(oid?18:0));
  let i=0;
  b[i++]=1;                              /* نسخة الصيغة */
  b[i++]=(oid?1:0);                      /* علامات */
  b.set(key,i); i+=key.length;
  b[i++]=pairs.length;
  pairs.forEach(function(pr){
    const t=K1_TAGS.indexOf(pr[0]); b[i++]=(t<0?0:t);
    b.set(pack6(pr[1]),i); i+=18;
  });
  if(oid){ b.set(pack6(oid),i); i+=18; }
  return 'k1_'+u8b64(b.slice(0,i));
}
function tokenDecodeShort(t){
  const b=b64u8(String(t||'').replace(/^k1_/,''));
  if(b.length<4) throw new Error('badtoken');
  let i=0;
  if(b[i++]!==1) throw new Error('badtoken');
  const flags=b[i++];
  const key=b.slice(i,i+16); i+=16;
  if(key.length!==16) throw new Error('badtoken');
  const n=b[i++], pairs=[];
  if(!n) throw new Error('nopairs');
  for(let k=0;k<n;k++){
    if(i+19>b.length) throw new Error('badtoken');
    const tag=K1_TAGS[b[i++]]||'f';
    pairs.push([tag,unpack6(b.slice(i,i+18),24)]); i+=18;
  }
  let oid='';
  if(flags&1){ oid=unpack6(b.slice(i,i+18),24); }
  return {v:4, m:'e', k:u8b64(key), o:oid, p:pairs};
}

function tiny(src,M,q){
  return new Promise(res=>{ if(!src) return res('');
    const im=new Image(); im.onload=()=>{ const r=Math.min(1,M/Math.max(im.width,im.height));
      const c=document.createElement('canvas'); c.width=Math.max(1,Math.round(im.width*r)); c.height=Math.max(1,Math.round(im.height*r));
      const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(im,0,0,c.width,c.height);
      let out=''; try{ out=c.toDataURL('image/jpeg',q); }catch(e){}
      res(out); };
    im.onerror=()=>res(''); im.src=src; });
}
async function payloadFor(withPh,M,q){
  const d=Object.assign({},CFG); delete d.song;
  d.yt=CFG.yt||'';
  d.photos=await Promise.all((CFG.photos||[]).map(async (p,i)=>({src: withPh? await tiny(p.src, i===0?Math.round(M*1.3):M, q):'', caption:p.caption||'', date:p.date||''})));
  return d;
}
const PHOTO_STEPS=[[640,.6],[600,.58],[560,.56],[520,.54],[480,.52],[440,.5],[400,.46],[360,.44],[320,.4],[280,.38],[240,.5],[200,.42],[170,.35]];

async function shortLink(withPh){
  let sealed=null, lastErr=null, startStep=0;
  const cap=Math.min(SHORT_MAX,HARD_CAP);
  for(let attempt=0; attempt<3; attempt++){
    let fits=false;
    for(let i=startStep;i<PHOTO_STEPS.length;i++){
      const d=await payloadFor(withPh,PHOTO_STEPS[i][0],PHOTO_STEPS[i][1]);
      sealed=await sealPayload(d);
      startStep=i;
      if(sealed.body.length<=cap){ fits=true; break; }
    }
    if(!fits){ const e=new Error('toobig'); e.size=true; throw e; }
    const pairs=[];
    lastErr=null;
    for(let i=0;i<STORES.length;i++){
      const st=STORES[i];
      if(sealed.body.length>st.max) continue;
      try{ pairs.push([st.tag, await st.put(sealed.body)]); }catch(e){ lastErr=e; }
    }
    if(pairs.length){
      if(!__IS_TEST && !window.__gcounted){ window.__gcounted=1; try{ fetch('https://firestore.googleapis.com/v1/projects/hekayet-hobna/databases/(default)/documents:commit',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,body:JSON.stringify({writes:[{transform:{document:'projects/hekayet-hobna/databases/(default)/documents/gstat/count',fieldTransforms:[{fieldPath:'n',increment:{integerValue:'1'}}]}}]})}).catch(function(){}); }catch(e){} }
      const gid=String((pairs[0]&&pairs[0][1])||'');
      const oid=(gid&&!__IS_TEST)?openIdFor(gid):'';
      try{ if(oid){ localStorage.setItem(LS_KEY+'_oid',oid); localStorage.setItem(LS_KEY+'_oidname',(CFG&&CFG.herName)||''); localStorage.setItem(LS_KEY+'_oidat',String(Date.now())); } }catch(e){}
      let tok;
      try{ tok=tokenEncodeShort({k:sealed.key,p:pairs,o:oid}); }
      catch(e){ tok=tokenEncode({v:4,m:'e',k:sealed.key,p:pairs,o:oid}); }
      return {url:shareBase()+'?s='+tok, size:sealed.body.length, stores:pairs.length};
    }
    const msg=String((lastErr&&lastErr.message)||'');
    if(!/fs40[0-9]/.test(msg)) break;
    startStep++;
    if(startStep>=PHOTO_STEPS.length) break;
  }
  const err=lastErr||new Error('nostore');
  if(/fs40[0-9]/.test(String(err.message||''))) err.size=true;
  throw err;
}

let shareSeq=0;
async function refreshShare(){
  const seq=++shareSeq, withPh=$('withPhotos').checked;
  const inp=$('shareUrl'), info=$('shareInfo'), pw=localStorage.getItem(LS_KEY+'_pw');
  const pwEl=$('pwVal'), cpw=$('copyPwBtn');
  if(pwEl) pwEl.textContent=pw||'••••';
  if(cpw) cpw.style.display=pw?'':'none';
  const sm=$('shareModal');
  if(sm) sm.classList.toggle('nopw',!pw);
  inp.value=''; setShareOk(false); $('shareRetry').style.display='none'; info.textContent='بنجهز اللينك…';
  try{
    const r=await shortLink(withPh);
    if(seq!==shareSeq) return false;
    inp.value=r.url; setShareOk(true); try{ var rb=$('remindBox'); if(rb&&!rb.hasAttribute('hidden')) paintRemind(); }catch(_){}
    try{ if(MODE==='own'){ if(!MYG_CUR) myGiftRecord({ name: (CFG&&CFG.herName)||'', date: String((CFG&&CFG.startDate)||'').slice(0,10), pw: pwNow() }); myGiftRecord({ id: MYG_CUR, link: r.url }); } }catch(_){}
    info.textContent='لينك قصير للواتساب • طوله '+r.url.length+' حرف';
    return true;
  }catch(e){
    if(seq!==shareSeq) return false;
    inp.value=''; setShareOk(false);
    info.textContent=(e&&e.size)
      ? 'الهدية كبيرة على التخزين. قلّل عدد الصور أو جرّب صور أصغر.'
      : 'مش عارفين نحفظ الهدية دلوقتي. جرّب تاني بعد شوية.';
    $('shareRetry').style.display='block';
    return false;
  }
}
function setShareOk(ok){
  $('copyBtn').style.display=ok?'':'none';
  $('nativeShare').style.visibility=ok?'':'hidden';
  if(ok) $('shareRetry').style.display='none';
}
$('shareRetry').addEventListener('click',refreshShare);
$('withPhotos').addEventListener('change',refreshShare);
function shareToast(msg){
  let t=document.getElementById('shareToast');
  if(!t){
    t=document.createElement('div'); t.id='shareToast';
    t.style.cssText='position:fixed;left:50%;bottom:22px;transform:translateX(-50%);max-width:92vw;background:#3a2140;color:#fff;border:1px solid rgba(255,190,150,.55);border-radius:14px;padding:12px 16px;font:600 14px/1.7 system-ui,Segoe UI,Tahoma,sans-serif;z-index:99999;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.4);direction:rtl';
    document.body.appendChild(t);
  }
  t.textContent=msg||''; t.style.display='block';
  clearTimeout(t._h); t._h=setTimeout(function(){ t.style.display='none'; },7000);
}
$('shareBtn').addEventListener('click',async ()=>{
  const b=$('shareBtn'); if(b.dataset.busy) return;
  b.dataset.busy='1'; const oldTxt=b.textContent; b.textContent='بنجهز اللينك…';
  const ok=await refreshShare();
  b.dataset.busy=''; b.textContent=oldTxt;
  if(ok){ $('shareModal').classList.add('show'); if(navigator.share) $('nativeShare').style.display='block'; }
  else { shareToast($('shareInfo').textContent); }
});
$('nativeShare').addEventListener('click',()=>{ navigator.share({title:'باسورد الحب',url:$('shareUrl').value}).catch(()=>{}); });
$('copyBtn').addEventListener('click',async()=>{
  const inp=$('shareUrl');
  try{ await navigator.clipboard.writeText(inp.value); }catch(e){ inp.select(); inp.setSelectionRange(0,99999); document.execCommand('copy'); }
  $('copyBtn').textContent='اتنسخ ✓'; setTimeout(()=>$('copyBtn').textContent='انسخ اللينك',1800);
});

/* ================= «هداياي»: قائمة محلية بالهدايا اللي عملتها ================= */
const MYG_KEY = 'hb_mygifts', MYG_CUR_KEY = 'hb_mygcur';
let MYG_CUR = (function(){ try{ return localStorage.getItem(MYG_CUR_KEY) || ''; }catch(e){ return ''; } })();
function myGiftsLoad(){
  try{ const a = JSON.parse(localStorage.getItem(MYG_KEY) || '[]'); return Array.isArray(a) ? a.filter(x => x && typeof x === 'object' && x.id) : []; }
  catch(e){ return []; }
}
function myGiftsSave(a){ try{ localStorage.setItem(MYG_KEY, JSON.stringify(a.slice(0, 80))); }catch(e){} }
function myGiftSetCur(id){ MYG_CUR = id || ''; try{ localStorage.setItem(MYG_CUR_KEY, MYG_CUR); }catch(e){} }
function myGiftRecord(patch){
  patch = patch || {};
  const list = myGiftsLoad();
  let id = patch.id || MYG_CUR || '';
  let i = id ? list.findIndex(x => x.id === id) : -1;
  if (i < 0) {
    id = 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    list.unshift({ id: id, name: '', date: '', link: '', pw: '', at: Date.now() });
    i = 0; myGiftSetCur(id);
  }
  const e = list[i];
  if (patch.name !== undefined && String(patch.name).trim()) e.name = String(patch.name).trim().slice(0, 40);
  if (patch.date !== undefined && patch.date) e.date = String(patch.date).slice(0, 10);
  if (patch.pw !== undefined && patch.pw) e.pw = String(patch.pw).replace(/\D/g, '').slice(0, 8);
  if (patch.link !== undefined && patch.link) e.link = String(patch.link);
  e.at = Date.now();
  myGiftsSave(list);
  return e.id;
}
function mgEsc(v){
  return String(v == null ? '' : v).replace(/[&<>"']/g, function(c){
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
const MG_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function mgDate(ymd){
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || ''));
  if (!m) return '';
  const d = +m[3], mo = +m[2], y = +m[1];
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return '';
  const f = n => Number(n).toLocaleString('ar-EG', { useGrouping: false });
  return f(d) + ' ' + MG_MONTHS[mo - 1] + ' ' + f(y);
}
function paintMyGifts(){
  const box = document.getElementById('myGiftsList'); if (!box) return;
  const list = myGiftsLoad();
  if (!list.length) {
    box.innerHTML = '<div class="gempty">لسه مفيش هدايا متسجلة.<br>أول ما تعمل هدية وتفتح «ابعت الهدية»، هتلاقيها هنا بلينكها وباسوردها.</div>';
    return;
  }
  box.innerHTML = list.map(function(e){
    const dt = mgDate(e.date);
    return '<div class="gcard">' +
      '<div class="gnm">' + mgEsc(e.name || 'هدية') + '</div>' +
      (dt ? '<div class="gdt">' + mgEsc(dt) + '</div>' : '') +
      (e.link
        ? '<div class="glnk">' + mgEsc(e.link) + '</div>' +
          '<div class="gbtn">' +
            '<button type="button" data-act="copy-link" data-id="' + mgEsc(e.id) + '">انسخ اللينك</button>' +
            '<a href="' + mgEsc(e.link) + '" target="_blank" rel="noopener">افتح الهدية</a>' +
          '</div>'
        : '<div class="gwarn">اللينك لسه مش متجهز. افتح الهدية واضغط «ابعت الهدية» وهو بيتجهز ويتسجل هنا لوحده.</div>') +
      (e.pw
        ? '<div class="gpw">' + mgEsc(e.pw) + '</div>' +
          '<div class="gbtn"><button type="button" data-act="copy-pw" data-id="' + mgEsc(e.id) + '">انسخ الباسورد</button></div>'
        : '') +
      '<div class="gbtn"><button type="button" class="del" data-act="del" data-id="' + mgEsc(e.id) + '">امسح من القائمة</button></div>' +
    '</div>';
  }).join('');
}
function openMyGifts(){
  paintMyGifts();
  const m = document.getElementById('myGiftsModal');
  if (m) m.classList.add('show');
  try{ document.body.style.overflow = 'hidden'; }catch(e){}
}
function closeMyGifts(){
  const m = document.getElementById('myGiftsModal');
  if (m) m.classList.remove('show');
  try{ document.body.style.overflow = ''; }catch(e){}
}
(function(){
  const btn = document.getElementById('myGiftsBtn');
  if (btn) btn.addEventListener('click', function(ev){ ev.preventDefault(); openMyGifts(); });
  const fs2 = document.getElementById('myGiftsFromShare');
  if (fs2) fs2.addEventListener('click', function(){ var sm = document.getElementById('shareModal'); if (sm) sm.classList.remove('show'); openMyGifts(); });
  const cl = document.getElementById('closeMyGifts');
  if (cl) cl.addEventListener('click', closeMyGifts);
  const m = document.getElementById('myGiftsModal');
  if (m) m.addEventListener('click', function(ev){ if (ev.target === m) closeMyGifts(); });
  const box = document.getElementById('myGiftsList');
  if (box) box.addEventListener('click', function(ev){
    const b = ev.target && ev.target.closest ? ev.target.closest('button[data-act]') : null;
    if (!b) return;
    const id = b.getAttribute('data-id'), act = b.getAttribute('data-act');
    const list = myGiftsLoad(), e = list.find(function(x){ return x.id === id; });
    if (!e) return;
    if (act === 'copy-link') { copyText(e.link).then(function(){ flash(b, 'اتنسخ ✓'); }).catch(function(){ flash(b, 'جرّب تاني'); }); }
    else if (act === 'copy-pw') { copyText(e.pw).then(function(){ flash(b, 'اتنسخ ✓'); }).catch(function(){ flash(b, 'جرّب تاني'); }); }
    else if (act === 'del') {
      if (!confirm('تمسح «' + (e.name || 'هدية') + '» من القائمة؟ الهدية نفسها واللينك بتاعها مش هيتأثروا.')) return;
      myGiftsSave(list.filter(function(x){ return x.id !== id; }));
      if (MYG_CUR === id) myGiftSetCur('');
      paintMyGifts();
    }
  });
})();
/* لو فيه هدية محفوظة من قبل الميزة دي، نسجلها مرة واحدة */
(function(){
  try{
    if (MYG_CUR && myGiftsLoad().some(function(x){ return x.id === MYG_CUR; })) return;
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (!d || !d.herName) return;
    const pw = localStorage.getItem(LS_KEY + '_pw') || '';
    const cur = myGiftsLoad().find(function(x){ return x.name === d.herName && x.date === String(d.startDate || '').slice(0, 10); });
    if (cur) { myGiftSetCur(cur.id); return; }
    myGiftRecord({ id: '', name: d.herName, date: String(d.startDate || '').slice(0, 10), pw: pw });
  }catch(e){}
})();

/* ---------- مشاركة: الباسورد ورسايل جاهزة ---------- */
function pwNow(){ try{ return localStorage.getItem(LS_KEY+'_pw')||''; }catch(e){ return ''; } }
function giftUrl(){ var u=$('shareUrl'); return (u&&u.value)||''; }
function copyText(t){
  if(navigator.clipboard&&navigator.clipboard.writeText) return navigator.clipboard.writeText(t);
  return new Promise(function(res,rej){
    try{ var ta=document.createElement('textarea'); ta.value=t; ta.style.position='fixed'; ta.style.opacity='0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); res(); }
    catch(e){ rej(e); }
  });
}
function flash(btn,msg){
  if(!btn) return; var old=btn.textContent; btn.textContent=msg;
  setTimeout(function(){ btn.textContent=old; },1900);
}
$('copyPwBtn').addEventListener('click',function(){
  var p=pwNow();
  if(!p){ flash(this,'الباسورد اتكتب غلط'); return; }
  copyText(p).then(function(){ flash($('copyPwBtn'),'اتنسخ ✓'); }).catch(function(){ flash($('copyPwBtn'),'اتنسخ من فوق'); });
});
$('copyLinkMsg').addEventListener('click',function(){
  var u=giftUrl(); if(!u){ flash(this,'استنى اللينك يجهز'); return; }
  var m='عملتلك هدية صغيرة على النت ❤️\nافتحها من هنا:\n'+u;
  if(pwNow()) m+='\n\n(الباسورد هبعتهولك في رسالة لوحدها)';
  copyText(m).then(function(){ flash($('copyLinkMsg'),'اتنسخت ✓'); }).catch(function(){ flash($('copyLinkMsg'),'جرّب تاني'); });
});
$('copyPwMsg').addEventListener('click',function(){
  var p=pwNow(); if(!p){ flash(this,'مفيش باسورد'); return; }
  var m='الباسورد بتاع الهدية: '+p+' 🤫';
  copyText(m).then(function(){ flash($('copyPwMsg'),'اتنسخت ✓'); }).catch(function(){ flash($('copyPwMsg'),'جرّب تاني'); });
});
/* ---------- رسالة تذكير بعد يومين (من المرسل، من غير حرّاقة) ---------- */
function remindText(){
  var u=giftUrl();
  var m='فاكر اللينك اللي بعتلك؟ فيه هدية لسه مقفولة ومستنياك.\nافتحها لما تفضى، وقولي رأيك بصراحة.';
  if(u) m+='\n'+u;
  return m;
}
function paintRemind(){ var t=$('remindTxt'); if(t) t.textContent=remindText(); }
$('remindLink').addEventListener('click',function(){
  var b=$('remindBox'); if(!b) return;
  if(b.hasAttribute('hidden')){ paintRemind(); b.removeAttribute('hidden'); } else { b.setAttribute('hidden',''); }
});
$('copyRemind').addEventListener('click',function(){
  copyText(remindText()).then(function(){ flash($('copyRemind'),'اتنسخت ✓'); }).catch(function(){ flash($('copyRemind'),'جرّب تاني'); });
});
$('closeShare').addEventListener('click',()=>$('shareModal').classList.remove('show'));
$('editBtn').addEventListener('click',()=>{
  fillForm(JSON.parse(localStorage.getItem(LS_KEY)));
  $('site').classList.remove('show'); $('site').style.display='none'; $('musicBtn').classList.remove('show'); lockEl.style.display='none';
  setupEl.classList.add('show'); buildSlots(); $('cancelEdit').style.display='block'; window.scrollTo(0,0);
});
$('mkown').addEventListener('click',e=>{ e.preventDefault(); location.href=location.pathname+'?new=1'; });

/* ================= تشغيل ================= */
function showLoad(msg,sub,retry){
  $('loadTxt').textContent=msg||'بنجهز الهدية…';
  $('loadSub').textContent=sub||'';
  $('loadRetry').style.display=retry?'block':'none';
  $('loadWrap').classList.add('show');
}
function hideLoad(){ $('loadWrap').classList.remove('show'); }
$('loadRetry').addEventListener('click',()=>{ location.reload(); });

async function loadLegacyShort(s){
  const parts=String(s||'').split('.').filter(Boolean);
  const mode=parts.shift()||'e';
  let key='';
  if(mode==='e') key=parts.pop()||'';
  const pairs=[];
  for(let i=0;i+1<parts.length;i+=2) pairs.push([parts[i],parts[i+1]]);
  if(!pairs.length) throw new Error('nopairs');
  const text=await readStores(pairs);
  if(mode==='g'||text.indexOf('g1:')===0) return b64dec(text.replace(/^g1:/,'').replace(/\s+/g,''));
  return await openPayload(key,text);
}
async function loadToken(t){
  if(t.v!==4||t.m==='g') throw new Error('oldlink');
  if(!t.p||!t.p.length) throw new Error('nopairs');
  const text=await readStores(t.p);
  if(t.m==='g'||String(text).trim().indexOf('e2:')!==0) throw new Error('oldlink');
  return await openPayload(t.k,text);
}

function payloadish(c){
  c=String(c||'');
  return /^h1_/.test(c)||/^k1_/.test(c)||/^(e|g)\./.test(c)||/^[A-Za-z0-9+/=_-]{40,}$/.test(c);
}
function payloadCandidates(){
  const seen={}, out=[];
  const add=function(v){ v=String(v==null?'':v).trim(); if(!v||seen[v]) return; seen[v]=1; out.push(v); };
  const href=String(location.href||''), q=String(location.search||''), h=String(location.hash||'').replace(/^#+/,'');
  try{
    const sp=new URLSearchParams(q);
    ['s','t','gift','g','d','h','share','p','id'].forEach(function(k){ const v=sp.get(k); if(v) add(v); });
  }catch(e){}
  if(h) add(h);
  const hm=/^(?:s|t|gift|g|d|h)(?:=|%3D)(.+)$/i.exec(h);
  if(hm) add(hm[1]);
  let m;
  const reTok=/h1_([A-Za-z0-9_-]{8,})/g;
  while((m=reTok.exec(href))) add('h1_'+m[1]);
  const reTok2=/k1_([A-Za-z0-9_-]{8,})/g;
  while((m=reTok2.exec(href))) add('k1_'+m[1]);
  const reShort=/[?&#](?:s|t)(?:=|%3D)((?:e|g)\.[A-Za-z0-9._-]{4,})/i;
  if((m=reShort.exec(href))) add(m[1]);
  const reEncShort=/%23(?:s|t)(?:=|%3D)((?:e|g)\.[A-Za-z0-9._-]{4,})/i;
  if((m=reEncShort.exec(href))) add(m[1]);
  return out.filter(payloadish);
}
async function resolveCandidate(cand){
  let c=String(cand||'').trim();
  try{ c=decodeURIComponent(c); }catch(e){}
  c=c.replace(/^#+/,'').split('&')[0].split('?')[0];
  c=c.replace(/[)\].,;:'"»]+$/,'');
  if(/^h1_/.test(c)){ LASTTOK=tokenDecode(c); return await loadToken(LASTTOK); }
  if(/^k1_/.test(c)){ LASTTOK=tokenDecodeShort(c); return await loadToken(LASTTOK); }
  if(/^(e|g)\./.test(c)) throw new Error('oldlink');
  if(/^[A-Za-z0-9+/=_-]{40,}$/.test(c)){
    throw new Error('oldlink');
  }
  throw new Error('unknown');
}

function loadFail(kind){
  const msg={
    oldlink:['اللينك ده قديم ومبقاش شغال','اطلب لينك جديد من اللي بعتلك الهدية.'],
    nocrypto:['المتصفح ده قديم ومش قادر يفتح تشفير الهدية','جرّب تفتح اللينك من كروم، ولو المشكلة فضلت اطلب اللينك تاني من اللي بعتلك.'],
    notfound:['مش لاقيين الهدية على النت','يمكن اللينك مش كامل أو النت عندك مقفول. جرّب تاني، ولو المشكلة فضلت اطلب اللينك تاني.'],
    default:['مش قادرين نفتح الهدية دلوقتي','يمكن اللينك ناقص من الشات. جرّب تاني، ولو المشكلة فضلت اطلب اللينك تاني من اللي بعتلك.']
  }[kind]||['مش قادرين نفتح الهدية دلوقتي','جرّب تاني، ولو المشكلة فضلت اطلب اللينك تاني من اللي بعتلك.'];
  setupEl.classList.remove('show');
  lockEl.classList.add('hidden');
  showLoad(msg[0],msg[1],kind!=='oldlink');
}

(async function boot(){
  const cands=payloadCandidates();
  if(cands.length){
    showLoad('بنجهز الهدية…','ثانية واحدة وهتلاقيها قدامك');
    let err=null;
    for(let i=0;i<cands.length;i++){
      try{
        const d=await resolveCandidate(cands[i]);
        if(d&&typeof d==='object'&&(d.pwh||d.herName)){
          CFG=normalize(d); SHARED=true; MODE='shared';
          try{ window.__hbCfg=CFG; if(window.Places&&CFG.places&&CFG.places.length) Places.show(CFG.places); }catch(_){}
          try{ if(window.Worlds&&CFG.w) Worlds.set(CFG.w, CFG.pal||''); }catch(_){}
          try{ GIFTKEY=(LASTTOK&&LASTTOK.k)||''; GIFTLINK=String(location.href||'').split('#')[0]; }catch(_){}
          try{ window.__hbOid=String((LASTTOK&&LASTTOK.o)||''); }catch(_){}
          try{ if(window.SeasonTheme&&window.SeasonTheme.applyGift) window.SeasonTheme.applyGift(d.th||''); }catch(_){}
          try{ if(window.Scenes) Scenes.apply(d.sc||''); }catch(_){}
          hideLoad();
          if(giftWasUnlocked()){ unlock(); return; }
          if(!CFG.pwh){
            /* هدية من غير باسورد: بتفتح على طول. بنستنى لحظة عشان باقي الملفات
               (ومعاها علامة «اتفتحت») تكون اتحملت قبل الفتح. */
            var go=function(){ setTimeout(function(){ try{ unlock(); }catch(e){} }, 30); };
            if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go();
            return;
          }
          initLock(); return;
        }
      }catch(e){ err=e; }
    }
    const em=String((err&&err.message)||'');
    loadFail(/oldlink/.test(em)?'oldlink':/nocrypto/.test(em)?'nocrypto':(/^h[45]|notfound|badtext|badinline|badtoken|nopairs|Failed to fetch|NetworkError|abort/i.test(em)?'notfound':'default'));
    return;
  }
  showSetup(false);
})();
const _unlock=unlock;
unlock=function(){ _unlock(); if(MODE==='own') $('tools').style.display='flex';
  var oc=document.getElementById('ownCard'); if(oc&&MODE==='shared') oc.classList.add('show'); };
