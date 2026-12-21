
/* Tap-triggered fireworks. */
(function(W){
 'use strict';
 const F=W.fete,{smooth,loop,bulb,sparks,space}=F;
 const {clamp,random,halo,faded,dot}=W;
 const {abs,min,max,pow,sin,cos,exp,sqrt,PI}=Math,tau=2*PI;
 const colors=[
  ['#ffb25a','#ffe39d','#fff4d9','#ff679c','#a173ff','#6acfff','#7df5eb','#fc8157'],
  ['#94caff','#6ef5ff','#e8ffff','#96bcff','#da99ff','#508dff','#82fff0','#feedc8'],
  ['#fda97e','#ffcec2','#fff8d3','#ff4488','#efa4ff','#ff98b3','#d5a6ff','#ff6660']];
 const skyY=(m)=>m?.827:.817;
 const floor=Math.floor;
 function river(g,f,x,r,color,power,t,seed){
   if(power<.009)return;
   let y0=skyY(f.portrait)*f.H;
   space(g,x,y0+r*.21,r*.9,.37,color,power*.28);
   let rnd=random(seed*31+364);
   g.fillStyle=color;
   const u=f.unit;
   for(let i=0;i<125;i++){
     const z=rnd(),life=sin(t*4*(1+z)+i*2.789)*.5+.5;
     const sx=x+(rnd()-.5)*(rnd()+.14)*r*(.48+z*.55)+sin(i+t*3)*u*5;
     g.globalAlpha=min(1,life*power*(1-.72*z)*rnd());
     g.fillRect(sx,y0+f.H*z*.205,(1.2+17*rnd())*u,(.36+rnd()*1.28)*u);
   }
   g.globalAlpha=1;
 }
 const lib=new Map();
 function constellation(id,kind){
   const key=id+'-'+kind;
   if(lib.has(key))return lib.get(key);
   const r=random(id*1877783+34971);
   const rays=[],num=kind===1?218:kind===3?206:175;
   for(let j=0;j<num;j++){
     let angle=j*2.39996323+.06*r(), z=2*r()-1;
     let wide=sqrt(1-z*z),vx=cos(angle)*wide,vy=sin(angle)*wide;
     const s=r(),v=r(),q=r(),inset=j%7===1;
     let speed=.905+.13*s;
     if(kind===0){speed*=j%4?.92+.13*q:.57+.35*v}
     if(kind===1){vy-=.094;speed*=inset?.54+.14*q:1}
     if(kind===2){ // A pair of tilted orbital rings surrounded by a smaller shell.
        if(j%3!==0){
          const xx=cos(angle)*1.04,yy=sin(angle)*(j%2?.37:.46);vx=.935*xx-.349*yy;vy=.349*xx+.935*yy;speed=1;
        }else speed*=.657;
     }
     if(kind===3){
        const scale=(inset?.79:.97)+r()*.038;
        vx=pow(sin(angle),3);vy=-(13*cos(angle)-5*cos(2*angle)-2*cos(3*angle)-cos(4*angle))/16-.08;speed=scale;
     }
     if(kind===4){vy-=.13;speed*=.67+.34*q}
     rays.push({x:vx*speed,y:vy*speed,k:1.69+q*.37,z,gravity:(kind===1?.185:kind===3?.077:.126)*(.77+s*.55),spin:r()*.4-.2,
       power:.6+r()*.67,life:(kind===1?2.89:kind===3?2.23:2.18)*(.72+.4*v),phase:r()*tau,inset,shine:r()});
   }
   if(lib.size>62)lib.delete(lib.keys().next().value);
   lib.set(key,rays);return rays;
 }
 function rise(g,f,x,y,r,t,id,shade){
   const v=clamp(1+t/.94,0,1),h=f.H,u=f.unit,dx=r*(id%2?-.21:.23);
   const cy=h*.803;
   let a,b;
   for(let j=0;j<30;j++){
     const q=v-j*.011;
     if(q<0)break;
     const tx=x+dx*(1-q)+sin(q*14+id)*.009*r,ty=y+pow(1-q,1.63)*(cy-y);
     if(j===0){a=tx;b=ty}
     dot(g,bulb(shade),tx+sin(j*5.4)*u*1.5,ty,(11-.21*j)*u,(1-j/30)*.82);
   }
   if(a!==undefined)sparks(g,a,b,10*u,shade,.95,t*2);
 }
 function detonate(g,f,o,age,x,y,r,id,kind,c1,c2,lite,force=1){
   if(age<-.94||age>3.4||x-r*1.56>f.D+f.w||x+r*1.56<f.D)return;
   const colorset=colors[o.color],c=colorset[c1],u=f.unit;
   if(age<0){rise(g,f,x,y,r,age,id,c);return}
   const s=constellation(id,kind);
   const a=age,fall=kind===1||kind===4,scale=min(1,r/max(1,.193*f.H));
   const pulse=min(1,.26+age*6)*exp(-a*1.011)*force;
   const rays=kind===3?206:scale<.61?77:scale<.93?125:s.length, tendrils=fall?1.25:.78;
   const pop=exp(-a*6.9)*force,rim=1-exp(-a*2.4);
   space(g,x,y,r*(1.25+.41*rim),1,c,pulse*.49);
   space(g,x,y,r*(.51+.46*rim),.96,colorset[c2],pulse*.305);
   if(r>f.H*.20&&age<2.48){
     for(let j=0;j<6;j++){
       const theta=id*1.17+j*2.43,dx=cos(theta)*r*rim*.59,dy=sin(theta)*r*rim*.54;
       space(g,x+dx,y+dy,r*.59,.92,j%3?c:colorset[c2],pulse*.138);
     }
   }
   if(a<.7){
    space(g,x,y,r*.56,1,c,pop*.68);space(g,x,y,r*.184,1,'#fff6db',pop*.99);
    space(g,x,y,r*1.1,.016,'#fffbd1',pop*.68);
   }
   const water=skyY(f.portrait)*f.H;
   if(o.scene==='n'&&y<water&&r>f.H*.11)river(g,f,x,r,c,pulse,a,id);
   g.lineCap='round';
   for(let j=0;j<rays;j+=(lite?2:1)){
     const b=s[j], life=b.life;
     if(a>life)continue;
     const flick=.62+.38*sin(a*15+b.phase);
     const lum=smooth(a/life,1,.48)*(.72+.28*flick)*force;
     const shade=colorset[j%19===2?2:(b.inset||j%4===0)?c2:c1];
     const depth=1+.058*b.z,dx=b.x*r*depth,dy=b.y*r*depth,gravity=b.gravity*r;
     const extend=1-exp(-b.k*a);
     const xx=x+dx*extend+(.025+b.spin*.05)*r*a*a,yy=y+dy*extend+gravity*a*a;
     if(xx<f.D-r*.3||xx>f.D+f.w+r*.3||yy<-.24*r)continue;
     const amp=lum*smooth(yy,water,water-r*.34);
     if(amp<.006)continue;
     const tail=max(0,a-tendrils*(.74+.49*b.shine)*(.8+.34*a));
     const count=lite?5:fall?14:11;
     const size=(.74+b.shine*.72)*u*max(.68,scale);
     const glow=amp*(.52+.48*b.shine);
     const delta=(a-tail)/count;
     const lost=1-extend,ratio=exp(b.k*delta);
     let dec=lost,px=xx,py=yy;
     g.strokeStyle=shade;g.fillStyle=shade;
     if(kind!==3||a<.72){
        g.lineWidth=max(.45,size*(fall?1.38:1.1)*b.power);
        g.globalAlpha=min(1,glow*(fall?.67:.56));g.beginPath();g.moveTo(xx,yy);
        for(let v=1;v<=count;v++){
           dec*=ratio;
           const ti=a-delta*v, drift=(.025+b.spin*.05)*r*ti*ti;
           px=x+dx*(1-dec)+drift;py=y+dy*(1-dec)+gravity*ti*ti;
           if(v<=count*.66)g.lineTo(px,py);
           else if(v===floor(count*.66)+1)g.stroke();
           if(!lite||v%2){
              const glitter=.51+.49*sin(48*b.phase+v*18.8+ti*29);
              g.globalAlpha=min(1,glow*(1-.83*v/count)*(.64+glitter*1.9));
              const side=(.8+glitter)*size;
              g.fillRect(px+cos(v*8+b.phase)*v*size*.43,py+sin(v*7-b.phase)*v*size*.52,side,side);
           }
        }
        if(b.shine>.56&&!lite){
          const streak=max(0,a-.18),ext=1-exp(-streak*b.k);
          g.globalAlpha=min(1,glow*.15);g.lineWidth=size*3.08;
          g.beginPath();g.moveTo(xx,yy);g.lineTo(x+dx*ext+(.025+b.spin*.05)*r*streak*streak,y+dy*ext+gravity*streak*streak);g.stroke();
        }
     }
     dot(g,bulb(shade,j%23?1:2),xx,yy,(9+12*flick)*size*b.power,amp*(.65+.32*flick));
     if(!lite&&b.shine>.86)dot(g,bulb(shade),xx,yy,(18+13*flick)*u,amp*.32);
   }
   if(kind===3&&a<2.16){
      const span=r*(1-exp(-1.95*a)), alpha=smooth(a,.1,.62)*smooth(a,2.16,1.3);
      for(let j=0;j<275;j++){
         const h0=j/275*tau,xx=x+span*pow(sin(h0),3),yy=y+span*(-(13*cos(h0)-5*cos(2*h0)-2*cos(3*h0)-cos(4*h0))/16-.08)+.077*a*a*r;
         dot(g,bulb(j%11?c:colorset[c2],j%33?1:2),xx,yy,u*(8+5.1*cos(j*7+a*14)),alpha*(.73+.24*sin(j*4+a*11)));
      }
   }
   if(!lite&&a<1.41){
     const glow=smooth(a,1.41,.52)*force;
     for(let i=0;i<49;i++){
        const b=s[i],d=(1-exp(-4*a))*(.14+b.shine*.19)*r;
        dot(g,bulb(colorset[i%3?c2:2]),x+d*b.x,y+d*b.y+r*.2*a*a,u*(5+7*b.power),glow*(.67+.33*sin(i*7+a*16)));
     }
   }
   g.globalAlpha=1;
 }
 F.detonate=detonate;F.touchBloom=(g,f,o,p,b,t,a)=>detonate(g,f,o,t-b.t,b.x*f.W,b.y*f.H,min(f.H*.233,f.W*.28),b.id,b.id%5,3+b.id%4,1,a.lite);
})(window.Winter);

