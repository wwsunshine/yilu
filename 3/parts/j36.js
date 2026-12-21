
/* A sugar moon, two flavours and a wish. The real-time wick is the origin
   of the lift, the crossing is the existing articulated particle swimmer. */
(function(W){
'use strict';
const A=W.After,L=W.North,{min,max,abs,PI,sin,cos,pow,sqrt}=Math,TAU=PI*2;
const {s,mix,sat,cycle,spark,dot,line,gleam,alpha,light,seeds,trail}=A;
const honey='#ffd48a',white='#fffae6',rose='#ffaabd',ice='#a1eaff';
const colors=['#ffc79f','#a3efff','#f6edff','#ffdb98','#ffc5e7'];
const paper=new Map();
function confection(f,o){
 const {portrait:m,W:w,H:h}=f;
 // The sprite is a pair of individually lit square sets, with the tips
 // of both wicks measured in source pixels.
 const d=m?min(h*.429,w*.887):min(w*(o.cake?.478:.502),h*(o.cake?.69:.718));
 const x=w*(m?.5:.743),foot=h*(m?.884:.86);
 const y=foot-d*.985;
 return {x,foot,y,d,wick:x+(o.cake?-.002:.006)*d,tip:y+.024*d}
}
L.cakeBox=confection;
function whale(f,t=0){
 const {portrait:m,W:w,H:h}=f;
 const d=m?min(w*.894,h*.77):min(w*.436,h*1.284);
 const x=(m?.5:.245)*w,y=(m?.66:.463)*h;
 return {d,x,y,scale:d/1860}
}
L.hitWish=(a,x,y,whaleUp)=>{
 if(whaleUp){
    const v=whale(a.f);
    return abs(x-v.x)<v.d*.522&&abs(y-v.y)<v.d*.261
 }
 const v=confection(a.f,a.opts);
 return abs(x-v.x)<.452*v.d&&y>v.tip-v.d*.135&&y<v.foot+.095*v.d
};
function wick(g,x,y,d,t,go,power){
 if(power<.002)return;
 const flicker=sin(5.3*t+.73*sin(7.44*t));
 const len=d*(.063+flicker*.005+.004*sin(t*12.33))*(1+.48*go);
 alpha(g,power,()=>{
   g.translate(x,y);g.rotate((.072*sin(6.5*t)+.052*sin(9.9*t))-.76*go);
   light(g,()=>{
     dot(g,0,-len*.358,len*3.85,'#ffa64f',.489);dot(g,0,-len*.6,len*1.49,'#ffd375',.668);
     dot(g,0,-len*.39,len*1.74,honey,.62,.105)
   });
   g.scale(len,len);
   const v=g.createLinearGradient(0,-1,0,.05);
   v.addColorStop(0,'#fffbdc');v.addColorStop(.43,'#fff9bf');v.addColorStop(.77,'#ffdf6b');v.addColorStop(1,'#ff963a');
   g.beginPath();g.moveTo(0,-1.08);g.bezierCurveTo(.034,-.677,.406,-.312,.142,-.036);
   g.bezierCurveTo(-.186,.119,-.36,-.326,-.164,-.655);g.quadraticCurveTo(-.067,-.822,0,-1.08);g.fillStyle=v;g.fill();
   g.fillStyle='#ffffee';g.beginPath();g.ellipse(-.01,-.31,.102,.31,.013,0,TAU);g.fill();
   gleam(g,0,-.45,.46,white,.89)
 })
}
// A three-dimensional, slowly turning circle of parcels. The two passes let
// the base of the pedestal occlude the rear presents at every angle.
function gifts(a,g,t,v,front,escape,visibility){
 if(!a.opts.dream||visibility<.002)return;
 const {d,x,foot}=v,{f,opts:o}=a,mode=o.cake?2:1;
 if(!paper.has(mode))paper.set(mode,W.Wish.packageArt.materials(mode));
 const mat=paper.get(mode),objects=[];
 const sets=f.portrait?8:10;
 for(let i=0;i<sets;i++){
    const [u,b,c,z,e]=seeds[876+i],theta=i/sets*TAU+t*.109;
    const depth=sin(theta),r=(.426-.052*b)*(1-.31*escape),side=cos(theta);
    if((depth>0)!==front)continue;
    const xx=x+d*r*side+(u-.5)*d*.31*escape;
    if(!L.on(f,xx,d*.14))continue;
    const size=d*(.055+.047*e)*(1+.13*depth)*(1-.55*escape);
    const y=foot+d*(.021+.071*depth+.008*z)-size*.487-d*(.34+.47*b)*escape;
    objects.push({xx,y,i,theta,depth,size,z,u,b,c})
 }
 for(const {xx,y,i,theta,depth,size,z,u,b,c} of objects.sort((v,w)=>v.depth-w.depth)){
    alpha(g,visibility*(.81+.19*depth),()=>{
       dot(g,xx,y+size*.61,size*1.14,'#030c24',.79*(1-escape),.239);
       light(g,()=>dot(g,xx,y,size*2.32,i%2?honey:ice,.294));
       g.save();g.translate(xx,y);g.rotate(escape*(2.31-z*5.46));g.scale(size,size);
       const art=W.Wish.packageArt;
       if(i%4!==2)art.drawBox(g,mat[i%8],theta+.83*b,.308+.034*depth,.696+.37*c);
       else g.drawImage(mat[i%8].glass,-.561,-.604,1.12,1.12);
       g.restore();
       if(o.lights)light(g,()=>gleam(g,xx-.123*size,y-.49*size,size*.266,white,.47+.47*sin(3.64*t+u*16)**6))
    })
 }
}
function saturn(a,g,t,v,near,go){
 const {f,opts:o,lite}=a,{d,x,y}=v;
 if(!o.dream)return;
 light(g,()=>{
    const n=lite?96:248;
    for(let layer=0;layer<2;layer++){
       const rate=(layer?-.246:.336),r=(layer?.415:.47)+go*.149;
       const tilt=(layer?.219:-.202)+.046*cos(.519*t+layer);
       const at=(ph,dx=0,dy=0)=>{
          const X=(r+dx)*cos(ph),Y=.107*sin(ph)+dy+tilt*X;
          return [x+X*d,y+d*((layer?.554:.363)-.21*go+Y)]
       };
       const arr=Array.from({length:82},(_,j)=>at(PI*(near?0:1)+PI*j/81));
       line(g,arr,d*.00147,layer?ice:honey,near?.318:.461);
       for(let i=0;i<n;i++){
         const [b,u,z,q,depth,e]=seeds[1275+i+layer*302];
         const ph=TAU*b+t*rate+go*.57;
         if((sin(ph)>0)!==near)continue;
         const [px,py]=at(ph,(e-.5)*.041,(z-.5)*.037);
         if(!L.on(f,px))continue;
         const color=layer?o.cake?rose:ice:honey;
         const amp=(.24+.76*sin(2.39*t+u*10)**2)*(.41+.58*depth)*(near?.75:.977);
         if(i%27===0)gleam(g,px,py,d*(.006+.022*e),white,amp);
         else if(i%5===0)dot(g,px,py,d*(.003+.017*u),color,amp);
         else spark(g,px,py,d*(.00065+.00192*q),color,amp)
       }
       const ph=t*rate+(layer?.638:2.512)+go*.57;
       if((sin(ph)>0)===near){
          const [px,py]=at(ph);
          dot(g,px,py,d*.099,layer?ice:honey,.62);gleam(g,px,py,d*.028,white,.97)
       }
    }
 })
}
function sugar(a,g,t,v,p){
 const {x,y,d,foot,wick:wx,tip}=v,{opts:o,f,images}=a,flavor=o.cake;
 if(!L.on(f,x,d*.629))return;
 const go=p.returning>0?1-p.returning:s(.076,1.69,p.age);
 const vis=1-p.sea*(1-p.returning);
 if(vis<.003)return;
 const ink=flavor?rose:ice;
 alpha(g,vis,()=>{
   dot(g,x,foot,d*.47,'#081738',.73,.207);
   light(g,()=>{
     dot(g,x,y+.47*d,.817*d,ink,.408);
     dot(g,x,foot-.039*d,.472*d,honey,.467,.21);
     dot(g,x,tip+.262*d,d*.392,honey,.29);
     if(o.lights)for(let i=0;i<(a.lite?35:114);i++){
       const [u,b,r,e,k]=seeds[432+i];
       const yy=cycle(b+t*.066,1);
       const xx=x+d*(u-.5)*(1.11-.388*yy);
       const h=y+d*(1.02-yy+.109*sin(PI*2*u));
       const amp=sin(yy*PI)*(.25+.67*sin(3*t+e*39)**4);
       if(i%9)dot(g,xx,h,d*(.009+.018*k),i%3?honey:ink,amp);
       else gleam(g,xx,h,d*(.008+.019*r),white,amp)
     }
   });
   saturn(a,g,t,v,false,go);gifts(a,g,t,v,false,go,1);
   if(images.gateaux){
      const img=images.gateaux,sz=img.height;
      g.drawImage(img,flavor*sz,0,sz,sz,x-d*.5,y,d,d);
   }
   if(o.lights)light(g,()=>{
     const sugar=flavor?[[.32,.234],[.57,.251],[.747,.304],[.271,.402],[.51,.45],[.71,.509],[.232,.608],[.331,.698],[.617,.743],[.86,.729],[.426,.908]]:[[.33,.191],[.62,.223],[.354,.297],[.588,.328],[.288,.471],[.49,.487],[.711,.497],[.339,.672],[.589,.712],[.733,.674],[.257,.825],[.579,.923]];
     sugar.forEach(([u,v],j)=>{
       const p=pow(max(0,sin(1.94*t+5.13*j)),6);
       gleam(g,x+d*(u-.5),y+d*v,d*(.011+.026*p),white,.1+.9*p)
     });
     dot(g,wx,tip+.152*d,d*.221,honey,.21+.09*go,.58);
   });
   saturn(a,g,t,v,true,go);
   wick(g,wx,tip,d,t,go,p.returning>0?1-go:s(.51,.006,p.age));
   gifts(a,g,t,v,true,go,1)
 })
}
function lift(a,g,t,v,u){
 if(u<0||u>3.62)return;
 const {f,opts:o}=a,{W:w,H:h,portrait:m}=f,{d,x,y,tip,wick:wx}=v;
 const curve=u=>[mix(wx,w*(m?.49:.648),u)+d*.124*sin(TAU*u),mix(tip-d*.035,h*(m?.499:.436),u)-d*.119*sin(PI*u*1.6)];
 trail(g,f,curve,(u-.024)/2.25,.41,honey,1,a.lite,383);
 if(!o.dream)return;
 light(g,()=>{
   const amp=s(.119,.604,u)*s(3.42,2.05,u),pt=curve(s(0,2.47,u));
   for(let i=0;i<(a.lite?346:1164);i++){
     const [r,q,b,k,l,e]=seeds[i+50],v=s(.019+e*.811,1.954+e*.927,u),swirl=sin(v*PI);
     const th=TAU*(b+v*.598),r0=q*(.181+.137*r),y0=r<.4?.434+q*.403:.18+.571*r;
     const xx=mix(x+d*r0*cos(th),pt[0]+(l-.49)*d*.617,v)+swirl*d*.293*sin(th);
     if(!L.on(f,xx))continue;
     const yy=mix(y+d*(y0+.057*sin(th)),pt[1]+d*(k-.44)*.362,v)-swirl*d*(.31+.077*sin(th*1.28));
     const glow=amp*(.3+.69*sin(u*3.19+r*14.3)**2)*s(1,.66,v*.93);
     const ink=colors[i%5];
     if(i%33===1)gleam(g,xx,yy,d*(.008+.013*b),white,glow);
     else if(i%5===0)dot(g,xx,yy,d*(.006+.017*r),ink,glow);
     else spark(g,xx,yy,d*(.00094+.00269*k),ink,glow)
   }
 })
}
L._sugar={confection,whale,sugar,lift};
})(window.Winter);

(function(W){
'use strict';
const A=W.After,L=W.North,{min,max,abs,PI,sin,cos,pow}=Math;
const {s,mix,spark,dot,gleam,alpha,light,seeds,trail}=A,{confection,whale,sugar,lift}=L._sugar;
const gold='#ffd692',ice='#a9e6ff',white='#fffbea';
function breach(a,g,t,p){
 const {f,opts:o,images}=a,{x,y,d}=whale(f,t);
 const show=p.whale*(1-p.returning);
 const mist=s(4.36,5.85,p.age)*s(8.06,6.08,p.age)*(1-p.returning);
 if((mist<.002&&show<.002)||!L.on(f,x,.678*d))return;
 const u=p.age;
 if(o.dream)light(g,()=>{
    dot(g,x,y+.04*d,d*.828,ice,mist*.66+.243*show,.626);
    dot(g,x-.049*d,y+.091*d,d*.433,gold,.53*mist+.18*show,.536);
    if(mist>.002)for(let i=0;i<(a.lite?347:1169);i++){
       const [v,b,r,q,z,e]=seeds[127+i],move=s(4.941+.54*q,7.108+.52*q,u),swirl=sin(move*PI);
       const xx=x+d*(v-.492+.09*swirl*sin(7*move+e*19));
       const yy=y+d*(mix(.071-.16*v,-.157+.208*sin(PI*v)-.023*v,move)+(q-.49)*(.141+.266*swirl)+.081*cos(v*5+u*3+z*3));
       const amp=mist*(.32+.62*sin(u*4+e*42)**2);
       if(i%19===1)gleam(g,xx,yy,d*(.003+.013*z),white,amp);
       else if(i%4===1)dot(g,xx,yy,d*(.006+.016*b),gold,amp);
       else spark(g,xx,yy,d*(.00081+.0012*r),e>.34?ice:gold,amp)
    }
 });
 if(show<.002)return;
 alpha(g,show,()=>{
   // The bone-driven swimmer is already gone. The star atlas behind the
   // broadside lights up a little at a time along the lateral line.
   if(images.navigator)g.drawImage(images.navigator,x-d*.5,y-d*.5*846/1860,d,d*846/1860);
   if(o.lights)light(g,()=>{
      const pins=[[.082,.207],[.17,.252],[.226,.404],[.275,.338],[.355,.359],[.389,.434],[.434,.459],[.509,.478],[.553,.535],[.65,.406],[.692,.448],[.77,.306],[.844,.187],[.908,.24]];
      for(let i=0;i<pins.length;i++){
        const [dx,dy]=pins[i],v=sin(t*1.38-i*.47)**6;
        const xx=x+d*(dx-.5),yy=y+d*.455*(dy-.5);
        gleam(g,xx,yy,d*(.004+.014*v),white,.24+.71*v)
      }
      for(let i=0;i<(a.lite?83:247);i++){
         const [r,q,b,z,v,e]=seeds[i+400],u=A.cycle(q+t*(.089+.041*e),1);
         const xx=x+d*(.567-u*.978+.15*z+.041*sin(u*11+z*16));
         const yy=y+d*(.102-.314*u+(b-.5)*.376+.137*cos(u*4.121));
         const amp=sin(PI*u)*(.34+.66*sin(t*3.71+q*24)**2);
         if(i%14===1)gleam(g,xx,yy,d*(.004+.011*r),white,amp);
         else dot(g,xx,yy,d*(.003+.007*v),e>.52?gold:ice,amp)
      }
      L.mirror(g,f,x,L.fit(a).water,d*.428,t,ice,.46,241,a.lite?13:49)
   })
 })
}
function message(a,g,t,p){
 if(!a.opts.dream||p.age<5.12||p.returning>.01)return;
 const {f,opts:o}=a,{W:w,H:h,portrait:m}=f;
 const v=whale(f,t);
 const time=p.age-5.12;
 const goalX=m?w*.5:w*.742,goalY=h*(m?.196:.283);
 const path=q=>[mix(v.x-.34*v.d,goalX,q)+.121*v.d*sin(Math.PI*q*1.86),mix(v.y-.106*v.d,goalY,q)-.182*h*sin(Math.PI*q)];
 trail(g,f,path,time/2.41,.233,gold,.981,a.lite,301);
 if(p.age>9.62){
   const reach=q=>[mix(w*.92,w*.04,q),h*(.792-.13*sin(2*PI*q)-.29*q)];
   trail(g,f,reach,A.cycle(time-4.5,17.91)/4.73,.228,o.cake?'#ffacc1':ice,.69,a.lite,266)
 }
}
L.birthday=(a,g,front,t,clock,p)=>{
 const {f,opts:o}=a,{W:w,H:h}=f,v=confection(f,o);
 const show=p.sea*(1-p.returning);
 if(show>.001){
   A.wash(g,0,0,w,h,o.cake?'#1e1546':'#061835',.21*show);
   if(p.age<2.71)A.wash(g,0,0,w,h,'#040e25',.531*s(.03,.546,p.age)*s(2.616,.91,p.age))
 }
 sugar(a,g,t,v,p);
 lift(a,front,t,v,p.age);
 if(o.dream&&p.swim>.001)A.swimmer(a,g,p.age,p.swim);
 else if(!o.dream&&p.age>1&&p.age<6.9)trail(g,f,u=>[w*(.85-.59*u),h*(.57-.19*sin(PI*u))],(p.age-.826)/4.937,.296,ice,.971,a.lite);
 breach(a,g,t,p);message(a,front,t,p);
 if(o.dream&&o.lights&&p.age>=0&&p.age<1.71&&p.returning<.01){
   const {x,y}=L.landmark(a);
   const wish=q=>[mix(x,v.wick,q),mix(y,v.tip-v.d*.044,q)-h*.156*sin(PI*q)+h*.138*sin(2*PI*q)];
   trail(front,f,wish,p.age/1.22,.334,gold,.909,a.lite,352)
 }
 if(o.dream&&o.lights&&show<.994&&p.age<.5){
   const {X,Y}=L.fit(a);
   const from=u=>[mix(X(138),v.wick,u),mix(Y(397),v.tip-v.d*.036,u)-h*.149*sin(PI*u)+.168*h*sin(PI*u*2)];
   const age=clock.take?clock.take.q/(clock.take.span===18?2.64:5.376):A.cycle(f.dual?t:t-a.afterStart,17.54)/5.39;
   trail(g,f,from,age,.194,gold,.769,a.lite,210)
 }
};
})(window.Winter);

