
/* Ornaments carried along the same orbit on both dashboards. All design
   coordinates are global until culling. The logo and the greeting stay clear. */
(function(W){
'use strict';
const {halo,clamp,faded,dot}=W,{step,unit,bell,packageArt}=W.Wish;
const {min,max,abs,round,cos,sin,pow,sqrt,PI,exp}=Math,tau=PI*2;
const mix=(x,y,a)=>x+(y-x)*a;
const COUNT=14,HANG=64;
const colorOrder=[0,1,2,0,3,7,4,1,5,4,6,3,2,7];
const sizes=[.082,.068,.099,.074,.09,.059,.109,.08,.075,.102,.071,.093,.078,.064];
function plan(){
 const rng=W.random(181234),items=[];
 for(let i=0;i<146;i++){
   const r=rng(),s=rng(),q=rng(),v=rng(),e=rng(),a=rng(),k=rng();
   const base=i<COUNT,hidden=i>=HANG+COUNT;
   const j=i-COUNT;
   const type=base?0:hidden?(i%7===0?0:i%3===0?1:2):j%5===2?0:j%11===0?2:1;
   const mat=base?colorOrder[i]:q>.898?2:[0,1,3,7,4,3,6][i%7];
   const h=base?.975:.074+.827*pow((j+1)/(hidden?146:HANG+2),.77);
   const theta=base?(i+.19)*tau/COUNT:j*2.39996+.55;
   const size=base?sizes[i]:(type===0?.035+r*.016:type===1?.024+.026*r:.032+r*.018)*(.77+.36*h);
   const radial=base?.407+.042*r:.021+(.367+.026*v)*pow(h,1.12);
   // Quasi-uniform scatter. The first ring stays close through the heart beat.
   items.push({i,r,s,q,v,e,a,k,base,hidden,type,mat,h,theta,size,radial,
     swing:rng()*tau,depth:rng(),plane:(.076+(i+.64)*.618034)%1,band:(.14+(i+.67)*.414214)%1});
 }
 return items
}
class Gifts{
 constructor(){
   this.prepared=[];this.stock=plan();this.colors={};
 }
 back(g,f,p,s){
   if(!s.active)return;
   const x=f.treeX,y=f.treeY+f.treeH*.48,h=f.treeH;
   g.save();g.translate(-f.D,0);
   g.fillStyle=faded('#000916',s.open*.47+s.galaxy*.21);g.fillRect(0,0,f.W,f.H);
   halo(g,x,y,h*.83,1.1,'#030b16',s.open*.89);
   g.globalCompositeOperation='lighter';
   halo(g,x,y,h*.71,1.02,p.cool,s.galaxy*.19);
   halo(g,x,y,h*.75,.98,p.gold,s.heart*.16);
   for(let k of [-1,1])halo(g,x+k*h*.228,y-h*.178,h*.391,1.03,p.gold,s.heart*(.22+.05*s.beat));
   halo(g,x,y+h*.107,h*.30,1.38,p.gold,s.heart*.17);
   halo(g,x,f.treeY,h*.25,1,p.gold,s.flash*.60);
   halo(g,x,f.treeY,h*.68,.029,p.warm,s.flash*.43);
   halo(g,x,f.treeY+1.053*h,h*.43,.085,p.gold,s.heart*.24);
   g.restore();
 }
 prepare(f,s,choice,az,lite){
   const {t,a}=s, S=f.treeH, X=f.treeX, Y=f.treeY, h=f.H,w=f.W;
   if(!this.colors[choice]){
     const pal=W.palettes[choice];
     this.colors[choice]={m:packageArt.materials(choice),spark:W.light(pal[6],2),glow:[W.light(pal[4],1),W.light(pal[2],1)],tail:W.light(pal[4],0)};
   }
   this.pens=this.colors[choice];this.prepared.length=0;
   const burst=step(5.02,7.63,a);
   const span=min(1.23,w/S*.324);
   const skyDepth=step(6.2,10.35,a);
   for(const j of this.stock){
     if(j.hidden&&(!s.active||lite&&j.i%2))continue;
     const {i,r,s:b,q,v,e,k,base,hidden,type,mat,h:ht,theta,size,radial,depth}=j;
     const ca=cos(theta+az),sa=sin(theta+az),persp=1/(1-sa*radial*.24);
     const sn=sin(j.swing+t*1.31),cn=cos(j.swing+t*.83);
     const d0=base?size*(1+.12*sa):size*persp;
     const x0=X+S*ca*radial*persp;
     const y0=Y+S*(base?1.003+.092*sa-d0*.35:(ht-.5)*persp+.5+.111*radial*sa);
     let alpha=hidden?0:base?.75+.25*sa:step(-.42,.26,sa)*(.82+.18*q);
     const move=step(.085+.44*e+.1*ht,1.59+.63*k,a)*(1-step(9.46+.47*v,11.77+.55*q,a));
     const rotation=theta+az+.36+q*1.67;
     let x=x0,y=y0,d=d0*S,z=sa,roll=base?0:.104*sn,yaw=rotation,pitch=base?.268+.037*ca:.36+.082*cn;
     if(move>.0001){
       const rt=theta+.27*sin(.42*t+e)+.13*t;
       // Several bands of different radii pass each other at different speeds.
       const ring=base||!hidden&&i%3===0;
       let hx,hy;
       if(ring){
         const reach=.654+e*.198+(base?.036:.106);
         hx=X+S*(cos(rt)*reach*(f.portrait?.87:min(1.17,span+.17))+.051*cn);
         hy=Y+S*(.49+sin(rt)*(.552+.124*v)+sn*.049);
       }else{
         hx=w*(j.plane*1.08-.04)+S*.083*cn;
         hy=h*(j.band*1.115-.058)+S*.053*sn;
       }
       const radius=depth*depth,zoom=.86+.38*radius+.283*radius*skyDepth;
       const sx=w*(.5+(j.plane-.5)*zoom)+S*((.067+.13*radius)*cn);
       const sy=h*(.5+(j.band-.5)*zoom)+S*((.045+.085*radius)*sn);
       const sweep=sin(PI*move), arc=sin(PI*burst);
       const drift=move*(.41+.65*b);
       x=mix(x0,mix(hx,sx,burst),move)+S*(sweep*(v-.5)*.59+arc*.035*sn);
       y=mix(y0,mix(hy,sy,burst),move)+S*(sweep*(base?-.38-.16*v:(q-.5)*.43)+arc*.126*cn);
       const near=.7+.3*cos(t*.73+j.swing);
       const disc=type===0?.046+.051*radius:type===1?.023+.06*radius:.019+.045*radius;
       const target=base?d0*(.7+.42*near):disc;
       const final=disc*(.58+.8*near+.64*radius);
       d=mix(d,mix(target,final,burst)*S*(hidden?.64:1),move);
       z=mix(z,depth*2-1,move);
       const light=base?.93:.37+.57*depth;
       alpha=mix(alpha,light*(hidden?.7:1),step(0,.68,move));
       // Keep the edge of the heart and the lettering free of large objects.
       const outside=Math.hypot((x-X)/(.51*S),(y-Y-.41*S)/(.484*S));
       const mask=step(.987,1.27,outside);
       const safe=(1-s.heart)+s.heart*(.018+.982*mask);
       const ty=f.portrait?.238*h:h*.417;
       const padding=f.portrait?h*.193:h*.31;
       const title=step(.88,1.36,max(abs(x-f.headingX)/(f.headingW*.53),abs(y-ty)/padding));
       alpha*=safe*mix(1,.074+.926*title,move);
       d*=.75+.25*safe;
       roll+=drift*((q-.5)*1.45+sin(t*.652+j.swing)*.66);
       yaw+=drift*(.81*sin(.63*t+j.swing)+2.64+.54*cn);
       pitch=mix(pitch,.41+.266*sn,move);
     }
     if(alpha<.017||x<f.D-1.42*d||x>f.D+f.w+1.42*d||y<-1.42*d||y>h+1.42*d)continue;
     const front=base?z>-.14:z>-.01;
     this.prepared.push({x,y,d,z,roll,yaw,pitch,alpha,base,mat,move,type,front,
       stretch:.715+.336*r,shimmer:pow(max(0,sin(t*(1.225+e*.49)+i*15.31)),21)});
   }
   this.prepared.sort((a,b)=>a.z-b.z);
 }
 paint(g,f,p,s,front,lite){
   const {m,spark,glow}=this.pens;
   g.save();g.globalAlpha=1;g.globalCompositeOperation='source-over';
   for(const a of this.prepared){
     if(a.front!==front)continue;
     const {x,y,d,roll,pitch,yaw,alpha,base,mat,move,type,stretch,shimmer}=a;
     if(base&&move<.74){
       g.globalAlpha=1;
       const reflection=(1-step(.0,.19,move))*alpha;
       if(front&&reflection>.05){
         // Foreshortened fragments from the actual foil colours of this box.
         const ground=y+d*(stretch*.5+.114);
         for(let i=0;i<11;i++){
           const u=i/11,dx=sin(i*4.58+mat*7.19+s.t*.76);
           g.globalAlpha=.212*reflection*(1-u)*(1-u);
           g.fillStyle=m[mat].paper[i%2?2:1];
           const len=d*(1-.46*u)*(.65+.27*dx);
           g.fillRect(x-.5*len+.12*d*dx,ground+d*u*.82,len,max(.72,d*.054));
           g.fillStyle=m[mat].ribbon[2];
           g.fillRect(x-.103*len+.07*d*dx,ground+d*u*.82,.18*len,max(.72,d*.043));
         }
         g.globalAlpha=1;
       }
       halo(g,x,y+d*.48,d*1.06,.25,'#00101a',.93*alpha*(1-step(.0,.45,move)));
       halo(g,x,y+d*.68,d*.89,.116,m[mat].paper[2],.4*alpha*(1-step(.0,.29,move)));
     }
     g.globalCompositeOperation='lighter';
     dot(g,glow[mat%2],x,y,d*3,alpha*(.355+.34*shimmer));
     g.globalCompositeOperation='source-over';
     g.save();g.globalAlpha=alpha;g.translate(x,y);g.rotate(roll);g.scale(d,d);
     if(type===0)packageArt.drawBox(g,m[mat],yaw,pitch,stretch);
     else if(type===1)g.drawImage(m[mat].glass,-.585,-.625,1.17,1.17);
     else packageArt.jewel(g,m[mat],yaw);
     g.restore();
     if(shimmer>.012||type===2){
       g.globalCompositeOperation='lighter';
       dot(g,spark,x-d*.16,y-d*(type===0?.49:.226),d*(.72+1.47*shimmer),alpha*(shimmer+(type===2?.47:0)));
       g.globalCompositeOperation='source-over';
     }
   }
   g.restore();
 }
}
W.Wish.Gifts=Gifts;
})(window.Winter);

