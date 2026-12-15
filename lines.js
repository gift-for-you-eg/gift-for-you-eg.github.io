(function(){try{
var L=['إنتي أحلى حاجة حصلت لي','وجودك جنبي بيخلي كل يوم أحلى','قلبي بيدق لما بشوفك','إنتي بيتي وأماني','كل يوم معاكي هدية','بحبك أكتر من إمبارح وأقل من بكرة','ضحكتك بتنسيني تعب الدنيا كلها','ربنا يخليكي ليا','إنتي نص قلبي التاني','مفيش أحلى من إني أكون جنبك','حبك بيكبر معايا كل يوم','إنتي أجمل صدفة في حياتي','هفضل أختارك كل يوم','معاكي كل حاجة أحلى'];
var h=document.getElementById('bigHeart'),t=document.getElementById('surpriseText');if(!h||!t)return;
var taps=0,q=[],first=null;
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x}return a}
function next(){if(!q.length){q=shuffle(L.filter(function(x){return x!==first&&x!==t.textContent}))}return q.pop()}
h.addEventListener('click',function(){taps++;if(taps===1){first=t.textContent;return}t.textContent=next()});
}catch(e){}})();

/* Lift the letter's max-height cap when its opening transition finishes. */
(function(){try{
  var wrap=document.querySelector('.letter-wrap'),paper=wrap&&wrap.querySelector('.paper');
  if(!wrap||!paper)return;
  paper.addEventListener('transitionend',function(e){
    if(e.target===paper&&e.propertyName==='max-height'&&wrap.classList.contains('open'))paper.style.maxHeight='none';
  });
}catch(e){}})();

/* تحميل إضافات الموقع: أقسام جاهزة، QR، عدّاد، وتعديل الهدية.
   ملفات صغيرة كل واحد لوحده، ولو واحد منهم وقع الباقي بيفضل شغال. */
(function(){try{
  ['xsec.js?v=1','xqr.js?v=1','xedit.js?v=1','xui.js?v=1','xvoice.js?v=1','xdreams.js?v=1','xpick.js?v=3','social.js?v=1','qr-gift.js?v=1'].forEach(function(src){
    var t=document.createElement('script'); t.src=src; t.async=false; document.body.appendChild(t);
  });
}catch(e){}})();
