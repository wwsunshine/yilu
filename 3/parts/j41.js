
/* Staging in a single panoramic space. Cues are timed from the performance,
   never from a draw counter or from the instant a sprite finished loading. */
(function(W){
'use strict';
const {s,sat,cycle,mix,alpha,dot,light,spark,gleam,line,seeds,trail}=W.After;
const {PI,sin,cos,exp,abs,max,min,floor,pow,sqrt,hypot}=Math,T=2*PI;
const amber='#ffd186',ivory='#fff9e3',rose='#ffb9cd',ice='#a6eaff';
const bell=(a,w)=>exp(-(a*a)/(w*w));
const band=(t,a,b,c,d)=>s(a,b,t)*s(d,c,t);
const focus=z=>z.boxed?136:118.5;
const origin=z=>[z.x,z.y-z.d*focus(z),z.z];
// Hermite splines with a single tangent at each cut. A fourth component of
// the keyframe gives depth through projected size, not an image deformation.
function path(keys){
 const last=keys.length-1;
 const speed=keys.map((p,i)=>{
   if(!i||i===last)return [0,0,0];
   const a=keys[i-1],b=keys[i+1],k=1.77/(b[0]-a[0]);
   return [1,2,3].map(j=>(b[j]-a[j])*k)
 });
 return value=>{
   const t=W.clamp(value,keys[0][0],keys[last][0]);
   let i=0;while(i+1<last&&keys[i+1][0]<t)i++;
   const a=keys[i],b=keys[i+1],d=b[0]-a[0],u=(t-a[0])/d;
   const u2=u*u,A=u2*(3-2*u),B=d*u*(1-u)*(1-u),C=d*u2*(u-1);
   const at=j=>mix(a[j+1],b[j+1],A)+B*speed[i][j]+C*speed[i+1][j];
   return [at(0),at(1),at(2)]
 }
}
// One red present lifts at the same opening cue as the other parcels.
// Its orbit follows the outside of the heart until the words dissolve.
function sleigh(a,z,p,t,c){
 const {f,pose,opts:o}=a,{W:w,H:h,portrait:m,treeX:X,treeY:Y,treeH:H}=f;
 const r=origin(z),staticSky=!c.take&&o.shape===3&&!a.wish.own;
 let q=pose?.a??-2;
 if(staticSky)q=cycle(t+2-a.friend.bias,12.3);
 if(!c.take&&!staticSky&&(!pose||o.shape>0&&!a.wish.own)){
   const stop=o.shape===2?1.23:1;
   const u=p.cue/3.85;
   if(u<0||u>1)return null;
   const route=path([[0,...r],[.35,r[0]-.084*w,r[1]-.195*h,z.z*1.07],
    [.66,min(w-z.z*.59,r[0]+.012*w),r[1]-.165*h*stop,z.z*.948],[1,...r]]);
   return {tag:'lift',at:route,u,amp:band(u,0,.17,.85,1),tail:.228,color:amber}
 }
 if(q<.06||q>12.27)return null;
 const side=min(w-z.z*.548,X+H*(m?.38:.557)),top=max(.139*h,Y-.025*H);
 const route=path([
   [.06,...r],
   [1.39,side-.011*w,Y+.748*H,z.z*1.059],
   [2.57,side,Y+.487*H,z.z*.919],
   [3.78,side-.01*H,Y+.139*H,z.z*.905],
   [5.09,X+(side-X)*.726,top-.019*h,z.z*.944],
   [5.93,X-.03*H,top+.001*h,z.z*.803],
   [6.74,w*(m?.242:.521),h*(m?.467:.439),z.z*1.143],
   [7.44,w*(m?.174:.319),h*(m?.294:.61),z.z*1.309],
   [8.25,w*(m?.378:.166),h*(m?.168:.448),z.z*1.019],
   [8.97,w*(m?.731:.269),h*(m?.321:.207),z.z*.88],
   [9.81,w*(m?.794:.537),h*(m?.484:.451),z.z*1.032],
   [10.61,w*(m?.49:.668),h*(m?.693:.683),z.z*1.207],
   [11.49,r[0]-.043*w,r[1]-.056*h,z.z*1.033],
   [12.27,...r]
 ]);
 const u=(q-.06)/12.21,at=v=>route(v*12.21+.06);
 const lift=band(q,.06,1.15,11.29,12.27),leap=band(q,5.07,6.75,10.7,11.95);
 return {tag:leap>.2?'scatter':'orbit',u,at,amp:lift,tail:.069+.046*leap,
  color:amber,cheer:leap,spin:lift*(.105*sin(q*2.67)+.078*sin(q*4.5)),
  bounce:bell(q-11.83,.177)*.032,impact:bell(q-7.5,.286)+bell(q-11.99,.186)}
}
function motor(a,z,p,t,c){
 const {f,phase}=a,{W:w,H:h,portrait:m}=f,r=origin(z);
 const long=c.take?.span===36;
 const active=phase.active;
 const age=active?phase.age:cycle((f.dual?t-a.friend.bias:phase.age)+2.79,17.9);
 const start=active?(long?3.35:1.62):.16,duration=long?20.8:active?11.57:12.93;
 const u=(age-start)/duration;
 if(u<0||u>1)return null;
 const car=W.fete.carFrame(f,a.opts.model,0);
 const clear=W.clamp((car.foot-car.height)/h-(m?.133:.167),m?.353:.177,m?.474:.254);
 const keys=m?
   [[.137,.402,.889,.928],[.202,.741,.869,.974],[.275,.865,.648,.779],
   [.384,.752,clear,.923],[.475,.55,clear-.052,1.15],[.56,.286,clear,1.057],
   [.635,.183,clear+.062,1.179],[.715,.425,clear+.011,1.025],
   [.802,.71,clear+.032,.84],[.899,.842,.729,.748],[.951,.471,.856,1]]:
   [[.094,.298,.766,1.151],[.174,.426,.802,.941],[.254,.52,.582,.893],
   [.343,.614,clear+.034,.949],[.456,.765,clear-.031,1.091],[.538,.882,clear+.024,1.084],
   [.609,.892,clear+.05,1.12],[.687,.766,clear+.03,1.157],[.746,.648,clear+.036,.94],
   [.819,.536,.44,.815],[.911,.405,.754,.993],[.955,.316,.787,1.08]];
 const at=path([[0,...r],...keys.map(([v,x,y,k])=>[v,x*w,y*h,k*z.z]),[1,...r]]);
 const amp=band(u,0,.065,.934,1);
 return {tag:'drive',at,u,amp,tail:long?.106:.136,color:amber,cheer:band(u,.19,.32,.76,.875),
  impact:bell(u-.619,.036)+bell(u-.953,.021),bounce:.035*bell(u-.976,.019)}
}

// A wish can reverse in the middle of the passage. In every window the
// coordinate is reconstructed from the same normalized departure and stamp.
function passage(time,from=0,to=1,first=0){
 const distance=abs(to-from),duration=.82+2.27*sqrt(distance);
 let elapsed=time-first,travel=duration;
 if(elapsed>duration+4.07){
   const wall=elapsed-duration-4.07;
   const hop=floor(wall/7.16);
   from=hop%2?1-to:to;to=1-from;travel=3.09;elapsed=wall%7.16
 }
 const fraction=elapsed/travel;
 const where=v=>mix(from,to,s(0,1,v));
 return {from,to,where,fraction,progress:where(fraction),arrive:elapsed-travel}
}
function birthday(a,z,p,t,c){
 const {f,phase:b,friend}=a,{W:w,H:h,portrait:m}=f,r=origin(z),pass=friend.pass;
 const guided=c.take||c.premiere!=null||a.opts.loopWish;
 const time=c.take?c.take.q-(c.take.span===18?1.1:4.15):
   c.premiere!=null?c.premiere+(friend.at==null?0:1.85):b.age;
 let trip=pass&&!c.take?passage((t*1000-pass.at)/1000,pass.from,pass.to):
   passage(time,0,1,(friend.at!=null||c.take)?.55:.09);
 // Complete two full round trips before the next automatic candle sequence.
 if(!pass&&!guided||a.letterPreview||b.rest&&a.rewind!=null||c.duet&&time>=28.61)trip=passage(-1);
 if(!pass&&!c.take&&a.opts.loopWish&&b.age>=28.6)trip=passage(-1);
 const {progress:v,to,fraction:u,arrive}=trip;
 const k=(a.opts.cake?rose:ice);
 const wave=cycle(t-friend.bias,1024);
 const level=m?.773:.788;
 const cake=W.North.cakeBox(f,a.opts);
 // There are two lanes. Visit the flame from above for the first wish.
 // When the greeting takes the right half, pass below its last line.
 const high=1-s(.56,2.1,b.age);
 const right=r[0];
 const highY=max(m?.433*h:.136*h,cake.tip-.012*h);
 const nearX=cake.x+min(cake.d*.355,(right-cake.x)*.803);
 const insideX=cake.x-min((right-cake.x)*.49,.64*z.z);
 const depth=m?.587:.803;
 const dip=m?.669:.856;
 const footY=m?.55:.574;
 // The first lift clears the rim before the actor leaves the gift. The
 // middle lane runs in front of the lake, below both inscription blocks.
 const pathTo=path([[0,...r],
   [.091,right-.006*w,r[1]-z.z*mix(.523,1.11,high),z.z*.959],
   [.202,mix(w*(m?.777:.833),nearX,high),mix(h*depth,max(highY+.107*h,r[1]-3.04*z.z),high),z.z*.925],
   [.333,mix(w*(m?.621:.689),insideX,high),mix(h*dip,highY,high),z.z*mix(.91,.821,high)],
   [.477,w*(m?.334:.558),h*mix(footY+.1,m?.504:.347,high),z.z*.994],
   [.581,w*(m?.201:.484),h*mix(m?.554:.568,m?.59:.545,high),z.z*1.043],
   [.713,w*(m?.193:.358),h*(m?.623:.794),z.z*1.037],
   [.857,w*(m?.173:.223),h*(m?.714:.709),z.z*1.069],
   [1,w*(m?.19:.133),h*level,z.z*1.084]]);
 const at=value=>{
   const v=trip.where(value),q=pathTo(v),end=s(.735,1,v);
   q[0]+=z.z*.071*sin(wave*1.86)*end;
   q[1]-=z.z*end*(.114*sin(wave*2.18)+.21*bell(arrive-.169,.284));
   return q
 };
 const amp=s(0,.089,v);
 return {tag:amp===0?'gift':to?'wish-out':'wish-home',u,at,amp,progress:v,to,
   tail:.273,color:k,cheer:band(u,.076,.261,.85,1.14),impact:bell(arrive-.023,.241),
   docked:s(.9,1,v),heart:bell(arrive-.42,.56),fall:arrive}
}
function midnight(a,z,p,t,c){
 const {f,phase}=a,{W:w,H:h,portrait:m}=f;
 const {home,count,u:unit}=W.Eve.marks(a,c),q=phase.at;
 const long=c.take?.span!==18,start=long?-10:-5;
 const time=cycle(t-a.friend.bias,1532);
 const foot=[home[0]+unit*.01*sin(time*1.58),home[1]+unit*(.011*sin(time*2.48)+.003*sin(time*4.96)),home[2]];
 const base={tag:'midnight',amp:1,color:amber,tail:.23,cheer:.47,perch:1};
 if(phase.active&&q<0){
   const v=cycle(q,1),kick=sin(v*PI)**2;
   const high=count[1]-unit*(.102*kick+.022*s(-4,0,q)*kick);
   const bob=[count[0]+.021*unit*sin(PI*q),high,count[2]*(1+.13*kick)];
   const at=n=>[mix(foot[0],bob[0],s(0,1,n))+unit*.043*sin(n*PI),mix(foot[1],bob[1],s(0,1,n)),mix(foot[2],bob[2],s(0,1,n))];
   return {...base,tag:'count',at,u:c.duet?s(0,.48,q-start):c.take?1.5:(q-start)/.37,spin:-.136*sin(PI*q),cheer:kick,beat:kick,impact:bell(v-.067,.084)*.69}
 }
 if(phase.active&&q<3.31){
   const middle=m?[[.175,.804,.41,.94],[.37,.675,.602,1.22],[.542,.239,.547,1.11],[.746,.5,.398,.793],[.91,.864,.244,.914]]:
     [[.165,.519,.318,.932],[.323,.727,.173,.887],[.487,.852,.29,1.129],[.636,.674,.492,1.196],[.811,.517,.319,.881],[.878,.45,.254,.879]];
   const at=path([[0,...count],...middle.map(([v,x,y,d])=>[v,x*w,y*h,d*count[2]]),[1,...foot]]);
   const u=q/3.31;
   return {...base,tag:'strike',at,u,perch:s(.79,1,u),cheer:1,tail:.24,impact:bell(u-.479,.106)+bell(u-.964,.071)}
 }
 const rest=t0=>[foot[0],foot[1],foot[2]];
 return {...base,at:rest,u:2,cheer:.25+.56*pow(max(0,sin(2.1*time)),8)}
}

// A new cue can arrive on either screen while the performer is aloft.
// Decelerate into the next take-off, preserving the touch point and lean.
function returning(a,base,t){
 const packet=a.friend.arc;
 if(!packet||a.opts.scene!==packet.scene)return null;
 const {f}=a,{W:w,H:h,portrait:m}=f,k=packet.scene;
 const q=(t*1000-packet.at)/1000;
 const duration=k==='c'?1.62:k==='b'?1.53:2.363;
 if(q<0||q>=duration)return null;
 const [x,y,sz,spin,yaw,lean]=packet.point,rest=origin(base);
 const begin=[x*w,y*h,sz*h],u=q/duration;
 const left=base.x<x*w,sign=left?-1:1,along=n=>mix(x*w,base.x,n);
 const by=n=>mix(y*h,rest[1],n),power=sat(hypot((base.x-x*w)/w,(rest[1]-y*h)/h)*2);
 const keys=[[0,...begin]];
 if(k==='b'){
   keys.push([.32,along(.24),mix(by(.27),h*(m?.592:.727),power),base.z*.935],
      [.704,along(.804),mix(by(.7),h*(m?.64:.806),power),base.z*1.03],
      [.865,along(.961),rest[1]-base.z*power*.51,base.z*.93])
 }else{
   const edge=sign<0?.489:.535;
   const center=x>.53&&base.x<.45*w||x<.47&&base.x>.55*w;
   const mid=left?max(.33*w,min(edge*w,x*w))+.023*w:min(.829*w,max(x*w,edge*w));
   keys.push([.18,along(.069),max(begin[1]-.071*h*power,.141*h),sz*h*.99],
     [.531,center?mid:along(.482),center?max(by(.43),h*.462):by(.46)-.068*h*power,base.z*.948],
     [.79,along(.833),mix(by(.82),h*.763,power),base.z*1.049])
 }
 keys.push([1,...rest]);
 const at=path(keys);
 return {tag:'return',at,u,amp:s(1,.77,u),spin:spin*s(.612,0,u),initial:[yaw,lean,spin],tail:.283,
        color:k==='b'?(a.opts.cake?rose:ice):amber,impact:bell(u-.86,.111)*.63}
}
const score={x:sleigh,c:motor,b:birthday,n:midnight};
function plan(a,t,base,p,c){
 const k=a.opts.scene;
 const d=(!c.take&&returning(a,base,t))||score[k](a,base,p,t,c);
 if(!d)return {v:base,p,ride:null,center:origin(base)};
 const u=sat(d.u),at=d.at,[x,y,h]=at(u),amp=d.amp;
 const before=at(sat(u-.024)),after=at(sat(u+.024));
 const dx=(after[0]-before[0])/h,dy=(after[1]-before[1])/h;
 const vx=Math.tanh(dx*3.18),vy=Math.tanh(dy*4.86);
 const point=h/266,tick=cycle(t-a.friend.bias,2061),beat=d.beat||0;
 const rest=k==='b'?d.docked||0:k==='n'?d.perch||0:0;
 const speed=min(1,hypot(dx,dy)*3.34),burst=sat(d.impact||0);
 const cheer=(d.cheer||0)*amp;
 const gaze=mix(vx,base.dir*(k==='b'?-1:1),max(rest,(1-speed)*.39));
 const direction=abs(gaze)<.12?base.dir:Math.sign(gaze);
 const v={...base,x,y:y+h*(d.bounce||0)+point*focus(base),d:point,z:h,
    dir:amp>.28?direction:base.dir,spin:k==='x'?(d.spin||0)+.225*vx*amp:0};
 p.dir=v.dir;
 p.dx=mix(p.dx,1.83*sin(3.1*tick),amp);
 p.dy=mix(p.dy,-focus(v)+2.71*sin(tick*4.2)-3.8*cheer,amp);
 p.gaze=mix(p.gaze,gaze,amp);
 p.yaw=mix(p.yaw,gaze*(16.1+10*speed)+5*sin(tick*2.17),amp);
 p.pitch=mix(p.pitch,4.9-9.8*vy+3.2*sin(tick*3.13)+2.41*cheer,amp);
 p.lean=mix(p.lean,.071*sin(tick*3.9)+vx*(k==='x'?.056:.261)+(k==='n'?d.spin||0:0),amp);
 if(d.initial){
    const blend=s(.267,0,u);
    p.yaw=mix(p.yaw,d.initial[0],blend);
    p.lean=mix(p.lean,d.initial[1],blend);
    v.spin=mix(v.spin,d.initial[2],blend)
 }
 p.fold=mix(p.fold,0,amp*.978);
 p.shoes=k==='x'?false:k==='b'?amp>.18:true;
 p.seat=mix(p.seat,.34*rest,amp);
 p.kick=mix(p.kick,.74+.33*cheer,amp);
 p.swing=mix(p.swing,(9+17*speed+12*beat)*sin(tick*6.61)+8*vx,amp);
 p.glint=sat(p.glint+.4*cheer+.16*speed+.38*burst);
 p.tint=d.color;
 for(const [i,side] of [[0,-1],[1,1]]){
    const salute=.74+.24*sin(11.1*tick)*(.34+.66*cheer);
    const arm=side===v.dir?salute:.24+.22*cheer+.14*sin(6.22*tick);
    p.lift[i]=sat(mix(p.lift[i],arm+.19*beat,amp))
 }
 return {v,p,ride:d,center:[x,y,h],speed}
}
// Each thread trails its own point, so a turn banks the ribbon and the
// particles linger for a fraction of a second in the air it just crossed.
function wake(g,a,plan,t){
 const d=plan.ride;if(!d)return;
 const {at,u,tail,color,amp,impact=0,perch=0,docked=0}=d;
 const {v,center:[x,y,r]}=plan,{f,opts:o,lite}=a,k=o.scene;
 const focusY=k==='x'?.448:.344;
 const phase=cycle(t,1341);
 const bright=o.lights?1:.38;
 const near=W.North.on(f,x,r*1.46);
 if(near){
    dot(g,x,y+r*.101,r*.71,'#021024',.75*amp);
    light(g,()=>{
      dot(g,x-r*.134,y+r*.113,r*.862,color,.34*bright*amp);
      dot(g,x,y+r*.32,r*.49,ivory,.38*bright*amp);
    })
 }
 if(o.lights&&u>0&&u<1+tail&&d.tag!=='count'){
    const atFoot=n=>{const [xx,yy,b]=at(n);return [xx,yy+b*focusY]};
    const intensity=k==='c'||k==='x'?1:.89;
    trail(g,f,atFoot,u,tail,color,intensity,lite,lite?244:452);
    if(!lite){
       light(g,()=>{
          for(let j of [-1,1]){
            const thread=[];
            for(let i=0;i<=56;i++){
               const a=i*(1/56),value=u-a*tail*.942;
               if(value>1||value<0)continue;
               const [xx,yy,w]=at(value);
               const bend=.034+.143*a;
               const q=11.43*a+phase*4.32+j*1.047;
               const px=xx+j*w*bend*.534*sin(q);
               const py=yy+w*(focusY+j*bend*cos(q)+.082*a*a);
               thread.push([px,py]);
               if(i%6===1)spark(g,px,py,w*(.004+.006*sin(q)**2),ivory,.68*(1-a)*amp)
            }
            line(g,thread,max(.37,r*.0046),j>0?color:ivory,.493*amp)
          }
       })
    }
 }
 if(!near)return;
 const pedestal=sat(perch+docked);
 if(pedestal>.012){
   const power=pedestal*(.67+.25*sin(3.4*phase)**2);
   const alt=y+r*(.426+.016*sin(3.5*phase));
   light(g,()=>{
     dot(g,x,alt,r*.612,color,power*.61,.119);
     dot(g,x,alt,r*.269,ivory,power*.87,.079);
     const strand=[];
     for(let i=0;i<50;i++){
        const v=(i-25)/25;
        const xx=x+r*(v*.498);
        const yy=alt-r*(v*v*.096+.035*v);
        strand.push([xx,yy]);
        if(i%4===1)spark(g,xx,yy,r*.0073,ivory,power*.84)
     }
     line(g,strand,max(.52,r*.0062),color,power*.68);
     for(let i=-1;i<=1;i+=2)gleam(g,x+r*i*.467,alt-r*(.087+.034*i),r*(.044+.022*sin(phase*4.22+i)),ivory,power)
   })
 }
 if(o.lights&&impact>.03)light(g,()=>{
   for(let i=0;i<(lite?16:39);i++){
      const [u,v,d,q]=seeds[i+2114],theta=T*u,radius=r*(.48+.51*d+(1-impact)*.36);
      const xx=x+radius*cos(theta),yy=y+radius*sin(theta)*.794;
      if(i%7===0)gleam(g,xx,yy,r*(.033+.052*d),ivory,impact*.93);
      else spark(g,xx,yy,r*(.003+.009*v),i%3?color:ivory,impact*(.34+.64*q))
   }
 });
 if(k==='b'&&d.heart>.016){
    const heart=d.heart;
    const v=sat((d.fall+.21)/1.63),Y=y-r*(.544+.45*v);
    const X=x+(d.to?1:-1)*r*.351;
    light(g,()=>{
      dot(g,X,Y,r*.422,rose,heart*.61);
      const points=[];
      for(let i=0;i<64;i++){
        const q=T*i/63,j=(.67+.56*v)*r*.0128;
        const xx=X+j*16*sin(q)**3,yy=Y-j*(13*cos(q)-5*cos(2*q)-2*cos(3*q)-cos(4*q));
        points.push([xx,yy]);
        if(i%11===5)gleam(g,xx,yy,r*.039,ivory,heart);
        else spark(g,xx,yy,r*(.005+.006*sin(i+phase*4)**2),i%2?ivory:rose,heart)
      }
      line(g,points,r*.011,rose,heart)
    })
 }
}
W.Flight={plan,wake,origin,focus,passage};
})(window.Winter);

