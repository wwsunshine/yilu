
/* The lighthouse and the vehicle share one light cue. The measured orbit,
   tyre contact plane, badges and surface of the car remain photographic. */
(function(W){
'use strict';
const A=W.After,L=W.North,{sin,cos,min,max,sqrt,abs,PI,pow}=Math,TAU=2*PI;
const {s,mix,sat,dot,line,spark,gleam,light,alpha,seeds,trail,cycle,cvs}=A;
const amber='#ffc071',gold='#ffdc92',white='#fffce0',ice='#98edff';
function beacon(a,g,t,p,box){
 const {f,opts:o}=a,{W:w,H:h}=f,{X,Y,sw,sh,water}=L.fit(a);
 const x=X(317),y=Y(253),k=min(sw/2100,sh/668);
 const azimuth=TAU*(p.active?(p.age-1.457):t)/11.7;
 const strength=pow(.5+.5*cos(azimuth),4);
 const start=p.active?.24+.76*s(.03,.946,p.age):1;
 light(g,()=>{
   dot(g,x,y,102*k,amber,.74*start);dot(g,x,y,34*k,white,.84*start);
   dot(g,x,y,127*k,amber,.23+.54*strength,.069);
   gleam(g,x,y,14*k,white,start);
   if(!o.dream)return;
   const len=w*(.587+.183*sin(azimuth));
   const y1=y+h*(.088*sin(azimuth)-.062),r=h*.159;
   const grad=g.createLinearGradient(x,y,x+len,y1);
   for(let [q,c] of [[0,'#ffbd6fa1'],[.15,'#ffc66b65'],[.59,'#ffad741f'],[1,'#ffcf7800']])grad.addColorStop(q,c);
   alpha(g,(.28+.72*strength)*start,()=>{
     for(let i=0;i<4;i++){
       const size=(.25+.249*i)*r;
       g.beginPath();g.moveTo(x,y-4*k);g.lineTo(x+len,y1-size);g.lineTo(x+len,y1+size);g.lineTo(x,y+4*k);g.closePath();
       g.fillStyle=grad;alpha(g,i===0?.39:.18,()=>g.fill())
     }
   });
   L.mirror(g,f,x,water,87*k,t,amber,start*(.54+.38*strength),37,a.lite?19:62)
 });
 if(!o.sky||!o.dream)return;
 const age=p.active?p.age:cycle(f.dual?t+2.19:p.age+2.19,11.7);
 const carX=box.cx-.158*box.width,carY=box.foot-.576*box.height;
 const flicker=q=>[mix(x,carX,q),mix(y,carY,q)+h*.098*sin(PI*q)-h*.041*sin(TAU*q)];
 trail(g,f,flicker,(age+.013)/1.36,.316,gold,.956,a.lite,359);
 const answer=q=>[mix(carX,x,q),mix(carY,y,q)+h*(.143*sin(PI*q)-.078*sin(TAU*q))];
 trail(g,f,answer,(age-1.52)/2.36,.242,ice,.872,a.lite,316)
}
// Light laid over the wet road in perspective. The two strands converge at
// the distant jetty and separate towards the viewer.
function highway(a,g,t,p,box){
 const {f,opts:o}=a,{W:w,H:h,portrait:m}=f,k=L.unit(f);
 const startX=.3*w,startY=L.isPlate(a)?L.fit(a).Y(468):.722*h;
 const ink=L.tint(o),cx=box.cx,cy=box.foot;
 const u=p.active?p.age:cycle(f.dual?t+3.98:p.age+3.98,14.86);
 const on=p.active?s(.264,2.86,u):1;
 const path=(q,b)=>{
   const bend=sin(PI*q);
   const x=mix(startX,cx,q)+w*(.048*sin(2*PI*q)-.123*sin(2.7*PI*q)*bend);
   const y=mix(startY,cy-.018*h,q)+h*(.083*bend+.074*sin(1.956*PI*q)*q);
   return [x+b*w*.053*q*q,y+b*h*.033*q*q]
 };
 light(g,()=>{
    dot(g,cx,cy-.27*box.height,box.width*.822,ink,.27*on,.437);
    dot(g,cx,cy,box.width*.76,ice,.62*on,.112);
    if(!o.dream||!o.sky||m||on<.002)return;
    for(let j=-1;j<=1;j++){
       const arr=[];
       for(let i=0;i<99;i++)arr.push(path(i/98,j));
       line(g,arr,k*(j?.68:1.65),j===1?ice:gold,.426*on);
       line(g,arr,6.9*k,j===1?ice:amber,.073*on)
    }
    for(let i=0;i<(a.lite?141:455);i++){
       const [r,b,d,u,v,z]=seeds[748+i],q=cycle(r+t*.081,1);
       const [x,y]=path(q,i%3-1+(b-.5)*.49);
       if(!L.on(f,x))continue;
       const energy=sin(q*PI)*(.35+.59*sin(t*2.039+v*24)**2)*on;
       const size=k*(.61+q)*(1.1+4.4*z);
       dot(g,x,y+h*.007*q*(u-.5),size,i%3?gold:ice,energy,.385);
       if(i%17===1)dot(g,x,y+h*.017*q,size*3.47,gold,.4*energy,.65);
       if(i%41===0)gleam(g,x,y,5.3*k,white,energy)
    }
 });
 if(o.dream&&o.sky&&!m){
    for(let j=0;j<2;j++)trail(g,f,v=>path(v,j?1:-1),cycle(u-1.44-j*.21,9.37)/3.1,.271,j?ice:gold,.87,a.lite,311)
 }
}
// A small flock of paper sky lanterns. Each one has a seam, a luminous
// lower opening and an internal flame. Their reflections stay at the water.
let silk;
function lantern(){
 if(silk)return silk;
 silk=cvs(112,140);const g=silk.getContext('2d');
 const paper=g.createLinearGradient(0,8,0,137);
 for(const [p,c] of [[0,'#ed7640'],[.269,'#ffa14d'],[.66,'#ffd77a'],[.887,'#fff8ce'],[1,'#ffb541']])paper.addColorStop(p,c);
 g.beginPath();g.moveTo(22,23);g.bezierCurveTo(26,1,89,4,93,24);g.bezierCurveTo(103,61,89,107,78,122);
 g.quadraticCurveTo(56,132,34,122);g.bezierCurveTo(23,106,11,51,22,23);g.fillStyle=paper;g.fill();
 g.strokeStyle='#f79b5f';g.lineWidth=3;g.stroke();
 for(const a of [0,1]){
    g.beginPath();g.moveTo(56,11);g.quadraticCurveTo(a?91:21,19,a?68:44,121);g.strokeStyle='#c0452244';g.lineWidth=2.23;g.stroke()
 }
 g.beginPath();g.ellipse(56,122,22,6,0,0,TAU);g.fillStyle='#d66d32';g.fill();
 light(g,()=>{dot(g,56,117,33,amber,.86);dot(g,56,119,16,white,1)});
 return silk
}
function ascend(a,g,t,p,box){
 const {f,opts:o,lite}=a,{W:w,H:h,portrait:m}=f,k=L.unit(f);
 if(!o.dream||!o.sky||!o.lights)return;
 const time=p.active?p.age+18.04:t;
 const n=m?14:lite?24:43;
 const water=L.isPlate(a)?L.fit(a).water:h*.74;
 const blend=p.active?.43+.57*s(.73,3.62,p.age):1;
 for(let i=0;i<n;i++){
   const [r,b,c,e,q,z]=seeds[210+i];
   const l=cycle(b+time*(.019+.024*r),1);
   const size=k*(5+z*z*23)*(.376+l*.743);
   const x=w*(.376+c*.592+.072*l+.024*sin(t*.228+q*18));
   if(!L.on(f,x,5*size))continue;
   const y=mix(water-.054*h,-.084*h,l)+.024*h*sin(e*23+t*.3);
   const amp=s(.0,.21,l)*s(1,.818,l)*blend*(.52+.48*z);
   if(amp<=.01)continue;
   alpha(g,amp,()=>{
      g.translate(x,y);g.rotate(.16*sin(time*.74+q*63)+.041);
      g.drawImage(lantern(),-.422*size,-size*.56,size*.844,size*1.09)
   });
   light(g,()=>{
      dot(g,x,y+size*.146,size*2.38,amber,amp*(.64+.17*sin(t*3.11+e*56)));
      dot(g,x,y+.31*size,.591*size,white,amp*.87);
      if(c<.314&&q>.44)L.mirror(g,f,x,water,2.3*size,t,amber,amp*.56,i*31,11)
   })
 }
}
L.road=(a,g,t,p,box)=>{
 const {opts:o,f}=a;
 if(o.lights){
    if(L.isPlate(a))beacon(a,g,t,p,box);
    highway(a,g,t,p,box)
 }
 ascend(a,g,t,p,box);
 if(!L.isPlate(a)||o.dream)W.Encore.road(a,g,t,p,box);
};
})(window.Winter);

(function(W){
'use strict';
const L=W.North,A=W.After,{min,max,sin,cos,abs,PI}=Math;
const {s,dot,gleam,line,spark,light,seeds,cycle,trail,sat}=A;
const amber='#ffd084',pearl='#fffce1',sky='#9deeff';
// The carrier and its wake are drawn in the shared panorama foreground.
function pathLights(a,g,t,p,box){
 const {f,opts:o}=a,{W:w,H:h,portrait:m}=f,{cx,foot}=box;
 const unit=L.unit(f);
 const ink=L.tint(o);
 const end=a.take?.span===36?27.66:a.take?12.19:o.period+1.89;
 let q=p.active?p.age-end:cycle(t,18.72)-11.1;
 if(q<-.02||q>=6.09)return;
 const r=m?min(w*.418,h*.287):min(w*.231,h*.5);
 for(const d of [-1,1]){
    const path=u=>[cx+d*r*sin(PI*u),foot-h*.041-(box.height+.116*h)*(.5-.5*cos(PI*u))-.054*h*sin(PI*u*2)];
    trail(g,f,path,q/2.32,.312,d>0?ink:sky,.891,a.lite,351);
 }
 if(q<2.01)return;
 const power=s(2.017,2.369,q)*s(5.6,2.73,q);
 const hi=foot-box.height-.157*h;
 light(g,()=>{
    dot(g,cx,hi,h*.182,amber,.51*power);gleam(g,cx,hi,h*.069,pearl,.99*power);
    dot(g,cx,hi,r*.775,amber,.41*power,.042)
 });
 if(!m&&o.sky)for(const [u,v,size,age,seed,tint] of [[.541,.193,.258,2.37,42,0],[.884,.226,.148,2.77,71,1],[.679,.161,.164,3.46,29,2]]){
   A.bloom(g,f,u*w,h*v,foot,size*unit*700,q-age,seed,tint,.777,a.lite,'silk',false)
 }
}
L.drive=(a,g,t,p,box)=>{
 if(!a.opts.dream||!a.opts.lights||!a.opts.sky)return;
 pathLights(a,g,t,p,box)
};
})(window.Winter);

(function(W){
'use strict';
const A=W.After,{max,min,sin,cos,PI}=Math;
W.North.bodywork=(a,g,img,box,t,p)=>{
 const {d}=box;
 if(p.warm<.36||a.lite)return;
 const v=A.cycle(p.active?p.age+3.79:t,11.7),q=v/11.7;
 const drift=sin(p.az*PI/18+.49);
 // Narrow highlights are clipped to the real photographic alpha, even
 // during a touch drag between two neighbouring turntable angles.
 let mask=a._coast;
 if(!mask||mask.height!==img.height)mask=a._coast=A.cvs(img.width,img.height);
 const c=mask.getContext('2d');
 c.globalCompositeOperation='copy';c.drawImage(img,0,0);c.globalCompositeOperation='source-in';
 const u=d.center+d.width*(q*1.68-.86+.108*drift),y=d.top+.231*(d.floor-d.top);
 const strip=c.createLinearGradient(u-.111*d.width,y,u+.097*d.width,y+.021*d.width);
 const tint=a.opts.color===2?'#fed7df':'#b3eafa';
 for(const [s,col] of [[0,tint+'00'],[.27,tint+'17'],[.483,'#ffdbad2d'],[.592,tint+'13'],[1,tint+'00']])strip.addColorStop(s,col);
 c.fillStyle=strip;c.fillRect(0,0,img.width,img.height);
 c.globalCompositeOperation='destination-in';
 const decay=c.createLinearGradient(0,d.top,0,d.floor);
 for(const [s,col] of [[0,'#fff'],[.2,'#fff6'],[.42,'#fff'],[.67,'#fff4'],[.88,'#fff0']])decay.addColorStop(s,col);
 c.fillStyle=decay;c.fillRect(0,0,img.width,img.height);
 A.light(g,()=>A.alpha(g,.87*sin(PI*q)**2*p.warm,()=>g.drawImage(mask,0,0)))
};
})(window.Winter);

