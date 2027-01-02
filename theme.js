// Day and night mode. Loaded in <head> so the page does not flash.
(function(){
  try{ if(localStorage.getItem('mode')==='night') document.documentElement.classList.add('night'); }catch(e){}
})();
// The switch plays a sunset or sunrise behind the page, and changes the mode while the sky is orange
var skyRunning=false;
function toggleNight(){
  if(skyRunning) return;
  var root=document.documentElement, night=!root.classList.contains('night');
  // Saved straight away, so a link clicked during the animation opens in the new mode
  try{ localStorage.setItem('mode',night?'night':'day'); }catch(e){}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){ root.classList.toggle('night',night); return; }
  skyRunning=true;
  var way=night?'to-night':'to-day', sky=document.createElement('div');
  sky.className='sky '+way;
  sky.setAttribute('aria-hidden','true');
  // Left %, top % of each star. They blink on in this order as the dark spreads from the top left. Sunrise has none
  var stars=(night?[[5,20],[24,15],[46,4],[52,48],[78,34],[90,70]]:[]).map(function(p,n){
    return '<i style="left:'+p[0]+'%;top:'+p[1]+'%;animation-delay:'+(620+n*80)+'ms"></i>';
  }).join('');
  sky.innerHTML='<canvas class="sky-light"></canvas><div class="sky-stars">'+stars+'</div>';
  if(!night) sky.lastChild.remove();
  sky.addEventListener('animationend',function(e){
    if(e.animationName==='sky-flip') root.classList.toggle('night',night);
    else if(e.animationName==='sunset'&&!night) sky.classList.add('leaving');
    else if(e.animationName==='sky-out'){
      sky.remove();
      root.classList.remove('sky-on','sky-'+way);
      skyRunning=false;
    }
  });
  root.classList.add('sky-on','sky-'+way);
  // .page has its own background, so there the sky goes inside it, between that background and the text
  (document.querySelector('.page')||root).appendChild(sky);
  paintSky(sky.firstChild);
}
// Paints the sky small, and the browser scales it up softly. Slanted bands of colour, bent by a few
// overlapping waves so the edges look uneven. The waves start somewhere new on every click
function paintSky(canvas){
  var W=canvas.clientWidth||innerWidth, H=canvas.clientHeight||innerHeight, L=Math.max(W,H);
  var w=canvas.width=Math.max(2,Math.round(160*W/L)), h=canvas.height=Math.max(2,Math.round(160*H/L));
  var ctx=canvas.getContext('2d'), img=ctx.createImageData(w,h), far=new Float32Array(w*h);
  // Where each colour sits between the corner (0) and the end of the light (1)
  var bands=[[0,232,135,58],[.3,201,79,20],[.43,212,88,127],[.62,22,32,74],[.8,10,17,48],[1,0,0,0]];
  var p=[0,0,0,0].map(function(){ return Math.random()*6.28; });
  // How far each dot is from the bottom right corner: 0 there, about 1 at the top left
  for(var y=0,i=0;y<h;y++) for(var x=0;x<w;x++,i++){
    var X=(w-1-x)/160, Y=(h-1-y)/160;
    var wave=.45*Math.sin(5*X+2.5*Y+p[0])+.3*Math.sin(9*X-7*Y+p[1])+.17*Math.sin(13*Y-4*X+p[2])+.08*Math.sin(21*X+15*Y+p[3]);
    var line=(.5*X+.87*Y)/(.5*w/160+.87*h/160);
    far[i]=Math.max(.002,line+.17*wave*Math.min(1,line/.35)); // calmer near the corner, so the light ends there
  }
  (function frame(){
    if(!canvas.isConnected) return;
    var glow=Math.max(.001,parseFloat(getComputedStyle(canvas).getPropertyValue('--sky-glow'))/100);
    for(var i=0,d=img.data;i<far.length;i++){
      var at=Math.min(1,far[i]/glow), n=1;
      while(at>bands[n][0]) n++;
      var a=bands[n-1], b=bands[n], t=(at-a[0])/(b[0]-a[0]);
      for(var c=0;c<3;c++) d[i*4+c]=a[c+1]+(b[c+1]-a[c+1])*t;
      d[i*4+3]=255*Math.min(1,Math.max(0,(1.1-far[i]/glow)/.3)); // see-through once it is nearly black
    }
    ctx.putImageData(img,0,0);
    requestAnimationFrame(frame);
  })();
}
