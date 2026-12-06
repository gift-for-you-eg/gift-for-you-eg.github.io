/* ============================================================
   مواسم الموقع: لبس لكل مناسبة بيتغير لوحده.
   - التاريخ بيتحسب بتوقيت القاهرة.
   - ?theme=valentine|mother|newyear|birthday|default بيغلب التاريخ (للمعاينة).
   - الشكل الافتراضي ما بيتغيرش خالص: لو الثيم default السكريبت ده مابيعملش حاجة.
   - بيغير بس: ألوان شاشة البداية والإعداد، الرسمة، الجمل، لينك المثال.
     مش بيلمس شكل الهدية اللي بتتفتح ولا بيانات الهدايا ولا العداد.
   ============================================================ */
(function(){
try{
var BASE='https://gift-for-you-eg.github.io/?s=h1_eyJ2Ijo0LCJtIjoiZSIs';
var CFG={
  tz:'Africa/Cairo',
  /* من/إلى شاملين اليومين. لو from بعد to يبقى الموسم بيعدي على آخر السنة.
     أعياد بتتحرك (رمضان، العيد): ضيفها هنا بعد التأكد من التاريخ، بحقل year:
     مثال: {id:'eid',year:2027,from:[3,9],to:[3,12]} وبعدين ضيف ثيم بنفس الاسم تحت. */
  seasons:[
    {id:'newyear',  from:[12,25], to:[1,5]},
    {id:'valentine',from:[1,14],  to:[2,15]},
    {id:'mother',   from:[3,7],   to:[3,21]}
  ],
  /* ثيم birthday مش ليه تاريخ: بيتفتح بـ ?theme=birthday بس */
  themes:{
    valentine:{
      tag:'هدية رومانسية لعيد الحب',
      lead:'عيد الحب قرب: اعمل لحد بتحبه هدية من قلبك، رسالة بكلامك وصور ذكرياتكم وعداد أيام حبكم، كله في لينك واحد بباسورد.',
      btn:'اعمل هدية الفلانتين دلوقتي',
      demo:BASE+'ImsiOiJOYW5TbWp2MnhMWTc0MUtQZlZRTVR3IiwicCI6W1siZiIsIkd3Z3lxaGRxSnBXM2EzNkNOc2pORnNOUCJdXSwibyI6IiJ9',
      c:{a:'#ff7b93',b:'#ffc2cf',d:'#c24663',g:'#f2b8a0',
         land:'radial-gradient(120% 80% at 50% 0%,#5a1429 0%,#32101f 42%,#1a070f 72%,#0d0408 100%)',
         setup:'radial-gradient(60% 28% at 85% 22%,rgba(200,70,110,.38),transparent 70%),radial-gradient(70% 26% at 8% 48%,rgba(220,90,120,.28),transparent 70%),linear-gradient(180deg,#240a18 0%,#3a0f26 30%,#561733 60%,#6a1c3c 82%,#3f1128 100%)',
         btn:'linear-gradient(180deg,#ffb3c2,#f06a88 60%,#c93a5e)',txt:'#3a0b18',glow:'rgba(255,110,140,.6)',h:'#ffd3dc'},
      art:'<defs><linearGradient id="ssg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd0da"/><stop offset="1" stop-color="#ff7b93"/></linearGradient></defs><path d="M12 25C4 19 1 14 1 10 1 6.800 3.500 4.500 6.500 4.500c2.300 0 4.300 1.200 5.500 3.300 1.200-2.100 3.200-3.300 5.500-3.300 3 0 5.500 2.300 5.500 5.500 0 4-3 9-11 15z" fill="url(#ssg)" opacity=".95"/><path d="M23 19C18.500 15.500 17 12.500 17 10.300c0-1.700 1.300-3 3-3 1.200 0 2.300.7 3 1.800.7-1.100 1.800-1.800 3-1.800 1.700 0 3 1.300 3 3 0 2.200-1.500 5.200-6 8.700z" fill="#ffe6ec" opacity=".9" transform="translate(2.500 -3.500)"/>'
    },
    mother:{
      tag:'هدية لأغلى حبيبة: ماما',
      lead:'عيد الأم: اعمل لماما هدية من القلب، رسالة بكلامك وصور الذكريات وعداد بيحسب من يوم ما اتولدتوا، في لينك واحد بباسورد.',
      btn:'اعمل هدية لماما دلوقتي',
      w:{lbl:'اسم ماما',ph:'مثلا: ماما الحبيبة',prev:'اسم ماما هنا',err:'اكتب اسم ماما.'},
      demo:BASE+'ImsiOiJnUGN0S1RacktkUHV1cEk5YTBOVWFnIiwicCI6W1siZiIsIjlkcGFMNGhVSFdkeXRTelY1dGZ3SkhCeSJdXSwibyI6IiJ9',
      c:{a:'#f2b5c8',b:'#fde1ea',d:'#c98aa5',g:'#d9e3b0',
         land:'radial-gradient(120% 80% at 50% 0%,#4a2a3d 0%,#2c1a2b 42%,#1a1019 72%,#0e080e 100%)',
         setup:'radial-gradient(60% 28% at 85% 22%,rgba(210,140,170,.34),transparent 70%),radial-gradient(70% 26% at 8% 48%,rgba(170,200,150,.20),transparent 70%),linear-gradient(180deg,#1d1426 0%,#32203a 30%,#4b2c4b 60%,#5c3558 82%,#3a2238 100%)',
         btn:'linear-gradient(180deg,#fde1d6,#f2b0c4 60%,#d98aa6)',txt:'#3a1626',glow:'rgba(242,176,200,.6)',h:'#fde1ea'},
      art:'<defs><radialGradient id="ssg" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#fff0f4"/><stop offset="1" stop-color="#f2a5be"/></radialGradient></defs><g fill="url(#ssg)"><circle cx="16" cy="7" r="5.300"/><circle cx="22.500" cy="10.800" r="5.300"/><circle cx="22.500" cy="18.200" r="5.300"/><circle cx="16" cy="22" r="5.300"/><circle cx="9.500" cy="18.200" r="5.300"/><circle cx="9.500" cy="10.800" r="5.300"/></g><circle cx="16" cy="14.500" r="3.600" fill="#f6dc8a"/>'
    },
    newyear:{
      tag:'هدية بداية سنة جديدة',
      lead:'سنة جديدة تبدأ بحاجة حلوة: اعمل لحد بتحبه هدية من قلبك، رسالة بكلامك وصور ذكرياتكم وعداد أيامكم، كله في لينك واحد بباسورد.',
      btn:'اعمل هدية رأس السنة دلوقتي',
      demo:BASE+'ImsiOiJ2cGVaV0FnakliR0J1VDF3algwRlh3IiwicCI6W1siZiIsImZXTldQV252ZUI5U3NHQ0xYeFZUQ2FDaCJdXSwibyI6IiJ9',
      c:{a:'#f2c46d',b:'#fbe6b0',d:'#b98a34',g:'#ffe9b8',
         land:'radial-gradient(120% 80% at 50% 0%,#222c58 0%,#141b3a 42%,#0b1026 72%,#05081a 100%)',
         setup:'radial-gradient(60% 28% at 85% 22%,rgba(90,110,200,.34),transparent 70%),radial-gradient(70% 26% at 8% 48%,rgba(242,196,109,.16),transparent 70%),linear-gradient(180deg,#0a1030 0%,#121c4a 30%,#1c2a62 60%,#2a3578 82%,#161f50 100%)',
         btn:'linear-gradient(180deg,#ffeaa8,#f2c45c 60%,#c9962f)',txt:'#2b1b05',glow:'rgba(242,196,109,.6)',h:'#fbe6b0'},
      art:'<defs><linearGradient id="ssg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c4"/><stop offset="1" stop-color="#f2c45c"/></linearGradient></defs><path d="M16 1l2.800 9.200L28 14.500l-9.200 3.300L16 28l-2.800-10.200L4 14.500l9.200-4.300z" fill="url(#ssg)"/><circle cx="4" cy="5" r="1.300" fill="#fbe6b0"/><circle cx="28.500" cy="7" r="1" fill="#fbe6b0"/><circle cx="27" cy="24" r="1.300" fill="#fbe6b0"/><circle cx="5" cy="23.500" r="1" fill="#fbe6b0"/>'
    },
    birthday:{
      tag:'هدية عيد ميلاد',
      lead:'عيد ميلاد حد بتحبه: اعمل له هدية مش هتتنسي، رسالة بكلامك وصور ذكرياتكم وعداد أيامكم ولحن، كله في لينك واحد بباسورد.',
      btn:'اعمل هدية عيد الميلاد دلوقتي',
      w:{lbl:'اسم صاحب عيد الميلاد',ph:'مثلا: سارة',prev:'اسم صاحب العيد هنا',err:'اكتب اسم صاحب عيد الميلاد.'},
      demo:BASE+'ImsiOiJyWGg4Ul9ENkJiMUZPMDRRNFhaTEFBIiwicCI6W1siZiIsIkVMSmZqNkNGQ3ZkWGFGOU5NbmVxcUhCQyJdXSwibyI6IiJ9',
      c:{a:'#ffb86b',b:'#ffdcb8',d:'#d9738f',g:'#ff9ab8',
         land:'radial-gradient(120% 80% at 50% 0%,#46246a 0%,#2a1546 42%,#170b2b 72%,#0b0516 100%)',
         setup:'radial-gradient(60% 28% at 85% 22%,rgba(170,90,210,.36),transparent 70%),radial-gradient(70% 26% at 8% 48%,rgba(255,150,120,.22),transparent 70%),linear-gradient(180deg,#160b30 0%,#26124a 30%,#3b1a62 60%,#51236f 82%,#2e1450 100%)',
         btn:'linear-gradient(180deg,#ffdca0,#ff9f86 60%,#e46fa0)',txt:'#3a1030',glow:'rgba(255,160,130,.6)',h:'#ffdcb8'},
      art:'<defs><linearGradient id="ssg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd6e3"/><stop offset="1" stop-color="#ff8fb1"/></linearGradient></defs><rect x="5" y="15" width="22" height="11" rx="2.500" fill="url(#ssg)"/><path d="M5 18.500c2 2 3.500 2 5.500 0s3.500-2 5.500 0 3.500 2 5.500 0 3.500-2 5.500 0v-3.500H5z" fill="#fff0f4" opacity=".95"/><rect x="9" y="9.500" width="2" height="6" rx=".6" fill="#ffdcb8"/><rect x="15" y="8.500" width="2" height="7" rx=".6" fill="#ffdcb8"/><rect x="21" y="9.500" width="2" height="6" rx=".6" fill="#ffdcb8"/><path d="M10 8.600c-1.200-1.400-.4-2.800 0-3.600.4.800 1.200 2.200 0 3.600zM16 7.600c-1.200-1.400-.4-2.800 0-3.600.4.800 1.200 2.200 0 3.600zM22 8.600c-1.200-1.400-.4-2.800 0-3.600.4.800 1.200 2.200 0 3.600z" fill="#ffb86b"/>'
    }
  }
};

/* التاريخ بتوقيت القاهرة (الصيفي والشتوي بيتحسبوا لوحدهم) */
function cairoParts(date){
  try{
    var p=new Intl.DateTimeFormat('en-GB',{timeZone:CFG.tz,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(date), o={};
    for(var i=0;i<p.length;i++) o[p[i].type]=parseInt(p[i].value,10);
    if(o.year&&o.month&&o.day) return {y:o.year,m:o.month,d:o.day};
  }catch(e){}
  var u=new Date(date.getTime()+2*3600*1000);
  return {y:u.getUTCFullYear(),m:u.getUTCMonth()+1,d:u.getUTCDate()};
}
function pick(y,m,d){
  var v=m*100+d, S=CFG.seasons;
  for(var i=0;i<S.length;i++){
    var s=S[i], a=s.from[0]*100+s.from[1], b=s.to[0]*100+s.to[1];
    if(s.year && s.year!==y) continue;
    var inside = a<=b ? (v>=a&&v<=b) : (v>=a||v<=b);
    if(inside && CFG.themes[s.id]) return s.id;
  }
  return 'default';
}
function pickAt(date){ var c=cairoParts(date||new Date()); return pick(c.y,c.m,c.d); }
window.SeasonTheme={pick:pick,pickAt:pickAt,cairoParts:cairoParts,config:CFG,active:'default'};

var id=pickAt(new Date());
var q=(location.search.match(/(?:^|[?&])theme=([a-z]+)/)||[])[1];
if(q==='default'||(q&&CFG.themes[q])) id=q;
window.SeasonTheme.active=id;
var T=CFG.themes[id];
window.SeasonTheme.w=(T&&T.w)||null;
/* سطر اختيار المناسبة: بيظهر في كل الثيمات تحت في شاشة البداية */
var OCC=[['valentine','عيد حب'],['mother','عيد أم'],['birthday','عيد ميلاد'],['newyear','رأس السنة']];
function addBdLink(){
  try{
    var land=document.getElementById('hhLand'); if(!land||land.querySelector('.bdlink')) return;
    var fine=land.querySelector('.fine'); if(!fine) return;
    var st0=document.getElementById('bdCss');
    if(!st0){ st0=document.createElement('style'); st0.id='bdCss'; st0.textContent='#hhLand .bdlink{margin:18px 0 0;font-size:13px;line-height:1.8;color:rgba(246,201,204,.72)}#hhLand .bdlink a{color:inherit;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}#hhLand .bdlink .sep{opacity:.55}'; document.head.appendChild(st0); }
    var p=document.createElement('p'); p.className='bdlink';
    p.appendChild(document.createTextNode('بتعمل هدية لمناسبة؟ '));
    for(var i=0;i<OCC.length;i++){
      if(i){ var sp=document.createElement('span'); sp.className='sep'; sp.textContent=' \u00b7 '; p.appendChild(sp); }
      var a=document.createElement('a'); a.href=location.pathname+'?theme='+OCC[i][0]; a.textContent=OCC[i][1]; p.appendChild(a);
    }
    if(id!=='default'){
      var sp2=document.createElement('span'); sp2.className='sep'; sp2.textContent=' \u00b7 '; p.appendChild(sp2);
      var b=document.createElement('a'); b.href=location.pathname; b.textContent='رجّع الشكل العادي'; p.appendChild(b);
    }
    fine.parentNode.insertBefore(p,fine);
  }catch(e){}
}
if(!T){ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',addBdLink); else addBdLink(); return; }

document.documentElement.setAttribute('data-theme',id);
var c=T.c, S='html[data-theme="'+id+'"] ';
var css=
 S+':is(#setup,#hhLand,#shareModal){--rose:'+c.a+';--rose-soft:'+c.b+';--rose-deep:'+c.d+';--gold:'+c.g+'}'+
 S+'#hhLand{background:'+c.land+'!important}'+
 S+'body:has(.setup.show){background:'+c.setup+'!important;background-attachment:fixed!important}'+
 S+'#hhLand h1{color:'+c.h+'!important}'+
 S+'#hhLand .lead,'+S+'.brandtag{color:'+c.b+'!important}'+
 S+'#hhLand .steps b{background:'+c.btn+'!important;color:'+c.txt+'!important}'+
 S+'#hhLand .go,'+S+'#setup .btn:not(.ghost),'+S+'#shareModal .btn:not(.ghost){background:'+c.btn+'!important;color:'+c.txt+'!important;box-shadow:0 0 26px -2px '+c.glow+'!important}'+
 S+'#hhLand .demo{color:'+c.b+'!important}'+
 S+'#hhLand .ico{filter:drop-shadow(0 0 18px '+c.glow+')!important}'+
 S+'#setup > svg.moon{filter:drop-shadow(0 0 18px '+c.glow+')!important}'+
 '';
var st=document.createElement('style'); st.id='seasonCss'; st.textContent=css; document.head.appendChild(st);

function apply(){
  try{
    var land=document.getElementById('hhLand');
    if(land){
      var ico=land.querySelector('.ico'); if(ico){ ico.setAttribute('viewBox','0 0 32 29'); ico.innerHTML=T.art; }
      var lead=land.querySelector('.lead'); if(lead) lead.textContent=T.lead;
      var go=land.querySelector('.go'); if(go) go.textContent=T.btn;
      var h1=land.querySelector('h1');
      if(h1&&!land.querySelector('.brandtag')){ var bt=document.createElement('p'); bt.className='brandtag'; bt.textContent=T.tag; h1.parentNode.insertBefore(bt,h1); }
      var dm=land.querySelector('#hhDemo'); if(dm&&T.demo) dm.href=T.demo;
    }
    var sb=document.querySelector('#setup .brandtag'); if(sb) sb.textContent=T.tag;
    if(T.w){ var lb=document.querySelector('label[for="fTo"]'); if(lb) lb.textContent=T.w.lbl; var fi=document.getElementById('fTo'); if(fi) fi.placeholder=T.w.ph; }
    addBdLink();
    /* رسمة شاشة الإعداد: بدل القمر، من غير ما نلمس القمر بتاع صفحة الهدية */
    var sm=document.querySelector('#setup > svg.moon');
    if(sm){ sm.setAttribute('viewBox','0 0 32 29'); sm.innerHTML=T.art.replace(/id="ssg"/g,'id="ssg2"').replace(/url\(#ssg\)/g,'url(#ssg2)'); }
  }catch(e){}
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
}catch(e){}
})();
