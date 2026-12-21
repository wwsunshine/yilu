
/* These passes draw in the same world coordinates as the tree, mast, sea
   and vehicle. Both displays see the same position, random seed and beat. */
(function(W){
'use strict';
const E=W.Encore={},A=W.After;
const {s,mix,sat,cycle,alpha,light,spark,gleam,line,trail,dot,seeds,cvs,bloom,fit}=A;
const {min,max,sin,cos,PI,pow,exp,abs,sqrt}=Math,tau=2*PI;
const gold='#ffcf85',snow='#fff8e7',blue='#aadeff',pink='#ffaeaf';
const bell=x=>exp(-x*x);
const village=[[156,542],[115,569],[164,578],[308,600],[495,611],[328,633],[515,640],[346,607],[629,619],[183,627],[99,472],[218,629],[378,637],[135,476],[123,536],[400,564],[658,644],[179,662],[544,639],[688,646],[454,635],[275,601],[597,642],[487,543],[256,545],[329,581],[243,505],[115,628],[221,659],[467,570],[207,541],[734,655]];
const cabins=[[110,564],[146,565],[259,583],[209,547],[83,518],[367,543],[424,574],[385,579],[220,583],[311,548],[177,554],[293,579],[144,532]];
function windows(a,g,age,t){
 const {f}=a,b=f.village;
 if(!b||f.D)return;
 const points=b.panorama?cabins:village,unit=b.k;
 for(let j=0;j<points.length;j++){
   const [px,py]=points[j],x=b.x+px*unit,y=b.y+py*unit;
   if(x<0||x>=f.w)continue;
   const u=age-(.09+5.6*x/f.W+.105*(j%4));
   const p=.142+.102*sin(t*1.67+j*5.11)+s(0,.26,u)*s(4.14,.93,u)*.77;
   dot(g,x,y,unit*(24+j%5),gold,p*.74);
   dot(g,x,y,unit*5,gold,p,.83);
   const water=b.y+unit*(b.panorama?598:679);
   for(let k=0;k<3;k++){
     const phase=cycle(.17*t+.267*k+.035*j,1);
     dot(g,x+sin(t+j+k)*4*unit,water+unit*(5+phase*74),unit*(9+7*phase),gold,p*.44*sin(phase*PI),.12)
   }
 }
}
function snowLenses(a,g,t){
 const {f,lite}=a,unit=min(f.W/1300,f.H/730);
 for(let i=0;i<(lite?7:20);i++){
    const [r,q,z,b,u,k]=seeds[200+i];
    const phase=cycle(u+t*(.024+.029*q),1);
    const x=f.W*(z+.074*sin(phase*4+tau*r)+.027*phase);
    if(x<f.D-56||x>f.w+f.D+56)continue;
    const y=f.H*(1.12*phase-.06);
    if(x<f.W*.459&&y>f.H*.12&&y<f.H*.55)continue;
    const size=unit*(17+27*k),v=sin(PI*phase)*(.18+.37*b);
    dot(g,x,y,size,blue,v);dot(g,x,y,size*.47,snow,.42*v)
 }
}
function ripple(g,f,p,q,t,lite){
 if(q<0||q>1.86||!f.drawTree)return;
 const u=sat(q/1.27),aq=s(0,.11,q)*s(1.82,1.15,q);
 const x=f.treeX,y=f.treeY,h=f.treeH;
 dot(g,x,y-.012*h,h*.284,p.gold,aq*.89);
 gleam(g,x,y-.012*h,h*(.106+.017*sin(t*2.42)),snow,aq,t*.07);
 for(let i=0;i<(lite?69:170);i++){
   const [r,d,b,z,v,l]=seeds[i+118],k=u-d*.183;
   if(k<0)continue;
   const phi=r*tau+8*k,dx=.392*h*k*cos(phi),dy=k*h+.060*h*k*sin(phi);
   const power=aq*(1-d)*(.5+.5*v);
   if(i%24===0)gleam(g,x+dx,y+dy,h*(.008+b*.021),snow,power);
   else dot(g,x+dx,y+dy,h*(.007+.021*z),i%2?p.gold:p.pale,power);
 }
}
E.christmas=(a,g,front,t,age,pose,clock,p)=>{
 const {f,opts:o,lite}=a,{W:w,H:h,D}=f,ft=clock.take;
 g.save();front.save();g.translate(-D,0);front.translate(-D,0);
 if(o.dream){
   light(g,()=>windows(a,g,age,t));
   if(!f.portrait){
     const sky=u=>[mix(.016*w,f.treeX,u),mix(.252*h,f.treeY-.015*f.treeH,u)-h*(.118*sin(PI*u)+.043*sin(2*PI*u))];
     const s1=(age-5.628)/2.924;
     trail(g,f,sky,s1,.236,p.gold,.72,lite,297);
     if(pose&&pose.a>9.19||!pose&&age>16){
       const u=pose?(pose.a-9.2)/2.82:(age-16)/2.7;
       trail(g,f,x=>[mix(.026*w,f.treeX,x),h*(.878-.734*x+.16*sin(PI*x))],u,.26,p.gold,.93,lite,423)
     }
   }
   light(front,()=>{
      ripple(front,f,p,age-8.47,t,lite);
      if(pose)ripple(front,f,p,pose.a-11.91,t,lite)
   });
 }
 if(o.lights)light(front,()=>snowLenses(a,front,t));
 // A small sweep above the tree during the hold, followed by stillness for a portrait.
 const mark=ft?ft.remaining:36-age;
 if(o.dream&&mark>1.12&&mark<5.16){
   const k=min(h/740,w/1240);
   light(g,()=>{
     for(let j=0;j<7;j++){
       const u=(5.04-mark-j*.312)/1.01;
       if(u<=0||u>1.16)continue;
       const v=sat(u),a=(.38+j*.119)%1,b=.068+(j%4)*.093;
       const path=p=>[w*(a+.085-.148*p),h*(b-.079+.184*p)];
       const br=s(0,.19,u)*s(1.15,.63,u);
       line(g,[path(max(0,v-.18)),path(v)],k*.81,p.pale,.47*br);
       gleam(g,...path(v),k*(3+j%4),p.pale,.8*br)
     }
   })
 }
 g.restore();front.restore()
};
E.midnight=(a,g,front,at,ink,frame)=>{
 const {f,lite,opts:o}=a,{W:w,H:h,portrait:m}=f;
 const y=frame.Y(638),unit=min(h/724,w/(m?705:1370));
 if(at<0){
   const power=s(-.74,-.13,at)*.56;
   A.wash(g,0,0,w,h,'#020711',power);
   for(const side of [-1,1]){
      const phase=(at+2.82)/2.72;
      const path=x=>[(.5+side*mix(.41,.061,x))*w,y-(y-h*.296)*sin(PI*x*.53)-h*.079*sin(2*PI*x)];
      trail(front,f,path,phase,.187,side<0?ink[2]:ink[0],.88,lite,283);
      if(phase>0&&phase<1){
        const [x0,y0]=path(phase);
        light(g,()=>dot(g,x0,y0,72*unit,ink[1],.38));
      }
   }
   return
 }
 // Fire travels outwards from the seam. Each shell has its own arc and mirrored wake.
 const volleys=m?[[.28,.51,135,0],[.79,.49,119,.266],[.53,.62,94,1.66]]:
 [[.44,.311,183,.002],[.554,.37,158,.081],[.281,.331,228,.347],[.102,.447,144,.746],[.908,.332,128,.89],[.18,.559,129,1.43],[.361,.482,133,1.819],[.215,.276,185,2.314],[.458,.313,117,3.19],[.083,.308,102,3.78]];
 for(let j=0;j<volleys.length;j++){
   const [x,cy,r,dt]=volleys[j];
   const local=at-dt;
   if(local<-.56||local>4.44)continue;
   bloom(g,f,x*w,cy*h,y,unit*r,local,175+j,o.color,.87,lite,j===7?'heart':j%3===0?'ring':j===2?'gold':'silk',j>1)
 }
 if(at<.84)light(g,()=>dot(g,.5*w,y-.48*h,w*.49,ink[0],.58*exp(-at*4.1),.61));
 const wave=at<3.84?at:at-6.02;
 if(wave>=0&&wave<3.34){
    const count=lite?12:21;
    light(g,()=>{
      for(let j=0;j<count;j++){
         const x=(j+.5)/count,delay=abs(.5-x)*2*1.49,age=wave-delay;
         if(age<0||age>1.49)continue;
         const br=s(0,.14,age)*s(1.36,.34,age);
         if(x*w<f.D-28||x*w>f.D+f.w+28)continue;
         const radius=(j%2?.084:.162)*h;
         dot(g,x*w,y-3*unit,radius*.66,ink[0],br*.59,.26);
         for(let i=0;i<(lite?14:39);i++){
            const [r,v,b,z,p,q]=seeds[i+j*54],u=sat((age-p*.37)*1.15);
            if(u<=0||u>=1)continue;
            const dx=x*w+radius*(v-.5)*u*.56,dy=y-radius*4*u*(1-u)*r;
            line(g,[[dx,dy],[dx-.5*unit,dy+(3+6*z)*unit]],.93*unit,ink[1],br*.72);
            spark(g,dx,dy,unit*(.55+q),ink[2],br)
         }
      }
    })
 }
};
// The name is sampled from the actual personalised typesetting on the device.
// It is used only for this particle path, never written to the pairing state.
let dustKey='',signature=null;
function gatherName(a,g,t,p){
 const {f,opts:o}=a,{W:w,H:h,portrait:m}=f;
 if(!o.dream||!o.lights||p.age<5.48||p.age>9.58||a.look!==0||p.returning>.001)return;
 const art=o.who?(/^(给|致|亲爱的|To\b)/i.test(o.who)?o.who:'给'+o.who):o.title||'生日快乐';
 const key=[art,o.font,!!o.who,document.fonts?.status].join('!');
 if(!signature||key!==dustKey){
   const el=cvs(1000,160),k=el.getContext('2d',{willReadFrequently:true});
   const px=min(119,917/Array.from(art).length);
   k.textAlign='center';k.textBaseline='middle';k.fillStyle='#fff';k.font=px+'px '+A.faces[o.font];k.fillText(art,500,80,957);
   const d=k.getImageData(0,0,1000,160).data;
   const pts=[];let low=999,high=1;
   for(let y=1;y<160;y+=3)for(let x=0;x<1000;x+=3)if(d[(y*1000+x)*4+3]>97){pts.push([x-500,y-80]);low=min(low,x);high=max(high,x)}
   signature={pts,px,width:max(1,high-low)};dustKey=key
 }
 const {pts,px,width}=signature;
 const cx=m?w*.5:w*.748,cy=o.font>=2?h*(m?.212:.337):m?h*(o.who?.114:.223):h*(o.who?.198:.452),scale=min((o.who?.081:.17)*(m?w:h)/px,w*.307/width*(m?2.12:1));
 const v=fit(f,'argent'),energy=s(5.54,6.47,p.age)*(o.font>=2?s(7.66,7.24,p.age):s(8.86,7.69,p.age));
 if(energy<=0||!pts.length)return;
 const cap=a.lite?350:990,n=min(pts.length,cap),size=min(w/1300,h/720);
 light(g,()=>{
   for(let i=0;i<n;i++){
      const [xx,yy]=pts[Math.floor(i*pts.length/n)],[b,r,u,z,l,d]=seeds[(i*7+251)%2679];
      const q=s(5.71+u*.859,7.376+u*.559,p.age),arc=sin(q*PI);
      const x=mix(v.X(479+368*b),cx+xx*scale,q)+w*.135*arc*(z-.45);
      if(x<f.D-15||x>f.D+f.w+15)continue;
      const y=mix(v.Y(249+175*r),cy+yy*scale,q)+h*(.29*(r-.5)-.086)*arc;
      const amp=energy*(.39+.57*sin(i*29+t*2.13)**2);
      if(i%59===0)gleam(g,x,y,size*(4+6*b),snow,amp);else if(i%4===0)dot(g,x,y,size*(3+5*l),i%3?gold:blue,amp);
      else spark(g,x,y,size*(.56+1.39*d),i%5?snow:blue,amp)
   }
 })
}
// Moving reflection is clipped to the photographed vehicle, including windows and tyre openings.
E.polish=(a,g,img,p)=>{
 const at=a.take?a.take.span===36?29.37:13.83:a.opts.period+4.38;
 const q=p.age<at?(p.age-1.38)/2.24:(p.age-at)/1.78;
 if(q<=0||q>=1)return;
 const w=img.width,h=img.height;
 let scratch=a._sunSweep;
 if(!scratch||scratch.height!==h)scratch=a._sunSweep=cvs(w,h);
 const c=scratch.getContext('2d');
 c.globalCompositeOperation='copy';c.drawImage(img,0,0);
 c.globalCompositeOperation='source-in';
 const x=(1.49*q-.25)*w,band=c.createLinearGradient(x-w*.17,0,x+w*.126,h*.22);
 const sky=a.opts.color===1?'#98fcff':a.opts.color===2?'#ffbad5':'#ffe59b';
 for(const [v,col] of [[0,sky+'00'],[.36,sky+'12'],[.52,'#fff9e83c'],[.61,sky+'29'],[1,sky+'00']])band.addColorStop(v,col);
 c.fillStyle=band;c.fillRect(0,0,w,h);
 light(g,()=>alpha(g,s(.01,.21,q)*s(1,.77,q),()=>g.drawImage(scratch,0,0)));
};
E.grove=(g,a)=>{
 const f=a.f,w=f.W,h=f.H,m=f.portrait,rnd=W.random(72041);
 const veil=g.createLinearGradient(0,h*.03,0,h);
 veil.addColorStop(0,'#5c487daf');veil.addColorStop(.3,'#feb3ce80');veil.addColorStop(.63,'#ffebecae');veil.addColorStop(.74,'#b095b1a4');veil.addColorStop(1,'#614260af');
 A.wash(g,0,0,w,h,veil);
 const v=g.createLinearGradient(0,0,w,0);v.addColorStop(0,'#3923469a');v.addColorStop(.5,'#45204624');v.addColorStop(1,'#e4a6c900');A.wash(g,0,0,w,h,v);
 function spray(x,y,scale,count){
   const colors=['#fff2f1','#ffd8db','#ffafc7','#f699b7','#fcaaba','#ffc2d6'];
   for(let j=0;j<count;j++){
     const theta=tau*rnd(),d=(rnd()+rnd())*.49*scale;
     const cx=x+cos(theta)*d*1.14,cy=y+sin(theta)*d*.69;
     const k=scale*(.032+.131*rnd());
     if(cx+k<f.D||cx-k>f.w+f.D)continue;
     const col=colors[Math.floor(rnd()*colors.length)];
     g.save();g.translate(cx,cy);g.rotate(rnd()*tau);g.scale(k,k*(.24+rnd()*.86));
     g.globalAlpha=.26+.69*rnd();g.fillStyle=col;
     for(let j=0;j<5;j++){
        g.rotate(tau/5);g.beginPath();g.moveTo(0,.02);
        g.bezierCurveTo(-.84,-.5,-.43,-1.18,0,-.91);
        g.bezierCurveTo(.33,-1.19,.8,-.51,0,.02);g.fill()
     }
     g.fillStyle='#d56f78';g.fillRect(-.13,-.13,.26,.26);g.restore()
   }
 }
 for(let i=0;i<2;i++){
   const right=i===1;
   const k=min(m?w*1.17:w*.66,h),x=right?w:0;
   const tree=(dx,dy)=>[x+(right?-1:1)*dx*k,k*dy];
   for(let j=0;j<(right?5:3);j++){
      const t=j/4,extent=(right?.634:.237)*(1-.7*t);
      const path=u=>tree((u-.055)*extent,.264*t-.06+.211*u-.124*u*u+.028*sin(6*u+j*3));
      const pts=Array.from({length:19},(_,n)=>path(n/18));
      line(g,pts,k*(.013-.006*t),'#64384f',.756);
      for(let m=0;m<10;m++){
         const [x0,y0]=path(m/10);
         const dx=(rnd()-.5)*k*.166,dy=(rnd()-.32)*k*.145;
         line(g,[[x0,y0],[x0+dx,y0+dy]],k*.003,'#914258',.68);
         spray(x0+dx,y0+dy,k*(.036+.052*rnd()),a.lite?27:57)
      }
   }
 }
};
E.road=(a,g,t,p,box)=>{
 const {opts:o,f,lite}=a,{W:w,H:h}=f,k=min(h/724,w/1380);
 if(!o.sky)return;
 const sky=o.color===1?'#b8faff':o.color===2?'#ffdeee':'#ffdcaa';
 const flight=p.active?p.age:cycle(t,22);
 const ring=a.take?.span===36?27.69:a.take?12.44:o.period+2.68;
 if(o.dream){
   const path=u=>[mix(.024*w,box.cx+box.width*.22,u),
     mix(h*.786,max(.17*h,box.foot-box.height*1.09),u)+.125*h*sin(PI*2*u)];
   trail(g,f,path,(flight-ring)/2.24,.27,sky,.784,lite,398);
 }
 if(o.color===2&&!o.starry){
   light(g,()=>{
     for(let i=0;i<(lite?14:45);i++){
       const [r,l,b,v,z,d]=seeds[1580+i],phase=cycle(t*.048+d,1);
       const x=(r+.05*sin(4*phase+3*z))*w;
       if(x<f.D-37||x>f.D+f.w+37)continue;
       dot(g,x,h*phase,k*(17+78*l),i%3?'#ffcea7':'#ffd4ed',(.07+.17*b)*sin(PI*phase))
     }
   })
 }
 if(o.lights&&(o.color===3||o.color===1||o.starry)){
   for(let i=0;i<4;i++){
     const v=cycle(t+5*i,14),dest=w*(.64+i*.1);
     trail(g,f,q=>[mix(dest+.136*w,dest-.096*w,q),h*(.017+.29*q)],v/1.79,.177,sky,.71,lite,43)
   }
 }
 if(!p.active||!o.lights)return;
 const phase=p.age-ring;
 if(phase<0||phase>5.85)return;
 light(g,()=>{
    const x0=box.cx,y0=box.foot;
    for(let i=0;i<(lite?186:475);i++){
       const [r,b,d,hue,z,c]=seeds[i+876],u=(phase-z*1.22)/4.32;
       if(u<=0||u>=1)continue;
       const x=x0+(r>.5?1:-1)*box.width*(.32+.38*u+.45*(b-.51));
       const y=y0-box.height*(.3+u*(1.15+d*.78)+.19*sin(r*9+u*12));
       if(x<f.D-18||x>f.D+f.w+18)continue;
       const amp=sin(PI*u)*(.44+.51*sin(t*3+z*14)**2);
       if(i%33===0)gleam(g,x,y,(4+c*11)*k,sky,amp);
       else if(i%4===0)dot(g,x,y,k*(4+12*d),sky,amp*.67);
       else spark(g,x,y,k*(.54+1.17*b),hue>.56?snow:sky,amp)
    }
 })
};
// A second wish for the long take. Two comets, one on either display,
// meet above the whale and draw separate halves of the same constellation.
function vows(a,g,t,p){
 const {f,opts:o,lite}=a,{W:w,H:h,portrait:m,D}=f;
 if(a.take?.span!==36||!o.dream||p.age<13.18||p.age>26.9)return;
 const u=p.age-13.18,r=m?min(w*.176,h*.081):min(w*.098,h*.158);
 const cx=w*(m?.5:.245),cy=h*(m?.452:.219),k=r/112;
 const heart=(b,z)=>{
   const ph=(1-z)*PI,y=(13*cos(ph)-5*cos(2*ph)-2*cos(3*ph)-cos(4*ph))/16;
   return [cx+b*r*pow(sin(ph),3)+y*r*.077,cy-y*r];
 };
 for(const b of [-1,1]){
    const [endX,endY]=heart(b,0),color=b>0?(o.cake?pink:blue):gold;
    const startX=(b<0?.014:.984)*w,startY=(m?.787:b<0?.593:.905)*h;
    trail(g,f,z=>{
       const h1=sin(PI*z);
       return [mix(startX,endX,z)+b*r*.295*h1*sin(z*7),mix(startY,endY,z)+r*(b>0&& !m?1.53:-.8)*h1-.28*r*sin(2*PI*z)]
    },u/3.35,.224,color,.93,lite,382);
    const v=(u-3.29)/2.65;
    if(v<=0||cx+r*2.3<D||cx-r*2.3>D+f.w)continue;
    trail(g,f,z=>heart(b,z),v,.245,color,.91,lite,301);
    const n=lite?187:462;
    light(g,()=>{
       for(let j=0;j<n;j++){
          const [z,d,x,y,q,e]=seeds[j+(b<0?1032:1782)];
          const appear=s(z-.05,z+.06,v);
          if(appear===0)continue;
          const drift=s(7.83+1.3*d,11.16+x,u);
          const life=appear*s(12.3,8.31+1.61*x,u);
          if(life<=.01)continue;
          const arm=pow(d,3)*r*.177,[sx,sy]=heart(b,z);
          const ax=sx+arm*(y-.5)+r*drift*(1.68*(q-.55)-.395);
          const ay=sy+arm*(e-.5)-r*drift*(.6+2*y);
          const bright=life*(.18+.74*sin(13*e+t*(1.1+1.3*d))**2);
          if(j%51===0)gleam(g,ax,ay,k*(4.9+q*5.2),snow,bright);
          else if(j%4===0)dot(g,ax,ay,k*(4+6*e),color,bright*.42);
          else spark(g,ax,ay,k*(.46+e*1.12),j%5?color:snow,bright)
       }
       const flare=exp(-pow((u-5.91)/.41,2));
       if(flare>.002){const [x,y]=heart(1,1);dot(g,x,y,r*.6,snow,flare*.37);gleam(g,x,y,k*26,snow,flare)}
    })
 }
}
E.paint=(a,g,front,t,clock,p)=>{
 const o=a.opts,f=a.f,{W:w,H:h}=f;
 if(o.scene==='b'){
    gatherName(a,front,t,p);vows(a,front,t,p);
    if(p.age<0&&clock.take)A.wash(g,0,0,w,h,'#091129',.49*(1-s(0,1.53,clock.take.q)));
    if(o.sky&&p.age>6&&p.age<15){
       const k=min(h/724,w/1350);
       for(const [x,y,r,dt,style] of [[.455,.24,143,6.83,'ring'],[.91,.214,106,7.65,'silk'],[.079,.29,137,8.2,'gold'],[.574,.73,77,9.24,'silk'],[.402,.187,112,10.52,'heart']]){
          bloom(g,f,x*w,(f.portrait?.39+y*.24:y)*h,h*.82,k*r,p.age-dt,Math.round(x*672),o.cake?2:0,.71,a.lite,style,false)
       }
    }
 }
};
})(window.Winter);

