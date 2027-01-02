// Day and night mode. Loaded in <head> so the page does not flash.
(function(){
  try{ if(localStorage.getItem('mode')==='night') document.documentElement.classList.add('night'); }catch(e){}
})();
// The switch plays a sunset or sunrise, and changes the mode while the sky covers the page
var skyRunning=false;
function toggleNight(){
  if(skyRunning) return;
  var root=document.documentElement, night=!root.classList.contains('night');
  // Saved straight away, so a link clicked during the animation opens in the new mode
  try{ localStorage.setItem('mode',night?'night':'day'); }catch(e){}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){ root.classList.toggle('night',night); return; }
  skyRunning=true;
  var sky=document.createElement('div');
  sky.className='sky '+(night?'to-night':'to-day');
  sky.setAttribute('aria-hidden','true');
  // Left %, top % of each star, in the order they blink on
  var stars=[[18,22],[74,14],[46,38],[88,52],[9,64],[62,78]].map(function(p,n){
    return '<i style="left:'+p[0]+'%;top:'+p[1]+'%;animation-delay:'+n*70+'ms"></i>';
  }).join('');
  sky.innerHTML='<div class="sky-strip"></div><div class="sky-stars">'+stars+'</div>';
  sky.addEventListener('animationend',function(e){
    if(e.animationName==='sunset'||e.animationName==='sunrise'){
      root.classList.toggle('night',night);
      sky.classList.add('leaving');
    }else if(e.animationName===(night?'sky-stars-out':'sky-out')){
      sky.remove();
      skyRunning=false;
    }
  });
  // Outside <body>, because the pages shrink <body> to fit the window
  root.appendChild(sky);
}
