
/* Fine evergreen tips below the luminous particles. A small set of generated
   needle clusters is shared between the projected boughs of a rotating tree. */
(function(W){
'use strict';
const {PI,sin,cos,abs,hypot,max,min,sqrt}=Math,{step}=W.Wish;
const TAU=PI*2;
function foliage(p,n){
 const c=document.createElement('canvas');c.width=296;c.height=152;
 const g=c.getContext('2d'),r=W.random(8312+n);
 function tip(x,y,len,a,w,colors){
   const u=cos(a),v=sin(a);
   g.beginPath();g.moveTo(x-v*w,y+u*w);
   g.quadraticCurveTo(x+len*.51*u-v*w,y+len*.59*v+u*w,x+len*u,y+len*v);
   g.quadraticCurveTo(x+len*.45*u+v*w,y+len*.57*v-u*w,x+v*w,y-u*w);g.fillStyle=colors;g.fill();
 }
 function twig(x,y,len,angle,bright){
   const vx=cos(angle),vy=sin(angle);
   tip(x,y,len,angle,3.55,p[0]);
   for(let k=0;k<63;k++){
      const q=k/65,l=(.17+.95*r())*(.96-.39*q),X=x+q*len*vx,Y=y+q*len*vy;
      const phi=angle+(k%2?1:-1)*(.24+.78*r())*(1.3-.78*q);
      const length=24*l;
      const col=r()>.9?p[2]:r()>.55?p[1]:p[0];
      g.globalAlpha=(.46+.52*r())*bright;
      tip(X,Y,length,phi,.79+r()*.64,col);
      if(r()>.895)tip(X+length*.7*cos(phi),Y+length*.7*sin(phi),length*.37,phi,.84,p[6]);
   }
   g.globalAlpha=1;
 }
 g.translate(5,85);
 const arc=t=>-78*t*t+71*t+n*1.1;
 for(let i=0;i<26;i++){
   const f=(i+.4)/27,span=(36+r()*54)*(1-.66*f);
   const x=256*f,y=arc(f);
   const pitch=(i%2?1:-1)*(.36+r()*.68)-.32*f;
   twig(x,y,span,pitch,i%2?.69:.93);
 }
 for(let i=0;i<4;i++)twig(69*i,arc(69*i/256),61+i*4,.25-.21*i,1);
 return c;
}
const tiers=[];
for(let k=0;k<10;k++){
   const count=9+k,level=(k+1)/10;
   for(let i=0;i<count;i++){
      const angle=TAU*i/count+k*2.399;
      tiers.push({h:level,angle,odd:i%2,m:(i+k)%3,r:(.023+.378*Math.pow(level,1.13))*(.956+.047*sin(5*i+k))});
   }
}
W.Wish.boughs=function(g,f,pose,az,choice,lite,cache){
   const {a}=pose;
   if(!f.drawTree||a>1.27&&a<10.84)return;
   if(!cache.needles)cache.needles=[0,1,2].map(n=>foliage(W.palettes[choice],n));
   const S=f.treeH;
   g.save();g.globalCompositeOperation='source-over';
   for(let j=tiers.length-1;j>=0;j--){
      const {h,angle,odd,r,m}=tiers[j];
      if(lite&&odd)continue;
      const gain=1-step(.03,.71,a-h*.48)+step(10.74,11.96,a-h*.21);
      if(gain<.009)continue;
      const ca=cos(az+angle),sa=sin(az+angle),lens=1/(1-sa*r*.24);
      const x0=f.treeX+.033*S*h*ca, y0=f.treeY+S*(h-.042-.134*h);
      const x1=f.treeX+S*r*ca*lens, y1=f.treeY+S*((h-.514)*lens+.5+.111*r*sa);
      const len=hypot(x1-x0,y1-y0);
      const width=S*(.045+.098*h)*(.58+.52*abs(sa));
      g.save();g.translate(x0,y0);g.rotate(Math.atan2(y1-y0,x1-x0));
      g.scale(1,ca>0?1:-1);
      g.globalAlpha=min(1,gain*(.155+.077*sa+.029*cos(angle+az+1.32))*(lite?1.48:1));
      g.drawImage(cache.needles[m],0,-width*.55,len*1.148,width);g.restore();
   }
   g.restore();
}
})(window.Winter)

