
/* The dock, box and snow bank stay in world space. The actor's projected
   limbs, ribbon, lights and hit area all use the very same moving origin. */
(function(W){
'use strict';
const {s,sat,mix,cycle,line,spark,dot,gleam,alpha,light,seeds,trail}=W.After;
const {min,max,cos,sin,pow,exp,abs,floor,PI,round}=Math,TAU=PI*2;
const P=W.Sprout,GOLD='#ffcf75',PEARL='#fffae5',SKY='#a3e8ff',ROSE='#ffb1cc';
const bell=(t,d=1)=>exp(-((t/d)**2));
const ease=(lo,peak,end,v)=>s(lo,peak,v)*s(end,peak,v);
const beat=(time,duration,offset)=>bell(cycle(time+duration/2-offset,duration)-duration/2,.087);
const active=(v,a,b)=>v>=a&&v<=b;
const arc=(from,to,lift,bend=0)=>u=>{
  const q=.72*u+.28*s(0,1,u);
  return [mix(from[0],to[0],q)+bend*sin(PI*u),mix(from[1],to[1],q)-lift*sin(PI*u)]
};
function seat(a){
 const f=a.f,o=a.opts,{W:w,H:h,portrait:m}=f,b=o.scene==='b',x=o.scene==='x',n=o.scene==='n';
 const z=m?min(.13*h,.249*w):min(w*.134,h*((b||x?.182:.176)+.015*s(2.55,3.33,f.aspect)));
 const d=z/266;
 const X=m?w*(x||b?.84:n?.81:.187):
    x?min(w-z*.54,f.treeX+f.treeH*.537):
    b?min(w-z*.544,.743*w+.554*W.North.cakeBox(f,o).d):
    n?min(w-z*.65,w*(.932-.023*s(2,3.13,f.aspect))):w*(.218-.041*s(2,3.22,f.aspect));
 const Y=h*(m?(n?.953:b?.943:x?.939:.961):x?.921:b?.924:n?.929:.917);
 return {x:X,y:Y,z,d,dir:o.scene==='c'?1:-1,boxed:x||b}
}
function pigment(g,x,y,w,h,colors){
 const gradient=g.createLinearGradient(x,y,w,h);
 colors.forEach((c,i)=>gradient.addColorStop(i/(colors.length-1),c));return gradient
}
function patch(g,points,tone){
 g.fillStyle=tone;g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);g.closePath();g.fill()
}
// The red parcel flies with its passenger. The birthday parcel stays
// beside the cake and occludes the legs on take-off and landing.
// The moving present is a shallow 3D box. Both bands wrap around the lid
// in local coordinates so they remain attached as the visible side changes.
function flyingBox(g,p,part){
 const {theta,elevation}=p.parcel,cs=cos(theta),sn=sin(theta);
 const project=(x,y,z)=>[x*cs-z*sn-1.26,y+elevation*(x*sn+z*cs)-4.2+x*.024];
 const top=-87+p.rim;
 if(part==='inner'){
    patch(g,[project(-64,top-3,-64),project(64,top-3,-64),
       project(64,top-3,64),project(-64,top-3,64)],'#641526');
    return
 }
 const wrap=['#ab682a','#ffeab6','#fff6d5','#f9c36a','#a66321'];
 function side(i,face){
    const at=(x,y,w=64)=>face?project(i*w,y,-x*i):project(x,y,w);
    const plane=(l,r,a,b,colors,w=64)=>{
       const lt=at(l,a,w),rt=at(r,a,w),lb=at(l,b,w),rb=at(r,b,w);
       patch(g,[lt,rt,rb,lb],Array.isArray(colors)?pigment(g,...lt,...rt,colors):colors)
    };
    const shade=face?['#550f23','#a51c26','#641029']:['#ff654d','#bf2130','#ab1127','#901328'];
    const rim=face?['#8d162a','#c33936','#7e1421']:['#ff6f52','#da2430','#891126','#d12431'];
    plane(-64,64,top,1,shade);
    plane(-10,10,top,1,wrap);
    plane(-64,64,top+9,top+19,'#4b102488');
    plane(-66,66,top-4,top+11,rim,66);
    plane(-12,12,top-4,top+11,wrap,66);
    line(g,[at(-66,top-4,66),at(66,top-4,66)],1.43,PEARL,.901);
    line(g,[at(-66,top+11,66),at(66,top+11,66)],1.3,PEARL,.53);
    line(g,[at(-64,1),at(64,1)],1.31,'#ffce91',.57)
 }
 if(abs(sn)>.014)side(Math.sign(sn),true);
 side(0,false);
 const edge=project(sn>0?-66:66,top-3,66);
 gleam(g,...edge,5.1+5.91*p.glint,PEARL,.86);
 for(let i=0;i<20;i++){
   const [u,v,q]=seeds[317+i];
   const pt=project(118*(u-.5),top+20+q*61,64);
   spark(g,...pt,.73+v*.993,PEARL,.17+v*.34)
 }
}
function packageFront(g,k,flavor,p){
 const winter=k==='x',pink=k==='b'&&flavor;
 const hi=winter?'#f55744':pink?'#ffa3b6':'#c5f8ff',mid=winter?'#b41929':pink?'#c55277':'#639bd9',lo=winter?'#671526':pink?'#94314c':'#274d86';
 const sheen=winter?['#ac602a','#ffe49f','#ffefc9','#f8bd63','#a85a27']:['#8566a6','#fff8f1','#feffff','#ffe9fc','#997abd'];
 const H=-87+p.rim;
 g.save();
 patch(g,[[-82,H],[40,H+10],[40,-1],[-82,-10]],pigment(g,-68,H,24,10,[hi,mid,mid,lo]));
 patch(g,[[40,H+10],[79,H+1],[79,-11],[40,-1]],pigment(g,39,H,93,-10,[lo,mid,lo]));
 patch(g,[[-31,H+1],[-11,H+2],[-11,-4],[-31,-6]],pigment(g,-31,0,-11,0,sheen));
 patch(g,[[55,H+4],[63,H+2],[63,-7],[55,-4]],pigment(g,55,0,63,0,sheen));
 line(g,[[-82,H+12],[40,H+22],[79,H+13]],3,'#23132f',.53);
 patch(g,[[-85,H-4],[41,H+5],[41,H+20],[-85,H+11]],pigment(g,-85,0,41,0,[hi,mid,lo,mid]));
 patch(g,[[41,H+5],[82,H-4],[82,H+11],[41,H+20]],pigment(g,41,0,82,0,[lo,mid]));
 patch(g,[[-32,H-1],[-10,H],[-10,H+16],[-32,H+15]],pigment(g,-32,0,-10,0,sheen));
 patch(g,[[55,H+1],[64,H],[64,H+14],[55,H+17]],pigment(g,55,0,64,0,sheen));
 line(g,[[-84,H-4],[41,H+5],[82,H-4]],2.15,PEARL,.9);
 line(g,[[40,H+6],[40,-2],[-82,-10]],1.45,PEARL,.45);
 line(g,[[-84,H+11],[41,H+20],[82,H+11]],1.68,PEARL,.6);
 for(let i=0;i<14;i++){
   const [z,q,v]=seeds[i+304];
   spark(g,-75+105*z,H+26+q*40,.65+v,PEARL,.15+v*.34);
 }
 gleam(g,-79,H-3,6.2+6.1*p.glint,'#fff8cc',.56+p.glint*.43);
 gleam(g,29,H+48,7.8,PEARL,.74,.12);
 g.restore()
}
function pier(a,seat,g){
 const {d,x,y}=seat,L=W.North.fit(a),m=a.f.portrait;
 const shore=W.North.isPlate(a);
 if(!shore)return;
 const startX=m?-x/d-12:(L.X(160)-x)/d;
 const startY=m?-74:(L.Y(492)-y)/d;
 const point=(t,k)=>[mix(startX,-57,t)+k*mix(19,68,t),mix(startY,-37,t)-k*mix(1,4,t)];
 const end=point(1,-1),back=point(0,-1),side=point(1,1);
 patch(g,[back,end,[end[0],end[1]+9],[back[0],back[1]+3]],'#122139');
 patch(g,[back,end,side,point(0,1)],pigment(g,...back,...side,['#54505b','#b48d6b','#916344','#48373a']));
 const count=max(9,min(27,round((abs(startX)+abs(startY))*.029)));
 for(let j=0;j<=count;j++){
   const t=pow(j/count,1.4),u=point(t,-1),v=point(t,1);
   line(g,[u,v],.94+2*t,j%3?'#513935':'#fee2bf',.48);
   line(g,[[u[0],u[1]-2],[v[0],v[1]-2]],.69+t,'#ffd6a1',.5)
 }
 for(let edge of [-1,1]){
   let last=null;
   for(let j=0;j<7;j++){
     const t=pow(j/6,1.64),[dx,dy]=point(t,edge),w=3.6+5*t;
     if(edge<0)line(g,[[dx,dy],[dx,dy+w*3.4]],w*.56,'#211e29');
     if(!m){
       line(g,[[dx,dy],[dx,dy-w*2.7]],w*.56,'#453031');
       const tip=[dx,dy-w*2.7];
       if(last)line(g,[last,[mix(last[0],dx,.51),mix(last[1],tip[1],.5)+6*t],tip],.89+.46*t,'#ffcd98',.67);
       last=tip;
       light(g,()=>{dot(g,...tip,4*w,GOLD,.52);dot(g,...tip,w*1.17,PEARL,.92)});
     }
     if(edge<0)light(g,()=>{dot(g,dx,dy+w*3.5,1.25*w,GOLD,.19,3.1)})
   }
 }
}
function bank(a,g,z){
 const right=(a.f.W-z.x)/z.d;
 const span=max(150,right);
 g.save();
 // Snow shelf anchored at the far shore. Rock facets and warm flecks
 // pull their colours from the frozen river under the lamp.
 const water=17;
 const lip=u=>-29-19*cos(u*.0106)+6*sin(u*.049)+3*cos(u*.099)+29*s(-81,-184,u)-73*s(122,span+35,u);
 const edge=u=>water+6*sin(u*.061)+7*sin(u*.033)+1.62*cos(u*.267)+49*s(118,span+50,u)-13*s(-108,-190,u);
 const positions=[];
 for(let x=-188;x<=span+12;x+=5)positions.push(x);
 const shelf=positions.map(x=>[x,lip(x)]),base=positions.map(x=>[x,edge(x)]);
 patch(g,[...shelf,...base.slice().reverse()],pigment(g,0,-69,0,21,['#a7b1d0','#557497','#163057','#081c3e','#041528']));
 for(let i=0;i<120;i++){
    const [u,v,b,e,k]=seeds[i+340],x=-170+(span+198)*u,y=edge(x)-15*v;
    const r=(7+27*b)*s(-194,-120,x);
    patch(g,[[x-r,y],[x-.39*r,y-r*.86],[x+.21*r,y-r*.71],[x+r,y-r*.13],[x+.22*r,y+3]],pigment(g,x,y-r*.81,x-r*.12,y+1,[i%3?'#476389':'#2c446a','#182e50','#071c36']));
    if(k>.54)line(g,[[x-r*.58,y-.53*r],[x-r*.38,y-.86*r],[x+.39*r,y-.61*r]],2.7,'#7296be',.54);
 }
 const cap=shelf.map(([x,y])=>[x,y+max(0,(edge(x)-y)*(.47+.09*cos(.063*x)))]);
 patch(g,[...shelf,...cap.reverse()],pigment(g,0,-60,0,5,['#fff4dc','#b3cde9','#627d9e','#2d4671','#243554']));
 line(g,shelf,2.76,'#ebeeff',.79);
 for(let j=0;j<67;j++){
    const [u,v,r,m,q]=seeds[j+1208],x=-141+u*(span+145),y=lip(x)+v*17;
    line(g,[[x,y],[x+3+11*m,y-.6]],1.07+2*r,j%4?'#d3ebff':'#fff2ce',.29+.44*q);
 }
 light(g,()=>{dot(g,120,-47,102,GOLD,.67,.395);dot(g,36,-39,156,PEARL,.27,.19)});
 g.restore()
}
function suitcase(a,g,p){
  // For the three road and mountain pictures, the feet hang over
  // a leather case with two stitched straps and little brass latches.
  const ink=a.opts.color===1?['#174956','#329283','#a7e2d4']:a.opts.color===2?['#743b51','#c97185','#ffd5cb']:['#303253','#596294','#bacff8'];
  const band=['#523320','#bc7c52','#714228','#4e2924'],brass=['#8c551f','#ffdc93','#fffbd9','#b87932'];
  dot(g,4,3,206,'#031631',.986,.171);
  const capsule=(x,y,w,h,r,color)=>{
    g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);
    g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();
    g.fillStyle=color;g.fill();
  };
  const glaze=pigment(g,0,-55,0,2,[ink[2],ink[1],ink[0],ink[1],ink[0]]);
  capsule(-105,-54,210,56,11,glaze);
  capsule(-106,-51,212,19,7,pigment(g,0,-53,0,-31,[ink[2],ink[1],ink[1],ink[0]]));
  line(g,[[-99,-32],[101,-32]],1.77,'#1a1729',.89);
  line(g,[[-100,-29],[100,-29]],1.13,ink[2],.91);
  for(const s of [-1,1]){
    const x=s*72;
    capsule(x-8,-52,16,55,3,pigment(g,x-8,0,x+8,0,band));
    capsule(x-10,-39,20,15,2,pigment(g,x-10,0,x+10,0,brass));
    capsule(x-4,-36,8,10,2,'#6f422a');spark(g,x,-32,2.71,PEARL,.96);
    for(let j=0;j<6;j++)line(g,[[x-6,-3-j*4],[x-6,-5-j*4]],.92,PEARL,.79);
    capsule(s*95-9,-11,17,12,4,pigment(g,s*95-9,0,s*95+8,0,brass));
    gleam(g,x-6,-37,6.8,PEARL,.69+p.glint*.26)
  }
}
function ground(a,g,z,k,p,t){
 const x=k==='x',b=k==='b',n=k==='n';
 dot(g,0,2,272,'#041030',.87,.223);
 light(g,()=>{
   const tint=x?'#ff8665':p.tint;
   dot(g,2,-112,299,tint,.161);
   dot(g,-21,4,172,tint,.314,.178);
   for(let i=0;i<24;i++){
     const [a,c,d,e]=seeds[214+i],l=21+d*60;
     const xx=sin(t*.93+e*17)*17+70*(a-.5),y=6+c*96;
     line(g,[[xx-l*.5,y],[xx+l*.5,y]],1+e*3,i%3?tint:PEARL,(1-c)**2*.33);
   }
 });
 if(x||b){
   patch(g,[[-82,-91],[-44,-102],[79,-92],[39,-79]],x?'#6d1c2e':'#294669');
   return
 }
 // A powder bank on the river and a little timber landing by the beacon.
 if(n){
   bank(a,g,z);
   g.save();g.translate(120,-45);g.lineWidth=3;
   const flicker=.89+.097*sin(2.1*t);
   dot(g,0,-29,118,GOLD,.66*flicker);line(g,[[-12,-49],[-12,-6],[13,-6],[13,-49]],3,'#5b3d29');
   g.fillStyle='#ffca68';g.fillRect(-10,-47,21,39);
   patch(g,[[-21,-46],[0,-63],[22,-46]],'#794d30');line(g,[[-16,-50],[0,-64],[18,-49]],4,'#ffe8c6');
   line(g,[[-17,-5],[18,-5]],7,'#473330');
   light(g,()=>{dot(g,0,-27,27,PEARL,.99,1.2);dot(g,0,-28,79,GOLD,.54*flicker)});
   g.restore()
 }else if(!W.North.isPlate(a)){
   suitcase(a,g,p)
 }else{
   pier(a,z,g);
   patch(g,[[-156,-44],[-94,-61],[148,-61],[119,-42]],pigment(g,0,-68,0,-41,['#495264','#c68958','#c9b0a8','#8a674e']));
   patch(g,[[-156,-44],[119,-42],[116,-27],[-147,-28]],pigment(g,0,-44,0,-28,['#684634','#312936','#171828']));
   for(const x of [-106,89]){
      g.fillStyle=pigment(g,x-12,0,x+12,0,['#18171d','#896049','#3c2b2d']);g.fillRect(x-12,-32,24,37);
      line(g,[[x-12,-17],[x+12,-17]],3.1,'#c08e62')
   }
   line(g,[[-155,-44],[118,-42]],2,PEARL,.8);
   light(g,()=>{for(let i=0;i<7;i++){const x=-127+i*37;dot(g,x,-38,29,GOLD,.7);spark(g,x,-38,3,PEARL,.98)}})
 }
 dot(g,0,-45,104,'#07172c',.913,.266)
}

function poseAt(a,seat,t,clock,at,emission){
 const {opts:o,f}=a,k=o.scene,here=a.phase||{},take=clock.take;
 const style=o.hat||0,dir=seat.dir,bound=seat.boxed,x=k==='x',n=k==='n',b=k==='b',c=k==='c';
 const local=t-(a.friend.bias||0),u=cycle(local,1701),cue=at!==null&&!take?t-at/1000:-88;
 const p={...P.still(style),time:u,dir,tint:x?GOLD:W.North.tint(o),lite:a.lite,shoes:!bound,seat:1};
 const drift=cos(u*.94+.12),breath=sin(u*2.57),watch=sin(cycle(u-.54,9.2)*TAU/9.2);
 const salute=s(.1,.52,watch)*s(.99,.82,watch);
 let q=-20,start=-20,throwAt=0,stretch=0,lift=.25,clasp=0,joy=0,glance=0,shake=0,shut=0,peek=0;
 let sparkle=0,turn=.1,hi=0;
 if(x){
   q=active(cue,0,18)?cue:take?take.q-(take.span===18?1.11:6.41):a.age-5.09;
   if(!o.dream&&!take&&cue<0)q=-20;
   if(emission)q=emission.start;
   const h=a.pose?.heart||0,sky=a.pose?.galaxy||0;
   p.heart=h;
   const pop=bell(q-.52,.24);
   turn=.47*ease(0,1.72,3.64,q);
   stretch=pop*.86+.62*bell(q-3.73,.36)+h*.39;
   shake=sin(q*21)*ease(.043,.38,.92,q);
   lift+=.61*pop+sky*.53;
   glance=bell(q-1.82,1.22)*.8;hi=s(1.51,3.63,q)*s(9.42,4.8,q);
   clasp=.12*sky;
   joy=h*.75+.44*sky;
   sparkle=max(pop,h,sky*.64,bell(q-3.77,.36));
   start=q;throwAt=.47;
 }else if(n){
   q=emission?.age??here.at;
   const count=here.active&&q<0;
   const pulse=count?pow(1-cycle(q,1),3):0;
   const excitement=count?s(-8,-2,q):0;
   const warming=here.active?ease(-4.1,-2.55,-.08,q):0;
   const jump=here.active?ease(-.3,.46,1.37,q):0;
   const bow=here.active?bell(q+.37,.325):0;
   hi=count?.75+.17*pulse:here.active?s(7.63,4,q):.28;
   turn=hi*.52;
   clasp=here.active?s(-4.36,-3.2,q)*s(.189,-.32,q):0;
   joy=jump+(here.active?ease(.71,1.73,4.07,q):0)*.61;
   lift+=.29*excitement+.56*jump+.11*pulse;
   stretch=pulse*.267+1.45*jump-.42*bow;
   shake=excitement*.21*sin(q*17);
   shut=here.active?s(-.86,-.5,q)*s(.133,-.115,q):0;
   glance=s(-1.36,0,q)*s(2.05,.24,q);
   sparkle=max(jump,pulse*.62,warming);
   start=here.active?q+1.55:cycle(t+1.03,23.1)-13.1;
   throwAt=.26
 }else if(b){
   q=emission?.age??here.age;
   start=take?take.q-(take.span===18?1.1:4.15):active(cue,0,34)?cue:-20;
   if(emission)start=emission.start;
   throwAt=.44;
   const rise=bell(start-.49,.26);
   const swimming=here.swim||0,reading=(here.whale||0)*(1-here.returning);
   peek=(.54*swimming+.32*reading);
   shut=max(ease(-.29,.43,1.38,q),.3*ease(1.34,1.92,2.38,q));
   if(q<0&&start<0)shut=0;
   sparkle=max(rise,bell(q-.09,.321),bell(q-8.56,.49));
   turn=swimming*.67+reading*.29;
   stretch=rise+.36*bell(q-6.3,.36)+.68*bell(q-8.75,.27)-.6*shut;
   hi=.45+.46*rise;
   joy=.67*reading+.3*swimming;
   lift+=.64*rise+.29*swimming;
   glance=swimming;shake=sin(15*q)*.47*ease(8.49,8.63,9.18,q)
 }else if(c){
   q=emission?.age??here.age;
   const activeAge=here.active?q:-20;
   const send=ease(-.09,.398,1.1,activeAge),wave=ease(2.2,3.68,5.34,activeAge);
   const hold=here.active?s(1.02,.37,q):.924+.057*drift;
   start=here.active?q:cycle(t+5.1,21.7)-14.7;
   throwAt=.28;
   clasp=here.active?s(.49,.04,q):hold*s(.51,-.24,start)+hold*s(2.11,3.16,start);
   stretch=.91*send+.67*wave;
   joy=.24*send+.79*wave;
   turn=.43;hi=.5+.4*wave;
   sparkle=max(wave,bell(activeAge-1.37,.22),.68*hold);
   lift+=.59*send+.47*wave;glance=ease(.29,1.25,2.54,activeAge);
 }
 const twinkle=pow(max(0,sin(2.72*u)),14);
 const wave=salute*.23+joy*.86;
 p.glint=sat(.21+twinkle*.51+sparkle*.87);
 p.fold=sat(clasp);
 p.lean=dir*(.044+.054*drift+.077*glance+.139*shake)-.039*joy*cos(6.43*u);
 p.gaze=dir;p.up=.31+hi*.65;
 p.yaw=dir*W.clamp(10.6+turn*16+5.5*watch+4.33*glance-8*p.fold+shake*7,2,32);
 p.pitch=W.clamp(5.39+3.15*sin(.93*u)+10*hi+4.7*stretch-8.05*shut-5.66*p.fold,-8,21.8);
 p.dx=3.62*drift+dir*(2.6*joy+4.86*glance);
 p.dy=(bound?-136:-118.5)+breath*2.64-20*stretch+peek*32+2.52*shake;
 p.rim=-1.7*breath;
 p.blink=max(shut,beat(local,5.271,1.58),beat(local,8.903,5.248),beat(local,17.806,5.62));
 p.lift=[0,0];
 p.lift[dir>0?1:0]=sat(lift+.144*breath+.13*salute+wave*(.53+.34*sin(13*u)));
 p.lift[dir>0?0:1]=sat(.134+.127*sin(3.82*u)+.52*stretch+.46*joy);
 p.kick=.32+joy*(.46+.28*breath);p.swing=(7+joy*13)*sin(4.32*u+.63);
 p.q=q;p.cue=cue;p.start=start;p.throwAt=throwAt;p.shake=shake;p.shut=shut;p.joy=joy;p.burst=sparkle;
 return p
}
function transform(z,p,x,y){
 const angle=z.spin||0;
 const cx=p.dx+x*cos(p.lean)-y*sin(p.lean),cy=p.dy+y*cos(p.lean)+x*sin(p.lean);
 if(!angle)return [z.x+z.d*cx,z.y+z.d*cy];
 const r=W.Flight.focus(z);
 return [z.x+z.d*(cx*cos(angle)-(cy+r)*sin(angle)),z.y+z.d*(-r+(cy+r)*cos(angle)+cx*sin(angle))]
}
function source(z,p){
 if(p.fold>.68)return transform(z,p,sin(p.yaw*PI/180)*42,32);
 const hand=P.reach(p,z.dir);
 return transform(z,p,hand.x+z.dir*3,hand.y-10)
}
function twirl(g,x,y,r,c,glint){
 light(g,()=>{
    dot(g,x,y,r*4.85,c,.73*glint);
    dot(g,x,y,r*1.48,PEARL,.54*glint);
    gleam(g,x,y,r*1.22,PEARL,glint,.08)
 })
}

function routes(a,g,t,z,p,clock,base){
 const {f,opts:o,lite}=a,{W:w,H:h,portrait:m}=f,{start,q}=p;
 const flow=[],hand=source(z,p);
 const fly=(path,time,span,col,tail=.288,strength=1)=>{
    const u=time/span;
    if(u<=0||u>1+tail)return;
    const [x,y]=path(min(1,u));
    flow.push({x,y,u,strength});
    trail(g,f,path,u,tail,col,strength,lite,272);
    if(u<1)twirl(g,x,y,z.d*20,col,strength*s(0,.03,u)*s(1,.929,u))
 };
 const pop=(pt,v,col,scale=1)=>{
    if(v<0||v>=1.38)return;
    const [x,y]=pt,amt=s(1.38,.022,v),r=z.z*scale;
    if(!W.North.on(f,x,r))return;
    light(g,()=>{
       dot(g,x,y,r*.89,col,amt*.63);
       dot(g,x,y,r*.952,PEARL,.7*amt,.043);
       gleam(g,x,y,r*(.21+.15*v),PEARL,.99*amt,v*.36);
       for(let i=0;i<(lite?19:47);i++){
          const [a,b,e,d,l]=seeds[1900+i];
          const phi=e*TAU,distance=r*(.24+a*.68)*(1-exp(-v*3.55)),xx=x+distance*sin(phi),yy=y+distance*cos(phi)*.65+r*v*v*.188;
          const power=amt*sat(1-v*b*.75);
          dot(g,xx,yy,r*(.021+.06*d),col,power*.77);
          if(i%7===1)gleam(g,xx,yy,r*(.014+.026*l),PEARL,power);
          else spark(g,xx,yy,r*(.0032+.0075*l),i%2?PEARL:col,power)
       }
    })
 };
 // An emission starts at the hand pose at that instant, even if the
 // present viewport is the other side of the centre console.
 const home=[base.x,base.y-base.d*201];
 const atHand=(delay,when=p.start)=>{
   const dt=when-delay;
   if(!active(dt,0,4.86))return hand;
   const past=poseAt(a,base,t-dt,clock,a.friend.at,{start:delay,age:p.q-dt});
   if(o.scene==='n'){
      const r=W.Eve.marks(a,clock),[x,y,h]=a.phase.active?r.count:r.home;
      const launch={...base,x,y:y+118.5*h/266,z:h,d:h/266};
      return source(launch,past)
   }
   if(a.friend.arc){
     const {v}=W.Flight.plan(a,t-dt,base,past,clock);return source(v,past)
   }
   return source(base,past)
 };
 
 if(o.scene==='x'){
    const top=[f.treeX,f.treeY+f.treeH*(o.particles===3&&o.shape>=2?.44:.003)];
    const send=atHand(.47);
    const stage=[m?.16*w:.38*w,m?.488*h:.744*h];
    fly(arc(send,stage,.085*h,-.021*w),start-.47,1.45,GOLD,.31,.96);
    pop(stage,start-1.92,GOLD,.566);
    fly(arc(stage,top,h*(m?.119:.168),w*(m?-.04:-.049)),start-1.95,1.809,GOLD,.341);
    pop(top,start-3.759,GOLD);
    if(a.pose?.heart>.37&&o.shape<2){
       const beat=a.pose.beat;
       light(g,()=>dot(g,z.x,z.y-z.z*.523,z.z*.81,'#ffd694',.102*beat))
    }
 }else if(o.scene==='n'){
    const dial=W.North.companionDial(f);
    const end=[w*(m?.17:.213),h*(m?.447:.40)],active=a.phase.active;
    const gold=[w*(m?.81:.561),h*(m?.339:.198)];
    if(active){
       const age=q+(clock.take?.span===18?5:10);
       fly(arc(atHand(.26,age),[dial.x,dial.y+dial.r],.128*h),age-.26,1.16,p.tint,.29,.87);
       pop([dial.x,dial.y+dial.r],age-1.42,GOLD,.51);
       fly(arc(atHand(.26),end,.33*h,.026*w),start-.26,1.29,GOLD,.35,1);
       pop(end,q,p.tint,1.27);
       fly(arc(end,gold,.17*h),q+.001,1.46,p.tint,.365,.67);
       pop(gold,q-1.461,GOLD,.71)
    }else if(o.dream&&o.lights){
       const shore=W.North.landmark(a);
       fly(arc(atHand(1.1),[shore.x,shore.y],.14*h),start-1.1,3.46,p.tint,.24,.68);
       pop([shore.x,shore.y],start-4.56,GOLD,.41)
    }
 }else if(o.scene==='c'){
    const b=W.fete.carFrame(f,o.model,0),lamp=W.fete.companionLamp(b,o.model);
    const beacon=W.North.landmark(a),active=a.phase.active;
    if(!active)return {flow,hand};
    const pt=lamp;
    const portal=atHand(active?.28:.21);
    const startTime=active?.28:.21,end=active?1.375:2.4;
    fly(arc(portal,pt,(m?.118:.116)*h),start-startTime,end-startTime,GOLD,.36);
    pop(pt,start-end,SKY,active?.96:.58);
    if(active){
       const target=W.North.isPlate(a)?[beacon.x,beacon.y]:home;
       fly(arc(pt,target,h*.094,w*.017),start-1.61,1.89,SKY,.24,.68);
       pop(target,start-3.5,GOLD,.74)
    }
 }else{
    const v=W.North.cakeBox(f,o),flame=[v.wick,v.tip];
    const whale=[(m?.26:.234)*w,h*(m?.652:.515)];
    const ice=o.cake?ROSE:SKY;
    const left=atHand(.44);
    fly(arc(left,flame,h*(m?.042:.053),.066*w),start-.44,1.41,ice,.31);
    if(start>=1.85)pop(flame,start-1.85,GOLD,.73);
    // The whale carries the outgoing light. A second speck slips back
    // below the lettering, across the seam and into the sprout.
    if(!clock.take&&o.dream&&o.lights&&q===-1&&p.cue<0){
      const here=W.North.landmark(a),u=cycle(t+7.068,22.57);
      if(here.x>0){
         fly(arc([here.x,here.y],home,h*.081),u,3.66,ice,.207,.68);
         pop(home,u-3.66,GOLD,.332)
      }
    }
    if(q>0&&!a.phase.returning){
      fly(arc(flame,whale,h*(m?.077:.081)),q-.22,3.384,ice,.219,.77);
      pop(whale,q-3.604,ice,.555);
      const pocket=[(m?.33:.373)*w,h*(m?.822:.744)];
      fly(arc(whale,pocket,-.074*h),q-5.08,1.31,GOLD,.31,.66);
      fly(arc(pocket,home,-.116*h,-.012*w),q-6.39,2.21,ice,.319,.92);
      pop(home,q-8.6,GOLD,.734);
    }
 }
 return {flow,hand}
}

function flakes(a,g,t,z,p){
 const k=a.opts.scene,drop=k==='x',b=k==='b';
 if(!a.opts.lights)return;
 light(g,()=>{
  const force=(drop?abs(p.shake):p.burst);
  for(let i=0;i<(a.lite?15:33);i++){
    const [u,v,bias,d,f,y]=seeds[802+i];
    const h=cycle(t*.34+v,1),float=h*(1-h)*4;
    const x=z.x+z.z*((u-.5)*1.44+.07*sin(t+v*84)),yy=z.y-z.z*(drop?1.31-1.21*h:h*1.25);
    const c=drop?PEARL:b?p.tint:GOLD;
    const d0=.42*float*(.43+.57*sin(5.3*t+v*12)**2);
    if(i%8===0)gleam(g,x,yy,z.d*(5.8+4*y),c,d0,.13);
    else spark(g,x,yy,z.d*(.9+1.54*d),c,d0+.32*force)
  }
  if(drop){
    for(let i=0;i<9;i++){
      const [u,v,f,b]=seeds[133+i],off=(u-.5)*126;
      const q=cycle(t+v*5,6),age=p.start-.116;
      const jump=s(.0,.5,age)*s(1.28,.44,age);
      const [x,y]=transform(z,p,off+jump*152*(f-.5),-83+.0096*off**2-jump*69*b);
      spark(g,x,y,(2.6+v*1.57)*z.d,PEARL,s(.3,3.1,q)*s(5.98,5.2,q))
    }
  }
 })
}
class Companion{
 constructor(){this.style=0;this.ready=null;this.reset()}
 reset(){this.at=null;this.stats=null;this.pass=null;this.bias=0;this.flow=[];this.arc=null}
 leave(a,at){
   const m=this.stats;
   if(!m||m.scene!==a.opts.scene||!['b','c','x'].includes(m.scene)||m.air<.065)return null;
   if(m.scene==='x'&&a.opts.shape!==0)return null;
   return {scene:m.scene,at,point:[m.worldX/a.f.W,m.y/a.f.H,m.z/a.f.H,m.spin,m.yaw,m.lean]}
 }
 glide(packet){
   const p=packet?.point;
   if(!packet||!['b','x','c'].includes(packet.scene)||!Number.isSafeInteger(packet.at)||Math.abs(Date.now()-packet.at)>4000||
       !Array.isArray(p)||p.length!==6||!p.every(Number.isFinite)||p[0]<0||p[0]>1||p[1]<0||p[1]>1||p[2]<=0||p[2]>.5||
       abs(p[3])>1||abs(p[4])>36||abs(p[5])>1)this.arc=null;
   else this.arc={at:packet.at,scene:packet.scene,point:[...p]}
 }
 load(key=this.style){
    if(this.img?.loaded)this.prior={img:this.img,style:this.style};
    this.style=key===1?1:0;
    this.img=P.load(this.style,k=>{if(k===this.style&&this.ready)this.ready()});
    if(this.img.loaded&&this.avatar)this.portrait(this.avatar)
 }
 portrait(node,sec=0){
    this.avatar=node;
    const frame=round(sec*12);
    if(frame&&this.avatarFrame===frame&&this.avatarStyle===this.style)return;
    this.avatarFrame=frame;this.avatarStyle=this.style;P.icon(node,this.style,sec)
 }
 hit(x,y){
    const m=this.stats;
    return !!m&&m.slice&&Math.hypot((x-m.x)/max(26,m.z*.548),(y-m.y)/max(26,m.z*.601))<=1
 }
 draw(a,t,clock){
    clock=W.Duet.forArt(clock);
    const {f,opts:o}=a,g=a.glint;
    this.stats=null;
    if(!f||clock.take?.pre)return;
    if(this.style!==o.hat||!this.img)this.load(o.hat);
    if(this.img?.loaded)this.prior=null;
    const img=this.prior?.img||this.img;
    if(!img?.loaded)return;
    const base=seat(a),p=poseAt(a,base,t,clock,this.at),k=o.scene;
    if(this.prior)p.style=this.prior.style;
    const state=W.Flight.plan(a,t,base,p,clock),{v:z,ride}=state;
    const [cx,cy]=transform(z,p,0,0);
    if(k==='x'&&ride?.amp>.005){
       const amount=ride.amp;
       p.parcel={theta:.312+amount*(.381*sin(p.time*2.24)-.0142*p.yaw),elevation:.107+amount*.045*sin(p.time*1.91)}
    }
    const visible=cx>=f.D&&cx<f.D+f.w;
    const slice=cx+z.z*.549>f.D&&cx-z.z*.549<f.D+f.w;
    const location=(v,paint)=>{
       g.save();g.translate(v.x,v.y);g.scale(v.d,v.d);
       if(v.spin){const y=W.Flight.focus(v);g.translate(0,-y);g.rotate(v.spin);g.translate(0,y)}
       paint();g.restore()
    };
    g.save();g.translate(-f.D,0);
    if(W.North.on(f,base.x,base.z*2.4)){
       location(base,()=>alpha(g,k==='x'?1-(ride?.amp||0):1,()=>ground(a,g,base,k,p,t)))
    }
    if(k==='n')W.Eve.glints(a,g,t-this.bias,clock);
    W.Flight.wake(g,a,state,t-this.bias);
    if(slice){
       location(z,()=>{
          if(p.parcel)flyingBox(g,p,'inner');
          P.pose(g,img,p);
          if(p.parcel){
             const u=s(.005,.42,ride.amp);
             alpha(g,1-u,()=>packageFront(g,k,o.cake,p));alpha(g,u,()=>flyingBox(g,p,'front'))
          }else if(k==='x')packageFront(g,k,o.cake,p)
       })
    }
    if(k==='b'&&W.North.on(f,base.x,base.z))location(base,()=>packageFront(g,k,o.cake,p));
    if(W.North.on(f,cx,z.z))flakes(a,g,t-this.bias,z,p);
    if(o.lights||clock.take||this.at!=null&&t-this.at/1000<20||a.phase?.active||k==='b'&&a.phase?.age>0){
       const {flow,hand}=routes(a,g,t,z,p,clock,base);
       if(W.North.on(f,cx,z.z)){
          let lightness=.66+.21*sin(t*3.56);
          const sink=p.start-p.throwAt;
          if(active(sink,-.5,4.08))lightness=sat(s(.15,-.3,sink)+s(2.95,4.04,sink));
          if(k==='n'&&a.phase.active)lightness=max(lightness,s(-4,-2,p.q)*s(.13,-.21,p.q));
          if(k==='c'&&a.phase.active)lightness=s(.66,.21,p.q)+.7*s(2.5,3.82,p.q);
          if(k==='b'&&a.phase?.sea>.2)lightness*=.81;
          twirl(g,hand[0],hand[1],(12.4+8*p.glint-4.32*p.fold)*z.d,k==='c'?GOLD:p.tint,sat(lightness))
       }
       this.flow=flow;
    }else this.flow=[];
    g.restore();
    this.stats={scene:k,style:p.style,visible,slice,x:cx-f.D,y:cy,worldX:cx,z:z.z,stage:p.q,gesture:p.start,
      motion:ride?.tag||'rest',air:ride?.amp||0,progress:ride?.progress??0,target:ride?.to??0,
      fold:p.fold,tilt:p.pitch,blink:p.blink,bob:p.dy,yaw:p.yaw,lean:p.lean,spin:z.spin||0,flow:this.flow};
 }
}
W.Companion=Companion;
})(window.Winter);

