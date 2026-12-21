
/* The river and launches share a clock. There is no per-frame random state, so
   both halves can render at different frame rates and meet at the same instant. */
(function(W){
'use strict';
const A=W.After,{alpha,light,line,dot,spark,gleam,trail,s,mix,sat,seeds,cycle,cvs,fit}=A;
const {PI,cos,sin,sqrt,max,min,pow,exp,abs,floor}=Math,TAU=PI*2;
const plumes=[
 ['#ffc16e','#ffe0a5','#fff4d4','#fc8859','#fdaf85'],
 ['#6bb4f5','#bfe7ff','#f6fdff','#869df4','#cfb3ff'],
 ['#ff8e9c','#ffc6a9','#fff2ce','#ff7895','#ffb3cf']
];
const softInk=['#ffb766','#a6dcff','#ffaccb'];
const wraps=(t,cycleLength)=>cycle(t+1.42,cycleLength)-1.42;
function mirror(g,f,x,w,at,ink,p,t,seed){
 if(p<.003||at>=f.H)return;
 const k=min(f.H/724,f.W/1300),depth=f.H-at;
 dot(g,x,at+depth*.44,w*.66,ink,p*.45,.44);
 for(let j=0;j<82;j++){
   const [r,b,c,d,h,ph]=seeds[(seed*11+j+1258)%2600],v=cycle(r+t*.04,1);
   const dx=(b-.5)*w*(.3+v*.54)+sin(t*2+12*h)*v*12*k;
   const a=p*(.23+.66*sin(t*2.7+ph*27)**2)*(1-.84*abs(b-.5));
   const len=k*(1.4+9.82*d)*(1+.63*v);
   dot(g,x+dx,at+v*depth,len,ink,a,.063+.119*c)
 }
}
// Short exposure arcs, a slower ember head, then gravity and glitter. The
// launch and its mirrored wake use the same coordinates as the explosion.
A.bloom=(g,f,x,y,water,radius,age,seed,palette,force,lite,shape='gold',launch=true)=>{
 if(age< -1.14||age>5.2||force<=.002||x+radius*1.46<f.D||x-radius*1.46>f.D+f.w)return;
 seed=abs(Math.floor(seed));const ink=plumes[palette],k=min(f.W/1280,f.H/724),b=radius/k;
 const heart=shape==='heart',silk=shape==='silk',gold=shape==='gold',ring=shape==='ring';
 const dim=s(4.95,2.46,age),rise=(age+1.09)/1.09,ap=(seed%2?1:-1)*.13*radius;
 if(launch&&rise>0&&rise<1.28){
   const curve=u=>[x+ap*(1-u)+k*1.1*sin(32*u),mix(water-8*k,y,1-pow(1-u,1.39))];
   trail(g,f,curve,rise,.258,ink[1],force*.83,lite,167);
   light(g,()=>mirror(g,f,x+ap,radius*.35,water,ink[0],force*.7*max(0,1-rise),age,seed))
 }
 if(age<0||dim<.01)return;
 const radiusRatio=min(1.2,max(.48,b/288));
 let life=gold?4.75:heart?3.83:silk?3.46:3.86;
 const t=age/(.88+radiusRatio*.15);
 if(t>life+.29)return;
 const drift=radius*.022*sin(1.71*seed),n=heart?157:gold?182:silk?75:102;
 const rumble=exp(-age*5.45);
 light(g,()=>{
   dot(g,x,y,radius*(.75+.482*t),ink[3],force*(.37*rumble+.154*s(life,1,t)),.8);
   dot(g,x,y,radius*(.3+.19*t),ink[1],force*(rumble*.98+.17*exp(-2.4*t)));
   gleam(g,x,y,min(94*k,.17*radius),ink[2],force*rumble);
   if(launch)mirror(g,f,x,radius*1.39,water,ink[0],force*(.91*exp(-.63*t)+.07*dim),age,seed);
   for(let i=0,N=lite?Math.round(n*.558):n;i<N;i++){
     const [u,v,w,q,b0,h]=seeds[(i*3+seed*7)%2530];
     const theta=TAU*(i/N+.016*u),z=2*v-1,len=ring?1:sqrt(1-z*z);
     const tt=t-.11*h;if(tt<0)continue;
     let vx=cos(theta)*len*(.74+.36*q),vy=sin(theta)*len*(.74+.29*q);
     let grav=gold?.092+.023*h:.081+.047*w,drag=gold?1.64+h*.45:1.89+h*.84;
     let until=life*(.66+.34*w);
     if(heart){
       vx=pow(sin(theta),3)*.966;vy=-(13*cos(theta)-5*cos(theta*2)-2*cos(theta*3)-cos(theta*4))*.057;
       vx*=.975+.054*w;vy*=.975+.054*q;grav=.028+.022*u;drag=2.72;until=life*(.734+.226*q)
     }else if(gold){
       vy*=.813;vx*=1.07;
     }else if(ring){vy*=.88;vx*=.92;grav=.057+.016*v;drag=2.2}
     if(tt>=until)continue;
     const pos=time=>{
       const a=1-exp(-time*drag);
       return [x+radius*vx*a+drift*time,y+radius*(vy*a+grav*time*time)]
     };
     const pt=pos(tt);if(pt[1]>water+.031*radius||pt[0]<f.D-80*k||pt[0]>f.D+f.w+80*k)continue;
     const sparkle=.62+.38*sin(9*tt+u*61+v*t*7)**2;
     const p=force*s(until,until*.57,tt)*sparkle*s(water,water-radius*.213,pt[1]);
     if(p<.014)continue;
     const shade=heart?i%4?ink[1]:ink[4]:v<.16?ink[3]:w<.29?ink[0]:ink[1];
     let span=min(tt,(heart?.172:gold?.41:.325)*(1+t*.46)*(.7+.45*v));
     if(heart&&tt>.94)span*=.45;
     const tailLen=lite?3:5,ary=[pt];
     for(let q=1;q<=tailLen;q++)ary.push(pos(tt-span*q/tailLen));
     const thickness=k*(.71+1.43*b0)*(.551+.48*radiusRatio);
     line(g,ary,thickness,shade,p*(heart?.591:.541));
     if(!lite&&w>.57)line(g,ary,thickness*3.4,ink[0],p*.089);
     line(g,[pt,ary[1]],thickness*.88,ink[2],p*.85);
     const jn=lite?2:gold?7:4;
     for(let j=0;j<jn;j++){
       const d=seeds[(139*i+j+117)%2670];
       const step=cycle(d[0]+t*.65,1),v0=tt-span*step;
       if(v0<=0)continue;
       const q0=pos(v0),px=q0[0]+(d[1]-.5)*k*(2.34+step*9.7),py=q0[1]+(d[2]-.5)*k*1.88+9*k*step*step;
       const power=(1-.58*step)*(.15+.85*sin(13*t+54*d[4])**2)*p;
       spark(g,px,py,k*(.338+d[3]*.999),d[2]>.4?ink[2]:ink[0],power)
     }
     if(heart||i%2===0)dot(g,pt[0],pt[1],k*(4.42+5.67*q),shade,p*.74);
     if(heart&&i%3===0){
        for(let j=0;j<(lite?3:7);j++){
          const [a,b,c,h]=seeds[(i*7+j+365)%2600],d0=cycle(a+tt*.413,1),dx=radius*(b-.5)*.11,dy=radius*(.14*d0*d0+.038*(c-.5));
          const strength=p*(1-d0)*s(.31,1.2,tt);
          spark(g,pt[0]+dx,pt[1]+dy,k*(.74+1.01*h),ink[1],strength*.92)
        }
     }
     if(i%39===0&&q>.46)gleam(g,pt[0],pt[1],k*8.7,ink[2],p*.87);
     spark(g,pt[0],pt[1],k*(.64+1.06*q),ink[2],p);
   }
 })
};
const shapeCache=new Map();
function stencil(text,font){
 const key=font+'|'+text;
 if(shapeCache.has(key))return shapeCache.get(key);
 const row=Array.from(text),n=row.length;
 const digits=/^\d+$/.test(text),tracking=digits?99:147;
 const photo=cvs(n*tracking+12,174),c=photo.getContext('2d',{willReadFrequently:true});
 c.font='129px '+A.faces[font];c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#fff';c.fillStyle='#fff';
 c.lineWidth=3.6;c.lineJoin='round';
 row.forEach((ch,i)=>{const x=6+tracking*(.5+i);c.strokeText(ch,x,89);c.fillText(ch,x,89)});
 const dots=[],d=c.getImageData(0,0,photo.width,photo.height).data,step=n>4?6:5;
 let l=1e5,r=0,top=1e5,bt=0;
 for(let y=2;y<photo.height;y+=step)for(let x=2;x<photo.width;x+=step){
   const v=d[(y*photo.width+x)*4+3];if(v<98)continue;
   dots.push([x,y]);l=min(l,x);r=max(r,x);top=min(y,top);bt=max(y,bt);
 }
 const cloud={w:max(10,r-l),h:max(10,bt-top),dots:dots.map(([x,y])=>[x-(l+r)/2,y-(top+bt)/2])};
 if(shapeCache.size>=8)shapeCache.clear();
 if(!document.fonts||document.fonts.status!=='loading')shapeCache.set(key,cloud);
 return cloud
}
if(document.fonts?.addEventListener)document.fonts.addEventListener('loadingdone',()=>shapeCache.clear());
function fleet(a,g,age,clock,scale,scene){
 if(a.look===2||a.look===1||!a.opts.drone&&!a.opts.numeral){
    if(age>=0&&age<=8){
      const {f}=a,x=scene.X(1645),y=scene.Y(240),r=min(f.H*.284,f.W*.14);
      A.bloom(g,f,x,y,scene.Y(636),r,age-1,200,a.opts.color,.87,a.lite,'heart');
      A.bloom(g,f,x,y,scene.Y(636),r*1.31,age-2.18,210,a.opts.color,.62,a.lite,'ring')
    }
    return
 }
 if(age<.25||age>9.7)return;
 const {opts:o,lite,f}=a,{X,Y,sw}=scene,k=min(sw/2172,f.H/670);
 const text=o.drone||String(clock.year),info=stencil(text,o.font);
 const r=min(.315*f.W/info.w,k*182/info.h)*(f.portrait?1.68:1);
 const dissolve=s(6.56,9.17,age),hold=s(.3,3.5,age),amp=s(.32,1.1,age)*s(9.4,7.64,age);
 const x0=X(1645),y0=Y(232),water=Y(638),ink=plumes[o.color];
 light(g,()=>{
   dot(g,x0,y0,min(459*k,r*info.w*.83),ink[0],.14*amp,.44);
   const n=info.dots.length;
   for(let i=0;i<n;i++){
      const [dx,dy]=info.dots[i],[r0,b,d,z,u,p]=seeds[(i*3+557)%2660],step=s(.33+.94*b,2.57+.94*b,age);
      const go=s(6.47+.97*z,8.76+.66*r0,age),wave=sin(PI*step);
      const x=mix(X(1645+840*(u-.5)),x0+dx*r,step)+wave*k*(143*sin(u*18+age*.95)+r0*74)+go*k*492*(d-.5);
      const y=mix(Y(631-70*d),y0+dy*r,step)-wave*k*(104+245*r0)+k*sin(1.1*age+21*p)*.81-go*k*(118+220*b);
      if(x<f.D-10||x>f.D+f.w+10)continue;
      const twinkle=.77+.23*sin(age*3.1+b*16+dx*.028)**2;
      const lift=amp*twinkle*(.38+step*.62),size=min(2.41*k,max(1.42*k,1.35*r));
      dot(g,x,y,size*5.6,u>.49?ink[4]:ink[0],lift*.49);
      spark(g,x,y,size,ink[2],lift);
      if(i%71===0)gleam(g,x,y,size*(4.2+2.6*b),ink[1],lift*.91)
   }
   mirror(g,f,x0,min(649*k,r*info.w),water,ink[0],amp*.52,age,57)
 })
}
A.winterFleet=fleet;
A.showAge=(a,t,c)=>{
 const o=a.opts,real=c.last||c.finale;
 const active=real||c.preview;
 const wall=a.f.dual?t:t-(a.afterStart??t);
 // Opening a single panorama starts at the first crown. Two separate windows
 // use the clock directly, including if one is opened several minutes later.
 const at=active?-c.delta:cycle(wall+1.29,30);
 const mode=active||!o.display?Math.floor(max(0,at)/10)%3+1:o.display;
 let title=c.last?0:active?s(5.96,7.28,at):1;
 // Dissolve only when the year moves from the inscription to the drone formation.
 if(a.look===0&&o.numeral&&!o.drone&&(active||(!o.display&&o.sky))&&at>0){
   const age=at%10;
   if(mode===2||mode===3)title*=s(10,9.6,age);
   if(mode===3||mode===1&&at>=30||!active&&mode===1)title*=s(0,.51,age)
 }
 const verseAlpha=active?s(7.06,8.21,at):1;
 return {at,age:at<0?at:at%10,mode,title,verseAlpha,active,run:active||o.sky}
};
})(window.Winter);

