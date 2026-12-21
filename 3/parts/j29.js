
/* Light on actual photographed vehicles. The horizon grades and wet-sand
   reflections are animated in local vehicle coordinates, after Orbit.sample. */
(function(W){
'use strict';
const A=W.After,F=W.fete,{alpha,light,s,mix,dot,gleam,spark,line,trail,seeds,cycle,cvs,sat}=A;
const {PI,cos,sin,abs,sqrt,max,min,pow,exp,floor,round}=Math,tau=2*PI;
const palette=[['#ffc09c','#98eaff','#ff977e'],['#6cffe1','#bafff5','#8fd5f8'],['#ffaacf','#ffebe7','#f57ea9'],['#ffceaf','#c3dfff','#d26d84']];
function travel(time,period){
 const k=sat(time/period),u=.088;
 if(k<u)return k*k/(2*u*(1-u));
 if(k>1-u)return 1-(1-k)*(1-k)/(2*u*(1-u));
 return (k-u*.5)/(1-u)
}
A.driveAge=(a,t,c)=>{
 const {opts:o,car}=a;
 if(car.start==null)car.start=t;
 const active=c.premiere!=null,age=active?c.premiere:max(0,t-car.start);
 const lastLight=c.duet?1-s(34.25,35.99,age):1;
 const warm=active?s(1.05,3.25,age)*lastLight:1;
 const title=active?s(2.58,4.22,age)*lastLight:1;
 const lamp=active?s(.145,1.375,age)*lastLight:1;
 let az=o.angle;
 if(car.drag!==null)az=car.drag;
 else if(active){
   const delta=o.angle>18?o.angle-36:o.angle;
   if(c.duet){
     // Respect the owner's speed and parked angle, including a slow orbit
     // spanning multiple loops. The next ignition never resets the bearing.
     if(o.turn)az=o.angle+36*cycle(t,o.period)/o.period;
   }else if(c.take){
     const long=c.take.span===36;
     const begin=long?5.2:3.65,finish=long?29.42:14;
     if(o.turn)az=travel(age-begin,finish-begin)*(36+delta);
     else az=s(3.12,long?7.66:5.72,age)*delta;
   }else if(o.turn)az=travel(age-4.52,o.period)*(36+delta);
   else az=s(4.39,7.96,age)*delta;
 }else if(o.turn){
   const time=a.f.dual?cycle(t,o.period)+.465:max(0,age-2.9);
   // Smooth the first start without changing the subsequent seconds per turn.
   const span=.93,move=a.f.dual?time-.465:time<span?time*time/(2*span):time-span*.5;
   az=o.angle+36*move/o.period
 }
 az=cycle(az,36);
 return {age,active,az,warm,title,lamp,lightPath:active?age:cycle(a.f.dual?t+1.17:age+1.2,15.8)}
};
function ground(model,az){
 const u=Math.floor(az),v=az-u,data=W.geometry[model],a=data[u],b=data[(u+1)%36];
 function at(n){return mix(a[n],b[n],v)}
 function match(hull,x){
   if(x<hull[0][0])return hull[0][1];
   if(x>=hull[hull.length-1][0])return hull[hull.length-1][1];
   for(let i=1;i<hull.length;i++)if(hull[i][0]>=x){
      const [q,p]=hull[i-1],[s,t]=hull[i];
      return mix(p,t,(x-q)/(s-q))
   }
   return hull[0][1]
 }
 const left=at(1),right=at(3);
 return {left,right,top:at(2),floor:at(4),h:at(0),width:right-left,center:(left+right)*.5,
   base:x=>mix(match(a[5],x),match(b[5],x),v)-7,
   bow:mix(W.views[model][u][2],W.views[model][(u+1)%36][2],v)/256*at(0)}
}
F.carFrame=(f,i,az=0)=>{
 const {W:w,H:h,portrait:m}=f,d=ground(i,az);
 const cx=w*(m?.5:f.aspect<2.12?.733:.743),foot=h*(m?.818:.833);
 const k=m?min(w*.843/d.width,w*.00106,h*.000864):min(w*.000552,h*.001421,w*.449/d.width);
 return {cx,foot,width:d.width*k,height:(d.floor-d.top)*k,x:cx-d.center*k,y:foot-(d.floor-4)*k,k,d}
};
F.hit=(a,x,y)=>{
 const {cx,foot,width,height}=F.carFrame(a.f,a.opts.model,a.car.current);
 return abs(x+a.f.D-cx)<width*.527&&y>=foot-height*1.067&&y<foot+.044*a.f.H
};
function paint(a,source,angle,d){
 const o=a.opts,{model}=o;
 const tag=[model,o.color,o.starry,Math.round(angle*500)].join('-');
 let out=a.paintCar;
 if(!out||out.height!==source.height)out=a.paintCar=cvs(1320,source.height);
 if(tag===a._paintKey&&source===a._paintSrc)return out;
 a._paintKey=tag;a._paintSrc=source;
 const g=out.getContext('2d'),w=out.width,h=out.height;
 g.globalCompositeOperation='copy';g.drawImage(source,0,0,w,h);
 g.globalCompositeOperation='source-atop';
 const sky=g.createLinearGradient(0,55,30,452);
 const night=o.starry||o.color===1;
 const edge=palette[o.color];
 for(const [s,t] of [[0,edge[0]+'81'],[.24,night?'#21487e68':'#4b60853b'],[.35,'#6386a12d'],[.44,edge[0]+'28'],[.57,edge[2]+'29'],[.75,'#162f5652'],[1,'#09182d68']])sky.addColorStop(s,t);
 g.fillStyle=sky;g.fillRect(0,0,w,h);
 const path=cycle(angle,36);
 const side=.67+.24*sin(.3*path+1.5);
 const strip=g.createLinearGradient(732,197,743,288);
 for(const [p,st] of [[0,'00'],[.24,'1f'],[.432,'55'],[.53,'85'],[.76,'3a'],[1,'00']])strip.addColorStop(p,edge[0]+st);
 // The local surface is recycled across all 36 sectors.
 let mid=a._gloss;
 if(!mid||mid.height!==h)mid=a._gloss=cvs(w,h);
 const c=mid.getContext('2d');c.globalCompositeOperation='copy';c.fillStyle=strip;c.fillRect(0,0,w,h);
 const fall=c.createLinearGradient(d.center-78,0,d.center+d.width*.322,0);
 fall.addColorStop(0,'#0000');fall.addColorStop(1,'#000');
 c.globalCompositeOperation='destination-in';c.fillStyle=fall;c.fillRect(0,0,w,h);
 alpha(g,side,()=>g.drawImage(mid,0,0));
 const primary=s(1.08,.022,min(path,36-path));
 if(primary>.001){
   const glass=new Path2D([
     'M367 198 C404 161 463 113 503 99 C558 95 692 97 742 102 Q715 150 684 202 C599 202 471 203 367 198Z',
     'M420 202 Q482 153 528 120 Q609 105 715 125 L692 199 Q560 196 420 202Z',
     'M365 193 Q426 143 500 118 Q557 109 669 109 L609 186 Q498 185 365 193Z'
   ][model]);
   const shade=g.createLinearGradient(491,89,506,210);
   for(const [k,col] of [[0,'#19284272'],[.34,'#14294697'],[.72,'#103051ad'],[.92,'#643b4357'],[1,'#25203452']])shade.addColorStop(k,col);
   alpha(g,primary,()=>{g.fillStyle=shade;g.fill(glass)});
 }
 const tint=g.createLinearGradient(574,d.top-12,578,d.top+57);
 tint.addColorStop(0,edge[0]+'75');tint.addColorStop(.43,edge[0]+'62');tint.addColorStop(.91,edge[0]+'00');
 g.fillStyle=tint;g.fillRect(0,47,w,129);
 g.fillStyle=night?'#061a3c4a':'#08183924';g.fillRect(0,0,w,h);
 if(o.color===0){
   // Cool reflections follow the roof, the amber edge belongs to the harbour.
   const wash=g.createLinearGradient(d.left,d.top,d.right,d.top+60);
   for(const [u,c] of [[0,'#ffb97546'],[.22,'#dda57418'],[.45,'#bde7ed0b'],[.81,'#3aa99617'],[1,'#aad8ff4a']])wash.addColorStop(u,c);
   c.globalCompositeOperation='copy';c.fillStyle=wash;c.fillRect(0,0,w,h);
   const falloff=c.createLinearGradient(0,d.top,0,d.floor-3);
   for(const [u,col] of [[0,'#fff9'],[.24,'#fff'],[.61,'#fffb'],[.759,'#fff5'],[.917,'#fff0']])falloff.addColorStop(u,col);
   c.globalCompositeOperation='destination-in';c.fillStyle=falloff;c.fillRect(0,0,w,h);
   g.drawImage(mid,0,0);
   const sill=g.createLinearGradient(0,d.top-3,0,d.top+120);
   for(const [u,c] of [[0,'#ffeedf9e'],[.11,'#adf5fe6a'],[.26,'#adcfff17'],[.74,'#5fdadd00']])sill.addColorStop(u,c);
   g.fillStyle=sill;g.fillRect(0,0,w,h)
 }
 g.globalCompositeOperation='source-over';
 return out
}
function roadReflection(a,g,img,box,t,p){
 const {d}=box;
 // The support curve changes at every angle. A plane through the contact
 // points keeps the far tyres closer to the horizon throughout a full turn.
 const water=a._water|| (a._water=cvs(1320,335));
 if(a._waterTag!==a._paintKey||a._reflSrc!==a._paintSrc){
   a._waterTag=a._paintKey;a._reflSrc=a._paintSrc;
   const c=water.getContext('2d');
   c.save();c.clearRect(0,0,1320,335);c.translate(0,-299);
   const step=a.lite?10:5;
   for(let x=floor(d.left/step)*step-6;x<d.right+7;x+=step){
     const y=d.base(x+step/2);
     c.save();c.translate(x,y);c.scale(1,-.86);
     c.drawImage(img,x,0,step,img.height,0,-y,step,img.height);
     c.restore()
   }
   c.restore();c.globalCompositeOperation='destination-in';
   const fade=c.createLinearGradient(0,87,0,307);
   fade.addColorStop(0,'#e2d8d7e1');fade.addColorStop(.4,'#ddd8d88c');fade.addColorStop(.79,'#e0e0e029');fade.addColorStop(1,'#e0e0e000');
   c.fillStyle=fade;c.fillRect(0,0,1320,335);c.globalCompositeOperation='source-over'
 }
 const range=d.width+52;
 alpha(g,(a.opts.color===0?.64:.374)*p.warm,()=>{
   const n=a.lite?6:3;
   for(let i=44;i<322;i+=n){
      const dx=(.34+max(0,i-112)*.043)*sin(i*4.59+sin(i*.155+t*.91)+t*.27)*sin(i*1.32);
      g.drawImage(water,d.left-27,i,range,n,d.left-27+dx,i+299,range,n+.4)
   }
 });
 const base=d.floor-25;g.save();g.translate(d.center,base);g.scale(1,.147);
 const r=d.width*.677,under=g.createRadialGradient(0,0,d.width*.175,0,0,r);
 under.addColorStop(0,'#030719f4');under.addColorStop(.59,'#071124cd');under.addColorStop(1,'#14243c00');
 g.fillStyle=under;g.fillRect(-r,-r,2*r,2*r);g.restore();
 for(let j=0;j<9;j++){
   const x=mix(d.left+34,d.right-39,j/8);
   dot(g,x,d.base(x)-6,d.width*.216,'#03091b',.845,.148)
 }
}
// Front light bar control points measured on the three unrotated photographs.
const lamps=[
 [348,205.6,338,9.44,-2.6,[[266,314],[584,322]]],
 [278,249,336,11.81,-11.55,[[254,317],[559,335]]],
 [334,216,260,1.07,-4.11,[[278,321],[552,326]]]
];
F.companionLamp=(box,i)=>{
  const [x,y,w,b,dy]=lamps[i];
  return [box.x+box.k*(x+w*.5),box.y+box.k*(y+b+dy*.5)]
};
function lighting(g,o,p,t){
 const projection=s(.225,.001,min(p.az,36-p.az)),val=p.lamp;
 if(projection<.004||val<.003)return;
 const [x,y,w,b,dy,bulbs]=lamps[o.model],flash=p.active?sin(val*PI)*.69+.3*s(3.19,1.36,p.age):0;
 const coords=u=>[x+w*u,y+b*sin(u*PI)**.736+dy*u];
 alpha(g,projection,()=>light(g,()=>{
   const path=[];
   for(let i=0;i<=64;i++){
    const u=.5+(i/64-.5)*val,[xx,yy]=coords(u);
    path.push([xx,yy]);
    if(i%2===0)dot(g,xx,yy,16,'#bce5ff',.136*val,.84)
   }
   line(g,path,2.34,'#fefaf2',.723*val+flash);
   for(const i of [0,64]){
      const [xx,yy]=path[i];
      dot(g,xx,yy,121,'#a9ddff',val*(.27+flash),.059);
      dot(g,xx,yy,24,'#fff8e9',val*(.27+flash));
      if(flash>.06)gleam(g,xx,yy,16,'#fcffff',flash)
   }
   for(const [x,y] of bulbs){
      dot(g,x,y,32,'#e5f4ff',val*(.21+.37*flash),.655);
      dot(g,x,y,13,'#fffcfd',.6*val,.35)
   }
   if(o.lights&&o.sky){
     const x=cycle(t,6.77)/2.27;
     if(x<1){const p=coords(x);dot(g,p[0],p[1],22,'#ffedd7',sin(x*PI)*.65,.43)}
   }
 }))
}
function cast(a,g,t,p,box){
 const {opts:o,car}=a;
 const raw=car.sample(o.model,p.az,a.lite),source=raw||a.images['car'+o.model];
 if(!source)return;
 const {d,k,x,y}=box;
 const img=paint(a,source,p.az,d);g.save();g.translate(x,y);g.scale(k,k);
 roadReflection(a,g,img,box,t,p);g.drawImage(img,0,0);
 if(p.active&&o.lights)W.Encore.polish(a,g,img,p);
 if(o.lights&&o.dream)W.North.bodywork(a,g,img,box,t,p);
 if(o.ribbon&&a.images.bow){
   const bow=a.images.bow,bw=d.h*.349,bh=bw*bow.height/bow.width;
   alpha(g,s(.21,.89,p.warm),()=>g.drawImage(bow,d.center-bw*.5,d.bow-bh*.45,bw,bh))
 }
 if(p.warm<.999){
   let tint=a._carMask;
   if(!tint||tint.height!==img.height)tint=a._carMask=cvs(img.width,img.height);
   if(a._maskKey!==a._paintKey){
     const ctx=tint.getContext('2d');ctx.globalCompositeOperation='copy';ctx.drawImage(img,0,0);
     ctx.globalCompositeOperation='source-in';ctx.fillStyle='#030b1d';ctx.fillRect(0,0,img.width,img.height);
     a._maskKey=a._paintKey
   }
   alpha(g,(1-p.warm)*.88,()=>g.drawImage(tint,0,0))
 }
 lighting(g,o,p,t);g.restore()
}
const shore=[[1326,347],[1260,363],[1221,490],[1132,555],[1108,568],[1144,580],[1100,594],[990,616],[755,650],[454,683],[145,719]];
function onWind(a,g,t,p){
 const {opts:o,f}=a,{W:w,H:h}=f;
 if(!o.lights)return;
 const k=min(h/724,w/1395),ink=palette[o.color];
 if(o.starry||o.color===1||o.color===3)A.sky(g,f,t,.623,a.lite,.565);
 if(o.color===2||o.ribbon&&p.active){
   const petals=o.color===2,n=a.lite?33:78;
   const op=petals?.93:s(.94,1.85,p.age)*s(11,7.37,p.age);
   for(let i=0;i<n;i++){
     const [u,v,q,b,z,c]=seeds[i+1265],phase=cycle(v+t*(.054+.051*q),1);
     const x=cycle(u+.08*phase+.027*sin(5*phase+18*c),1)*w,y=h*phase;
     if(x<f.D-55||x>f.D+f.w+55||x<w*.41&&y<h*.65)continue;
     g.save();g.translate(x,y);g.rotate(q*3.1+t*(.64+b));
     g.scale(k*(4.27+6.83*b),k*(3+4.36*b)*cos(z*5+t*.9));
     g.fillStyle=petals?i%3?'#ffcad7':'#fff3e9':i%2?'#ffd898':'#fff8cb';
     g.globalAlpha*=op*pow(sin(PI*phase),.7);
     g.beginPath();g.moveTo(-1,0);g.bezierCurveTo(-.8,-1,.52,-.82,1,-.16);g.bezierCurveTo(.37,.47,-.1,1,-1,0);g.fill();g.restore()
   }
 }
 if(o.color===1&&o.sky){
   light(g,()=>{
     for(let j=0;j<97;j++){
       const x=w*(.071+j*.0088),v=sin(j*.059+t*.35);
       const y=h*(.096+.104*v+.052*sin(t*.51+j*.084));
       dot(g,x,y,22*k,ink[0],.063*(.65+.35*v),5.26)
     }
   })
 }
}
A.car=(a,g,front,t,c,p)=>{
 const f=a.f,o=a.opts,{W:w,H:h}=f,box=F.carFrame(f,o.model,p.az);
 const cool=g.createLinearGradient(0,0,0,h*.865);
 cool.addColorStop(0,'#0525480a');cool.addColorStop(.56,'#0621392e');cool.addColorStop(1,'#06173200');
 A.wash(g,0,0,w,h,cool);
 if(o.color!==0||o.starry){
   const grad=g.createLinearGradient(0,0,w,0);
   grad.addColorStop(0,o.starry?'#031126c2':'#03112679');grad.addColorStop(.481,'#05153238');grad.addColorStop(.91,'#03112610');
   A.wash(g,0,0,w,h,grad);
   if(o.starry)A.wash(g,0,0,w,h,'#04172c',.293)
 }
 A.wash(g,0,0,w,h,'#061027',(1-p.warm)*.47);
 W.North.road(a,g,t,p,box);
 if(p.warm<1)light(g,()=>dot(g,box.cx,box.foot-.39*box.height,box.width*1.06,palette[o.color][0],p.lamp*(1-p.warm)*.36,.572));
 if(o.color===2)onWind(a,g,t,p);
 if(box.cx+box.width*.732>f.D&&box.cx-box.width*.732<f.D+f.w&&a.car.model===o.model)cast(a,g,t,p,box);
 W.North.drive(a,front,t,p,box);
};
})(window.Winter);

