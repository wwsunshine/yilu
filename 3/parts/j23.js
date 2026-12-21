
/* All positions are expressed in a continuous world before the two viewports crop it.
   The still layer holds the art, the next two layers carry motion and live lettering. */
(function(W){
'use strict';
const A=W.After={},F=W.fete,{PI,min,max,sin,cos,abs,exp,sqrt}=Math,TAU=2*PI;
const sat=A.sat=z=>z<0?0:z>1?1:z;
const smooth=A.s=(a,b,n)=>{const v=sat((n-a)/(b-a));return v*v*(3-2*v)};
A.mix=(a,b,x)=>a+(b-a)*x;
A.cycle=(t,d)=>((t%d)+d)%d;
A.cvs=(w,h)=>{const el=document.createElement('canvas');el.width=max(1,Math.round(w));el.height=max(1,Math.round(h));return el};
A.alpha=(g,p,fn)=>{if(p<=.001)return;g.save();g.globalAlpha*=sat(p);fn();g.restore()};
A.light=(g,fn)=>{g.save();g.globalCompositeOperation='lighter';fn();g.restore()};
const {alpha,light,cvs}=A;
const rng=W.random(21872),seeds=A.seeds=Array.from({length:2700},()=>[rng(),rng(),rng(),rng(),rng(),rng()]);
const haloCache=new Map();
const dot=A.dot=(g,x,y,r,ink,a,k=1)=>{
 if(a<.004||r<=0)return;
 let img=haloCache.get(ink);
 if(!img){
   const size=176,b=size/2;img=cvs(size,size);
   const c=img.getContext('2d'),v=c.createRadialGradient(b,b,0,b,b,b);
   for(const [p,q] of [[0,'ff'],[.075,'db'],[.19,'86'],[.38,'43'],[.63,'1e'],[.84,'07'],[1,'00']])v.addColorStop(p,ink+q);
   c.fillStyle=v;c.fillRect(0,0,size,size);
   if(haloCache.size>99)haloCache.clear();
   haloCache.set(ink,img)
 }
 const old=g.globalAlpha;
 g.globalAlpha*=sat(a);g.drawImage(img,x-r,y-r*k,2*r,2*r*k);g.globalAlpha=old
};
const spark=A.spark=(g,x,y,r,col,a)=>{
 if(a<.01||r<.05)return;
 const old=g.globalAlpha;g.globalAlpha*=sat(a);g.fillStyle=col;
 if(r<1)g.fillRect(x-r,y-r,r+r,r+r);
 else{g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
 g.globalAlpha=old
};
const gleam=A.gleam=(g,x,y,r,col,a,k=0)=>{
 if(a<.003||r<.01)return;
 dot(g,x,y,r*2.9,col,.38*a);
 g.save();g.translate(x,y);g.rotate(k);g.scale(r*.71,r);
 g.globalAlpha*=sat(a);g.fillStyle=col;g.beginPath();
 g.moveTo(0,-1);g.bezierCurveTo(.042,-.15,.096,-.05,1,0);g.bezierCurveTo(.096,.05,.042,.15,0,1);
 g.bezierCurveTo(-.042,.15,-.096,.05,-1,0);g.bezierCurveTo(-.096,-.05,-.042,-.15,0,-1);
 g.fill();g.restore()
};
A.line=(g,arr,w,col,a=1)=>{
 if(a<.003||arr.length<2)return;
 const old=g.globalAlpha;g.globalAlpha*=sat(a);g.strokeStyle=col;g.lineWidth=max(.15,w);g.lineCap='round';g.lineJoin='round';
 g.beginPath();g.moveTo(...arr[0]);for(let i=1;i<arr.length;i++)g.lineTo(...arr[i]);g.stroke();g.globalAlpha=old
};
A.wash=(g,x,y,w,h,col,p=1)=>{if(p<=.002)return;const a=g.globalAlpha;g.globalAlpha*=sat(p);g.fillStyle=col;g.fillRect(x,y,w,h);g.globalAlpha=a};
A.trail=(g,f,at,u,tail,ink,energy,lite,n=528)=>{
 if(u<=0||u>1+tail||energy<.004)return;
 const k=min(f.H/724,f.W/1510),p=energy*smooth(0,.064,u)*smooth(1+tail,1,u),m=lite?n*.43:n;
 light(g,()=>{
   const line=[];for(let i=0;i<80;i++){
     const q=u-i/79*tail;if(q>=0&&q<=1)line.push(at(q))
   }
   A.line(g,line,k*1.32,ink,p*.67);
   for(let i=0;i<m;i++){
     const [a,b,c,d,e,h]=seeds[i],pos=u-a*tail;
     if(pos<0||pos>1)continue;
     const [x,y]=at(pos);if(x<f.D-60||x>f.D+f.w+60)continue;
     const off=k*(2+49*a*a);
     const xx=x+off*(b-.5),yy=y+off*(c-.5+sin(9*pos+13*h)*.29);
     const power=p*(1-a)*(.37+.63*sin(21*e+28*u)**2);
     if(i%75===0)gleam(g,xx,yy,k*(6+9*b),'#fff4d6',power);
     else if(i%5===0)dot(g,xx,yy,k*(3+9*h),ink,power);
     else spark(g,xx,yy,k*(.46+1.45*d),i%4?ink:'#fffcf1',power)
   }
   if(u<=1){const [x,y]=at(u);dot(g,x,y,k*68,ink,p*.67);gleam(g,x,y,k*22,'#fffae9',p)}
 })
};
A.sky=(g,f,t,energy,lite,top=.83)=>{
 if(energy<=0)return;
 const u=min(f.H/724,f.W/1448);
 light(g,()=>{
  for(let i=0;i<(lite?111:348);i++){
   const [x0,y0,z,h,b,phi]=seeds[i+85],x=x0*f.W+sin(t*.25+phi*8)*u*7;
   if(x<f.D-22||x>f.D+f.w+22)continue;
   const y=y0*top*f.H+u*8*sin(t*.46+b*9);
   const v=energy*pow2(sin(t*(.48+h*.89)+phi*16))*(.17+.74*z);
   if(b>.967)gleam(g,x,y,u*(2+h*7),'#fff4d5',v,.17*cos(t));
   else if(h>.8)dot(g,x,y,u*(2+z*5),'#ffe4b4',v);
   else spark(g,x,y,u*(.55+.81*h),'#ecf7ff',v)
  }
 })
};
const pow2=x=>x*x;
const urls={festival:'./assets/festival.webp',lagoon:'./assets/lagoon.webp',beacon:'./assets/beacon.webp',astrolabe:'./assets/astrolabe.webp',gateaux:'./assets/gateaux.webp',navigator:'./assets/navigator.webp',
 filmMark:'./assets/film-titles.webp',penMark:'./assets/pen-titles.webp',
 polar:'./assets/boreal.webp',petal:'./assets/sakura.webp',longRoad:'./assets/midnight.webp',bright:'./assets/summer.webp'};
const oldUrl=F.url;F.url=key=>urls[key]||oldUrl(key);
A.key=o=>o.scene==='n'?'festival':o.scene==='b'?'lagoon':['beacon','polar',o.starry?'petal':'bright','longRoad'][o.color];
A.prepare=a=>{
 const o=a.opts;
 a.fetch(A.key(o));
 W.North.prime(a,o);
 if(o.font<2)a.fetch(o.font?'penMark':'filmMark');
 a.greetingVisible=false;a.rewind=null;a._labelKey=null;
};
A.arrived=(a,key)=>{
 if(key===a.assetKey||!urls[key])return false;
 if(key==='filmMark'||key==='penMark')a._labelKey=null;
 return true
};
// Keep the plate's native proportions around its hero. Copy-space handles wider dashboards.
function fit(f,key){
 const {W:w,H:h,portrait:m}=f;
 let x=0,y=0,sw=w,sh=h;
 if(key==='argent'){
   const k=m?min(h*.535/724,w*.88/997):min(h/724,w*.478/1049);
   sw=k*2172;sh=k*724;
   x=w*(m?.5:.251)-559*k;
   y=(m?h*.689:h*.51)-sh*.51;
   if(!m&&abs(f.aspect-3)<.125){sw=h*3;sh=h;x=(w-sw)*.25;y=0}
 }else if(m){
   sh=min(h*.78,w*1.575);sw=sh*2.033;x=(w-sw)*.53;y=h-sh
 }
 const X=i=>x+i*sw/2172,Y=i=>y+i*sh/724;
 return {x,y,sw,sh,X,Y}
}
A.fit=fit;
// Keep each hero at its native scale. The adjacent stretches of empty sky
// accommodate a wider windshield without a repeated motif at either edge.
const plates=new Map();
function paintBackdrop(g,f,img,key){
 const {x,y,sw,sh,X,Y}=fit(f,key),{W:w,H:h}=f,iw=img.width,ih=img.height;
 const ink=['#090e25','#263c58','#0d1930'];
 const shade=g.createLinearGradient(0,0,0,h);
 shade.addColorStop(0,ink[0]);shade.addColorStop(.57,ink[1]);shade.addColorStop(1,ink[2]);
 g.fillStyle=shade;g.fillRect(f.D-1,0,f.w+2,h);
 g.drawImage(img,0,0,iw,ih,x,y,sw,sh);
 if(y>1.25){
   const v=g.createLinearGradient(0,0,0,y+sh*.227);
   v.addColorStop(0,ink[0]);v.addColorStop(y/(y+sh*.227),ink[1]);
   v.addColorStop(1,ink[1]+'00');g.fillStyle=v;g.fillRect(0,0,w,h)
 }
 if(y+sh<h-1.5){
   const low=g.createLinearGradient(0,Y(625),0,h);
   low.addColorStop(0,ink[2]+'00');low.addColorStop(.48,ink[2]+'35');low.addColorStop(1,ink[2]+'e8');
   g.fillStyle=low;g.fillRect(0,Y(625),w,h)
 }
}
A.plate=(g,f,img,key,dim=1)=>{
 if(!img||dim<=.001)return;
 if(dim>.999){
    g.save();paintBackdrop(g,f,img,key);g.restore();return
 }
 const scale=min(1.45,g.canvas.width/f.w,1896/f.w,1110/f.h);
 const id=[f.w,f.D,f.H,f.portrait,key,Math.round(100*scale)].join('/');
 let cache=plates.get(id);
 if(!cache){
   if(plates.size>=3)plates.delete(plates.keys().next().value);
   cache=cvs(f.w*scale,f.H*scale);
   const c=cache.getContext('2d');c.setTransform(cache.width/f.w,0,0,cache.height/f.H,-f.D*cache.width/f.w,0);
   paintBackdrop(c,f,img,key);plates.set(id,cache)
 }
 alpha(g,dim,()=>g.drawImage(cache,0,0,cache.width,cache.height,f.D,0,f.w,f.H))
};
A.back=a=>{
 const {f,vista:g}=a;
 g.save();g.translate(-f.D,0);g.fillStyle='#08172c';g.fillRect(0,0,f.W,f.H);
 if(W.North.isPlate(a))W.North.back(a,g);
 else A.plate(g,f,a.images[a.assetKey],a.assetKey);
 if(a.assetKey==='bright')W.Encore.grove(g,a);
 g.restore();a._labelKey=null
};
A.draw=(a,t,clock,paused)=>{
 const {f,sky:g,glint:front,opts:o}=a;
 const k=o.scene;
 const phase=k==='b'?A.birthdayTime(a,t,clock):k==='n'?A.showAge(a,t,clock):A.driveAge(a,t,clock);
 a.phase=phase;
 g.save();front.save();g.translate(-f.D,0);front.translate(-f.D,0);
 W.North.sky(a,g,t,clock,phase);
 if(k==='b')W.North.birthday(a,g,front,t,clock,phase);
 if(k==='c')A.car(a,g,front,t,clock,phase);
 if(k==='n'){
   W.North.midnight(a,g,front,t,clock,phase);
   if(clock.duet?.guided)phase.title*=1-A.s(34.54,35.99,clock.duet.q);
 }
 W.Encore.paint(a,g,front,t,clock,phase);
 W.North.near(a,front,t,phase);
 const p=F.swatches[o.color%3];
 if(a.fire.taps.length){
    a.fire.taps=a.fire.taps.filter(q=>t-q.t<3.3&&q.t<=t+.1);
    light(g,()=>{for(const tap of a.fire.taps){
      if(k==='c')F.petals(g,f,p,tap,t,a);
      else F.touchBloom(g,f,o,p,tap,t,a)
    }})
 }
 if(o.font<2&&k!=='b'&&(o.sign||o.sub||o.clock&&k==='n'||(o.verse||'').length>15||k==='n'&&o.title)){
    const dx=f.portrait?f.W*.5:f.W*.222,dy=f.portrait?f.H*.22:f.H*(k==='c'?.64:.672);
    const rad=f.W*(f.portrait?.76:.311);
    g.save();g.translate(dx,dy);g.scale(1,f.H*(f.portrait?.278:.55)/rad);
    const shade=g.createRadialGradient(0,0,0,0,0,rad);
    shade.addColorStop(0,'#031327b3');shade.addColorStop(.49,'#05163384');shade.addColorStop(1,'#05163100');
    A.wash(g,-rad,-rad,2*rad,2*rad,shade,phase.title);g.restore()
 }
 g.restore();front.restore();
 A.typeset(a,t,clock,phase);
 if(o.dream)a.dream.ink(front,f,p,t,o.color%3,a.lite);
};
})(window.Winter);

