// First-person counter view. Paint the held meal once, then move the composite.
const drawTray27=(()=>{
 let cached,recipe;
 function paint(dish){
  const surface=document.createElement('canvas');
  surface.width=1440;surface.height=1040;
  const c=surface.getContext('2d'),pi=Math.PI;
  c.translate(720,280);c.lineJoin=c.lineCap='round';
  let seed=127;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const pick=colors=>colors[Math.floor(r()*colors.length)];
  function grad(x,y,u,v,colors){
   const g=c.createLinearGradient(x,y,u,v);
   colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
  }
  const steel=grad(-465,-120,465,145,['#758080','#e0e7e7','#a2afaf','#617176','#d9e4e5','#eef4f3','#889697','#abb9bd','#f3f8f4','#849395']);
  function finish(fill,stroke,width){
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function oval(x,y,w,h,fill,a=0,stroke,width){
   c.beginPath();c.ellipse(x,y,w,h,a,0,2*pi);finish(fill,stroke,width)
  }
  function line(x,y,u,v,width,col){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);finish(null,col,width)}
  function path(d,fill,edge,width){
   const p=new Path2D(d);c.fillStyle=fill;c.fill(p);
   if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
  }
  // Project rectangular sections onto the receding tray top.
  function pan(x,y,w,h,radius,col,edge,weight){
   const project=(a,b)=>a*(1+b*.00047);
   c.beginPath();
   const corners=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
   c.moveTo(project(x+w/2,y),y);
   for(let i=1;i<=4;i++){
    const [a,b]=corners[i%4],[u,v]=corners[(i+1)%4];
    c.arcTo(project(a,b),b,project(u,v),v,radius)
   }
   c.closePath();finish(col,edge,weight)
  }
  function well(x,y,w,h){
   pan(x,y,w,h,32,'#4d5a60','#f7fffd',4);
   pan(x+2,y+4,w-4,h-6,30,grad(x,y,x+w,y+h,['#384547','#96a4a6','#c6cfce','#748587','#35464b']));
   pan(x+12,y+13,w-24,h-20,23,grad(x,y,x,y+h,['#5b6a6b','#a8b1af','#c5c9c2']),'#192c332e',3)
  }
  // Palette sampled from the arm1 geometry in friends.bin.
  function grip(side,top){
   c.save();c.scale(side,1);
   if(!top){
    path('M423 90 Q465 -33 554 39 Q590 67 590 123 L631 274 L475 321 Z',
     grad(447,243,608,185,['#83401e','#b8713f','#d99152','#e8b57c','#ca823e']));
    path('M419 231 Q533 245 625 158 L810 740 L532 765 Z',
     grad(460,316,680,239,['#83928d','#dbeae5','#fbfaf4','#e1e6e1','#a2b4ae']));
    const cuff=grad(460,277,620,221,['#005d4a','#00755a','#299478','#00755a']);
    path('M412 224 Q532 237 627 147 L636 177 Q544 265 420 255 Z',cuff);
    path('M422 265 Q544 277 639 187 L642 196 Q548 284 424 274 Z',cuff)
   }else{
    oval(478,87,93,83,'#341d1552',-.38);
    const fur=c.createRadialGradient(461,19,10,485,65,108);
    ['#f5c99c','#e9b47f','#d99152','#a2502b'].forEach((v,i)=>fur.addColorStop(i/3,v));
    oval(490,72,94,90,fur,-.36);
    c.translate(468,76);c.rotate(-.58);
    const pad=grad(0,-42,5,38,['#b96a49','#aa593a','#a35133','#8a4027']);
    oval(-1,11,36,37,pad);
    for(const [x,y] of [[-30,-30],[-4,-41],[23,-34]])oval(x,y,9,10,pad);
   }
   c.restore()
  }
  grip(-1,false);grip(1,false);
  pan(-446,-169,892,398,41,grad(-474,202,480,229,['#283235','#515e60','#b6bcba','#424e53','#738280','#212f34']),'#222e33',4);
  pan(-448,-191,896,401,39,steel,'#eff6f4',6);
  pan(-440,-184,880,387,34,null,'#3f505655',4);
  well(-408,137,816,50);
  // Chopsticks and spoon in the front groove.
  for(let i=0;i<2;i++){
   const y=158+13*i;
   line(-402,y+3,32,y+4,10,'#19272670');
   path('M-406 '+(y-6)+' l440 3 v7 l-440 2Z',grad(0,y-6,0,y+6,['#71432b','#e9bd7d','#a96b3d','#673d28']));
   for(let j=0;j<3;j++)line(-386+7*j,y-5,-386+7*j,y+5,2,'#523020')
  }
  oval(137,166,66,20,'#31464c99');
  path('M143 155 L392 149 Q427 160 392 173 L143 166Z',grad(0,148,0,174,['#4e6265','#eff8f8','#849396','#3a5257']),'#e8f1f0',2);
  oval(136,160,61,19,grad(0,141,0,179,['#273e42','#52656a','#e1f0f3'] ),0,'#e2eeed',3);
  function scatter(x,y,w,h){
   const angle=r()*pi*2,s=Math.sqrt(r());
   return [x+Math.cos(angle)*s*w,y+Math.sin(angle)*s*h]
  }
  function garnish(x,y,w,h,count){
   for(let i=0;i<count;i++){
    const [a,b]=scatter(x,y,w,h);
    oval(a,b,5+r()*3,2+r()*2,pick(['#85a545','#41702b','#224615','#bdd174']),r()*3)
   }
  }
  function greens(x,y,w,h){
   oval(x,y+11,w,h,'#2633267d');
   for(let i=0;i<18;i++){
    const [a,b]=scatter(x,y,w*.64,h*.66),t=r()-.65;
    c.save();c.translate(a,b);c.rotate(t);
    oval(-24,0,39,11,grad(0,-9,0,10,['#e6e9b0','#9dbf52','#405929']));
    for(let j=0;j<3;j++){
     c.save();c.translate(r()*37,10*r()-5);c.rotate(.42-r());
     path('M-33 0 Q-21 -15 -4 -11 Q1 -21 19 -12 Q39 -19 42 -4 Q47 10 25 15 Q12 22 5 14 Q-13 18 -33 0Z',
      grad(0,-13,0,16,['#7d9833','#476d24','#123216']));
     for(let k=0;k<5;k++)line(-9+k*6,1,4+k*7,9-k%2*18,1,'#c4de6c4d');
     line(-25,0,30,2,1.8,'#c5d8674d');c.restore()
    }
    line(-44,0,26,-2,2,'#afcb628c');c.restore()
   }
  }
  if(dish===2){
   well(-414,-164,544,286);well(146,-164,268,286);
   greens(270,-30,110,92);
   c.save();c.translate(-133,-69);
   oval(4,56,246,119,'#1a2a2a80');
   path('M-255 0 C-234 241 234 241 255 0Z',grad(-238,0,238,65,['#7c8784','#c6cdca','#fefff1','#b7c0bd','#828c87']));
   oval(0,0,255,129,grad(0,-129,0,130,['#848880','#f6f5e8','#dadfd7']),0,'#fffef3',8);
   oval(0,9,235,107,'#713619');
   c.beginPath();c.ellipse(0,9,232,105,0,0,2*pi);c.clip();
   for(let i=0;i<105;i++){
    const [a,b]=scatter(0,6,184,75);
    c.beginPath();c.moveTo(a-56,b);
    c.bezierCurveTo(a+40,b-81,a-41,b+67,a+68,b+10);
    finish(null,'#813e1f',10);finish(null,pick(['#edcd8b','#d4a566','#e4b66e','#f9edc4']),6)
   }
   oval(0,0,240,124,'#a955103d');
   for(let i=0;i<11;i++){
    const [a,b]=scatter(-55,-2,104,48);
    c.save();c.translate(a,b);c.rotate(r()*1.3-.7);
    path('M-39 13 L-42 -9 L-22 -30 L17 -24 L42 -3 L35 23 L-15 32Z',grad(0,-30,0,27,['#c77f44','#9d4b25','#622612','#3e190f']));
    for(let j=0;j<9;j++)line(-23,r()*17-21,18,r()*12-9,2,'#f1b16869');c.restore()
   }
   garnish(4,3,172,85,68);c.restore()
  }else{
   well(-414,-164,381,286);well(-16,-164,430,286);
   oval(-210,0,177,109,'#29313079');
   oval(-215,-19,167,108,grad(-241,-123,-201,90,['#fffef4','#f5f1e6','#aba594']));
   for(let i=0;i<1710;i++){
    const [a,b]=scatter(-215,-19,167,108);
    oval(a,b,4+r()*5,2+r()*2,pick(['#fffdf3','#f0ead9','#e2dfce','#faf7eb','#cfc9b8']),r()*pi)
   }
   greens(184,-104,163,45);
   oval(186,24,190,86,dish?'#b73b13':'#723618');
   if(dish===0){
    for(let j=0;j<2;j++)for(let i=0;i<5;i++){
     c.save();c.translate(54+i*62+j*18,-12+j*61);c.rotate(-.25+r()*.4);
     path('M-45 27 L-42 -19 Q-34 -49 9 -44 L45 -18 L39 33 Q13 48 -45 27Z',
      grad(0,-44,0,34,['#5f2312','#a95526','#f0c392','#d59868','#8e4728']),'#79381f',2);
     path('M-42 1 Q-51 -45 -11 -49 Q32 -53 45 -31 L41 16 Q3 31 -42 1Z',
      grad(-10,-42,0,19,['#5f1d0a','#b95d1b','#d88a34','#91360d','#6c210b']));
     for(let j=0;j<17;j++)oval(-34+r()*67,-34+r()*35,r()*3+1,1,'#4d1a0a80');
     line(-25,-19,5,-13,4,'#ffe1a982');c.restore()
    }
   }else{
    for(let j=0;j<98;j++){
     const [a,b]=scatter(187,18,162,69),tomato=j%4===0;
     c.save();c.translate(a,b);c.rotate(r()-.5);
     if(tomato){
      path('M-40 -8 Q-5 40 42 -3 Q41 -17 -40 -8Z',grad(0,-8,0,16,['#ff9760','#dd3613','#992609']));
      line(-30,-5,22,-7,2,'#ffb782');
     }else path('M-36 -2 Q-21 -18 -3 -12 Q5 -17 20 -8 Q38 -15 38 4 Q17 23 -2 12 Q-23 22 -36 -2Z',
      grad(0,-12,0,12,['#fff0ae','#ffd04a','#d77a23']));
     c.restore()
    }
   }
   garnish(184,22,149,71,42)
  }
  grip(-1,true);grip(1,true);return surface
 }
 return function drawTray27(ctx,dishIndex,sway=0,lift=1,time=0){
  if(lift<=0)return;
  if(!cached||recipe!==dishIndex){cached=paint(dishIndex);recipe=dishIndex}
  const {width:w,height:h}=ctx.canvas,b=Math.max(-1,Math.min(1,sway)),up=Math.min(1,lift);
  const tall=h>w*1.1,scale=Math.min(w*(tall?.00083:.00063),h*.00112);
  ctx.save();
  ctx.translate(w*.5+b*12*scale,h-(tall?Math.min(h*.215,scale*512)*up:0)+scale*(370-643*up+Math.sin(time*4)*3));
  ctx.rotate(b*.158);ctx.scale(scale,scale);ctx.drawImage(cached,-720,-280);ctx.restore()
 }
})();
