// Opening animation, home page only: "booting" types out, the switch flips, the lights come on, the home page shows.
// Loaded first in <head>, so the layer is there before the page is drawn. Without JavaScript there is no layer.
(function(){
  var root=document.documentElement;
  try{
    // Once per browser session, and not at night, with "reduce motion" on, or on a link to part of the page
    if(sessionStorage.getItem('opened')||localStorage.getItem('mode')==='night'||location.hash) return;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    sessionStorage.setItem('opened','1');
  }catch(e){ return; }

  var layer=document.createElement('div');
  layer.id='opening';
  layer.setAttribute('aria-hidden','true');
  // Left %, top % of each light, for the surge when they come on
  var lights=[[26.5,7.5],[27,12.4],[36.2,16.1],[37.8,20.6],[47.5,23.3],[58,23.3],[64.8,19.8],[60.5,16.1],[51.8,15.9],[56,8.9],[62.2,7]];
  layer.innerHTML='<div class="op-pic"><canvas class="op-base"></canvas><canvas class="op-lit"></canvas>'+lights.map(function(p){
    return '<i style="left:'+p[0]+'%;top:'+p[1]+'%"></i>';
  }).join('')+'<img class="op-lever" alt="" src="/images/opening-lever.webp"><p class="op-text"><span></span></p><b class="op-load"></b></div>';
  // Outside <body>, because the page shrinks <body> to fit the window
  root.appendChild(layer);
  var pic=layer.firstChild, lever=layer.querySelector('.op-lever'), wires=[];
  var line=layer.querySelector('.op-text'), typed=line.firstChild, over=false;
  var skips=['click','wheel','touchmove','scroll','keydown'];

  // Ends the opening. At the natural end the home page powers on part by part, timed in style.css.
  // A skip, or an error, shows the whole page at once. Skipping works while the page powers on, too
  function finish(natural){
    if(over) return;
    over=true;
    if(natural===true) root.classList.add('op-wake');
    layer.classList.add('leaving');
    setTimeout(function(){ layer.remove(); },500);
    if(natural===true) setTimeout(awake,2100); else awake();
  }
  function awake(){
    skips.forEach(function(n){ removeEventListener(n,skip,true); });
    if(root.classList.contains('op-wake')) root.classList.replace('op-wake','op-awake');
  }
  function skip(){ if(over) awake(); else finish(); }
  skips.forEach(function(n){ addEventListener(n,skip,{capture:true,passive:true}); });

  // The line is as wide as its full text from the start, so it stays centred while it types
  function say(text,shown){ line.style.width=text.length+'ch'; typed.textContent=text.slice(0,shown); }

  // Draws a picture once at screen size, and keeps a flat copy to bend from
  function draw(canvas,img){
    var w=canvas.width=Math.round(pic.clientWidth*Math.min(3,devicePixelRatio||1)), h=canvas.height=Math.round(w*2600/1024);
    var flat=document.createElement('canvas');
    flat.width=w; flat.height=h;
    var ctx=flat.getContext('2d');
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(img,0,0,w,h);
    canvas.getContext('2d').drawImage(flat,0,0);
    wires.push({ctx:canvas.getContext('2d'),flat:flat,w:w,h:h});
  }
  // Slides the switch sideways, and the cord near it a little less with every row. Everything else stays still.
  // 1 is about 1px to the left
  function bend(lean){
    var mid=.3135, up=.065, down=.13;
    wires.forEach(function(c){
      var from=Math.ceil((mid-up)*c.h), to=Math.floor((mid+down)*c.h);
      c.ctx.fillStyle='#FFFFFF';
      c.ctx.fillRect(0,from,c.w,to-from);
      for(var y=from;y<to;y++){
        var off=y/c.h-mid, part=.5+.5*Math.cos(Math.PI*off/(off<0?up:down));
        c.ctx.drawImage(c.flat,0,y,c.w,1,-lean*part*.0025*c.w,y,c.w,1);
      }
    });
    lever.style.translate=-lean*.25+'% 0';
  }
  // How far the switch leans: with the push, back a touch, harder, then it springs back when the lever snaps at 1.3s
  function leanAt(t){
    if(t>=1300) return t>1650?0:Math.exp((1300-t)/70)*Math.cos((t-1300)/20);
    var push=[[750,0],[920,.55],[1000,.6],[1070,.4],[1300,1]];
    for(var i=1;i<push.length;i++) if(t<push[i][0]){
      var a=push[i-1], b=push[i], k=Math.max(0,(t-a[0])/(b[0]-a[0]));
      return a[1]+(b[1]-a[1])*k*k*(3-2*k);
    }
  }

  function play(){
    if(over) return;
    clearTimeout(late);
    // The lever and the lights are timed in style.css, from the moment this class is added
    layer.classList.add('go');
    var boot='> booting messy-by-jess', start=performance.now(), still=false;
    (function frame(){
      if(over) return;
      var t=performance.now()-start;
      if(t<1800) say(boot,Math.ceil(t/600*boot.length)); else say('> ready',7);
      if(t>750&&!still){ bend(leanAt(t)); still=t>1650; }
      if(t>=2500) finish(true); else requestAnimationFrame(frame);
    })();
  }
  var late=setTimeout(finish,1500);
  Promise.all([lever].concat(['base','lit'].map(function(n){
    var img=new Image();
    img.src='/images/opening-'+n+'.webp';
    return img;
  })).map(function(img){ return img.decode().then(function(){ return img; }); })).then(function(imgs){
    if(over) return;
    draw(layer.querySelector('.op-base'),imgs[1]);
    draw(layer.querySelector('.op-lit'),imgs[2]);
    layer.classList.add('shown');
    // Two frames, so the clock starts once the picture is really on screen
    requestAnimationFrame(function(){ requestAnimationFrame(play); });
  }).catch(function(){ finish(); });
})();
