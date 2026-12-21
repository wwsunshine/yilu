
/* A single world in CSS pixels. Each screen crops it at f.D, including the
   reflections and the aurora. No wall-clock offsets are added per viewport. */
(function(W){
'use strict';
const L=W.North={},A=W.After,F=W.fete;
const {min,max,abs,cos,sin,PI,pow}=Math,TAU=2*PI;
const {s,mix,alpha,light,gleam,dot,spark,seeds,cycle}=A;
const gold='#ffcd82',pearl='#fff8d9',ice='#9ae2ff';
L.prime=(a,o)=>{
  if(o.scene==='n')a.fetch('astrolabe');
  if(o.scene==='b'){a.fetch('gateaux');a.fetch('navigator')}
};
L.isPlate=a=>['festival','beacon','lagoon'].includes(a.assetKey);
L.tint=o=>o.scene==='n'?[gold,'#95dcff','#ff95c7'][o.color]:o.scene==='b'?(o.cake?'#ff9fad':'#aadfff'):[gold,'#73eeda','#ffa1bb','#c2c8ff'][o.color];
L.unit=f=>min(f.H/724,f.W/(f.portrait?690:1420));
L.on=(f,x,r=10)=>x+r>f.D&&x-r<f.D+f.w;
L.fit=a=>{
 const {f,opts:o}=a,{W:w,H:h,portrait:m}=f,c=o.scene==='c',b=o.scene==='b';
 // Keep distinct silhouettes out of the area reserved for a dedication.
 const extra=s(1.69,2.91,f.aspect);
 const sh=m?min(.51*h,w*.85):h*(b?mix(.645,.912,extra):c?mix(.57,.686,extra):mix(.607,.813,extra));
 const sw=m?max(w,sh*2.28):w*(1+(b?0:c?.052:.118)*extra);
 const x=m?-sw*(b?.021:c?.025:.067):w-sw,y=h-sh;
 const X=i=>x+sw*i/2172,Y=i=>y+sh*i/724;
 return {x,y,sw,sh,X,Y,water:Y(b?618:c?481:592)}
};
// Sky graded to the horizon of the panorama. The ice, town and windows
// stay at the very bottom, leaving the upper third for the moving lights.
L.back=(a,g)=>{
 const {f,opts:o}=a,{W:w,H:h}=f,img=a.images[a.assetKey];
 const {x,y,sw,sh,X,Y}=L.fit(a);
 const c=o.scene==='c',b=o.scene==='b';
 const top=c?'#021124':b?'#07102b':'#03112a';
 A.wash(g,0,0,w,h,top);
 if(img){
   // Sample a broad portion of the empty sky rather than stretching its stars.
   g.drawImage(img,x,y,sw,sh);
   const grad=g.createLinearGradient(0,y-.5,0,y+sh*(c?.232:.256));
   grad.addColorStop(0,top);grad.addColorStop(.27,top+'d5');grad.addColorStop(1,top+'00');
   A.wash(g,0,0,w,h,grad);
 }
 if(o.dream)W.galaxy(g,f,{scene:'x',color:b&&o.cake?2:0});
 const dusk=g.createLinearGradient(0,0,0,h);
 dusk.addColorStop(0,'#00062135');dusk.addColorStop(.51,'#04061a00');dusk.addColorStop(.86,'#00112d02');dusk.addColorStop(1,'#0310205a');
 A.wash(g,0,0,w,h,dusk);
 if(o.dream){
   light(g,()=>{
     for(let i=0;i<(a.lite?680:1700);i++){
       const [u,v,b,d,k,e]=seeds[i],x=u*w,y=v*h*.728;
       if(!L.on(f,x))continue;
       const energy=(.14+.68*k)*s(.728,.34,y/h);
       spark(g,x,y,(.31+pow(b,4)*.96)*L.unit(f),d<.28?'#ffd7ac':'#b9ecff',energy);
       if(i%16===4)dot(g,x,y,(2+6*k)*L.unit(f),k<.4?gold:ice,.42*energy)
     }
   })
 }
};
// Specular ribbons on the lake drift in short, broken wavelets.
L.mirror=(g,f,x,y,r,t,col,amp,seed=0,n=57)=>{
 if(amp<=.001||!L.on(f,x,r*2))return;
 const h=f.H-y,k=L.unit(f);
 dot(g,x,y+.35*h,r*.57,col,amp*.29,max(.088,h/r*1.45));
 for(let j=0;j<n;j++){
   const [a,b,c,d,e,z]=seeds[(j*3+seed)%2688];
   const v=a**1.32;
   const u=t*(1.37+1.15*c)+d*16;
   const xx=x+((b-.5)*(.15+v*.92)+sin(u)*(.025+v*.019))*r;
   const yy=y+h*(v+.008*sin(1.19*u));
   const p=amp*(.27+.72*sin(u+37*e)**2)*(.9-.78*v);
   const stretch=r*(.028+.175*z)*(.44+.78*v);
   dot(g,xx,yy,stretch,col,p,max(.031,min(.47,k*2.63/stretch)));
   if(c>.55)A.line(g,[[xx-stretch*.26,yy],[xx+stretch*.23,yy]],k*.87,pearl,p*.75)
 }
};
const sites={
 n:[[375,362,35],[391,428,48],[124,582,26],[114,624,42],[307,553,26],[561,525,25],[638,529,23],[701,533,20],[765,539,20],[815,553,21],[986,556,27],[1167,554,24],[1307,553,27],[1784,563,18],[1956,558,31],[2107,641,48]],
 c:[[156,465,48],[45,505,24],[190,484,24],[241,465,20],[296,458,17],[363,447,16],[416,458,18],[478,465,18],[602,464,12]],
 b:[[144,631,42],[136,405,52],[75,452,15],[218,475,32],[281,492,25],[147,552,35],[321,573,25],[458,573,19],[566,589,16],[832,627,17],[982,620,16],[2122,599,44]]
};
// Each landmark belongs to the scenery, so it remains a valid target
// when the title is hidden, custom text is long, or a separate left screen
// has no view of the main prop. The region is defined in artwork space.
const beaconPoint={n:[376,370],c:[317,253],b:[138,406]};
L.landmark=a=>{
 const v=L.fit(a),[u,y]=beaconPoint[a.opts.scene];
 return {x:v.X(u),y:v.Y(y),w:max(26,.044*v.sw),h:max(29,.107*v.sh)}
};
L.hitLandmark=(a,x,y)=>{
 if(!L.isPlate(a)||x<0||x>a.f.w||y<0||y>a.f.h)return false;
 const rect=L.landmark(a);
 return ((x+a.f.D-rect.x)/rect.w)**2+((y-rect.y)/rect.h)**2<1.18
};
function harbor(a,g,t,p){
 const {f,opts:o}=a,{X,Y,water,sw,sh}=L.fit(a),k=min(sw/2100,sh/664),b=o.scene==='b',n=o.scene==='n';
 const sweep=b?p.age<0?-2:p.age-1.1:n&&p.active?10+p.at:o.scene==='c'?p.lightPath:cycle(t,13);
 light(g,()=>{
    if(o.scene!=='c'){
       const v=L.landmark(a);
       const power=(.58+.42*sin(2.29*t)**4)*(n&&p.active?.52:1);
       gleam(g,v.x,v.y,17*k,pearl,power);dot(g,v.x,v.y,k*63,gold,.411*power)
    }
    sites[o.scene].forEach(([u,v,r],i)=>{
       const x=X(u),y=Y(v);
       if(!L.on(f,x,r*k*5))return;
       const q=.37+.13*sin(i*4+t*1.86)+.085*sin(t*3.73+u);
       const hit=s(-.86,0,sweep-3.8*(b?1-u/2172:u/2172))*s(2.36,.02,sweep-3.8*(b?1-u/2172:u/2172));
       const amp=(q+hit*.81)*(n&&p.active&&p.at<0?.3+.64*s(-9.7,-.2,p.at):1);
       dot(g,x,y,k*r*(1.23+hit*1.6),gold,amp);
       if(r>28||hit>.47)gleam(g,x,y,k*(r*.216+hit*8),pearl,amp*.85);
       if(v<618&&(i%3===0||i===1))L.mirror(g,f,x,water,k*(r+26),t+.21*i,gold,.47*amp,i*37,a.lite?10:24)
    })
 })
}
L.sky=(a,g,t,clock,p)=>{
 const {f,opts:o}=a,{W:w,H:h,portrait:m}=f,b=o.scene==='b',n=o.scene==='n';
 const color=b&&o.cake?2:n?o.color:o.color===2?2:0;
 if((b&&o.cake)||(n&&o.color))A.wash(g,0,0,w,h,color===2?'#58113f':'#023989',b?.163:.147);
 if(o.dream){
   const curtain=a.aurora;
   curtain.update(f,{scene:'x',color},t,a.lite);
   const power=(o.scene==='c'?.59:b?.84:.99)*(n&&p.active?.72+.23*s(-6,.8,p.at):1);
   light(g,()=>{
      alpha(g,power,()=>g.drawImage(curtain.el,0,0,w,h*(m?.91:.724)));
      if(!a.lite)alpha(g,power*.117,()=>g.drawImage(curtain.el,-w*.03,0,w*1.06,h*.63));
      if(L.isPlate(a)){
         const y=L.fit(a).water;
         alpha(g,.195*power,()=>{
           const n=a.lite?9:19;
           for(let i=0;i<n;i++){
             const v=i/n,dx=.016*h*cos(t+i*i*.28);
             g.drawImage(curtain.el,0,(.64-.51*v)*curtain.h,curtain.w,curtain.h*.09,dx-.022*h,y+(h-y)*v,w+.044*h,(h-y)/n+1)
           }
         })
      }
   })
 }
 if(o.lights){
    A.sky(g,f,t,.83,a.lite,.82);
    if(L.isPlate(a))harbor(a,g,t,p)
 }
};
L.near=(a,g,t,p)=>{
 const {f,opts:o}=a,{W:w,H:h,portrait:m}=f,k=L.unit(f);
 if(!o.lights||!o.dream)return;
 const b=o.scene==='b',n=o.scene==='n',ink=L.tint(o);
 const count=(a.lite?87:253)*(m?.52:f.split?1.3:1);
 light(g,()=>{
   for(let i=0;i<count;i++){
     const [u,v,c,d,z,e]=seeds[1702+i],deep=pow(z,4);
     const speed=(.012+(.028+.043*deep)*c)*(b?-.73:1);
     const y=cycle(v+t*speed,1.08)-.04;
     const x=u*w+(.011+.031*deep)*h*sin(t*.36+d*12+y*6);
     if(!L.on(f,x,12))continue;
     const r=k*(.52+1.1*e+deep*2.95),amp=(.18+.48*d)*(.57+.43*sin(t*(c+1.21)+u*53)**2);
     const col=b&&c>.42||n&&e>.91?ink:'#e8f6ff';
     if(i%33===0)gleam(g,x,y*h,4.4*r,col,amp);
     else if(deep>.42)dot(g,x,y*h,3.8*r,col,amp*.66);
     else spark(g,x,y*h,r*.86,col,amp*.85)
   }
 })
};
})(window.Winter);

(function(W){
'use strict';
const A=W.After,F=W.fete,L=W.North,{min,max,PI}=Math;
const {alpha,gleam,s,dot}=A;
const white='#fffcf2',pale='#fff5db',gold='#ffdb99',cjk='Verse,Classic,ClassicAll,"Songti SC","Noto Serif CJK SC",serif',bold='Burst,system-ui',cursive='Swashes,Quill,cursive';
const brand=L.brand=(g,x,y,w)=>{
 if(!W.inlay.li)return;
 g.save();g.translate(x,y);g.scale(w/48,w/48);g.translate(-24,-10);
 g.fillStyle=white;g.fill(W.inlay.li);g.restore()
};
function hairline(g,x,y,d){
 const v=g.createLinearGradient(x-d,y,x+d,y);
 for(const [s,opacity] of [[0,'00'],[.43,'ba'],[.44,'00'],[.56,'00'],[.57,'ba'],[1,'00']])v.addColorStop(s,gold+opacity);
 A.line(g,[[x-d,y],[x+d,y]],max(.5,d*.0062),v);
 gleam(g,x,y,d*.054,pale,.98);
 for(const i of [-1,1])A.spark(g,x+i*d*.129,y,d*.011,gold,1)
}
const salute=who=>who?(/^(给|致|亲爱的|To\b)/i.test(who)?who:'给'+who):'';
// Names in Latin script break at word boundaries. Keep each Chinese
// title on one or two balanced lines without a leading punctuation mark.
function headline(text){
 if(!text)return [];
 if(!/[A-Za-z]/.test(text)||text.length<=9)return W.lines(text,7);
 const parts=text.split(/\s+/);
 if(parts.length<2)return [text];
 let best=1,cost=Infinity;
 for(let i=1;i<parts.length;i++){
   const a=parts.slice(0,i).join(' '),b=parts.slice(i).join(' ');
   const score=Math.abs(a.length-b.length)+(a.length>b.length?1:0);
   if(score<cost){cost=score;best=i}
 }
 return [parts.slice(0,best).join(' '),parts.slice(best).join(' ')]
}
L.letter=(g,a,c,p)=>{
 const {opts:o,f}=a,{W:w,H:h,portrait:m,split}=f;
 const b=o.scene==='b',rev=b&&p.reveal,car=o.scene==='c',n=o.scene==='n',hand=o.font===3;
 const span=m?w*.846:min(w*(split?.37:.366),h*1.19),x=m?w*.5:w*(rev?.748:split?.252:.251);
 const tint=(hand||n?gold:car?['#b7ffdb','#a4f9ff','#ffb8ce','#c6d5ff'][o.color]:b?o.cake?'#ffc5cd':'#b7ffed':['#b7ffdb','#b5e9ff','#ffbfd2'][o.color]);
 const unit=m?min(w,h*.494):min(h,w*.587);
 const model=['i6','L9','MEGA'][o.model];
 const hidden=b&&!rev,who=rev?salute(o.who):'';
 const sub=hidden?'':o.sub,sign=hidden?'':[o.sign,o.date&&o.date.replaceAll('-',' · ')].filter(Boolean).join('    /    ');
 const custom=hidden?'':o.title;
 const latin=!!custom&&!/[\u3000-\u9fff]/.test(custom)&&/[A-Za-z]/.test(custom);
 const words=W.lines(hidden?'今晚，星星听你的。':o.verse,16);
 const extra=(words.length>1?1:0)+(sign?1:0)+(sub?1:0)+(n&&o.clock&&!c.arrived?1:0);
 const size=m?min(w*.043,h*.0223):min(h*(split?.041:.0385),span*.063);
 const cap=(m?min(h*.109,w*.202):min(h*(split?.18:.168),span*.278))*(1-.054*extra)*(who?.92:1)*(hand&&!custom?.962:1);
 const cy=(m?.212:split?.347:.345)*h-size*extra*(m?.392:.599)+(who?.32*size:0);
 const customRows=headline(custom);
 let gap=cap*(hand?1.232:car?1.156:1.07);
 const mono=custom&&customRows.length===1;
 if(mono)gap*=.77;
 const y0=cy-gap-cap*(hand?.269:.251);
 if(car&&o.plate)F.line(g,o.plate,w*(m?.5:.743),h*(m?.922:.936),unit*.04,min(w*(m?.86:.391),h*1.16),cjk,'#ffefd9',.118,400,0,true);
 if(!L.on(f,x,.53*span))return;
 g.save();
 if(!m&&L.isPlate(a)){
   dot(g,x,cy+gap*.65,span*.79,'#03102a',.325,.663);
   if(n&&p.active&&p.at<7)dot(g,x,cy,span*.784,'#010824',.61,.67);
   if(extra>0||split)dot(g,x,cy+gap+size*(.77+.54*extra),span*.805,'#010b21',extra?.679:.477,.281+.048*extra)
 }
 if(who)F.line(g,who,x,y0+size*.3,size*1.067,span*.83,cjk,gold,.112,400,0,true);
 else if(o.logo)brand(g,x,y0,min(cap*.413,.101*w));
 g.save();g.translate(x,cy);g.rotate(hand?-.061:custom?-.033:-.079);
 g.shadowBlur=max(1,size*.47);g.shadowColor='#00082266';g.shadowOffsetY=size*.112;
 if(custom){
    const font=latin?(hand?cursive:n?'Classic,serif':bold):hand?'Letter,LetterAll,"Kaiti SC",KaiTi,serif':'Classic,ClassicAll,"Songti SC",serif';
    const rows=customRows;
    rows.forEach((txt,i)=>{
      const mx=mono?1.23:.829;
      const wide=F.line(g,txt,0,(i-(rows.length-1)*.5)*cap*.972,cap*mx,span*.926,font,i||hand?(hand&&latin?gold:white):tint,latin?0:.066);
      if(!i)F.dots(g,wide*.526+.032*cap,-cap*(mono?.49:.78),cap*.106,gold)
    });
 }else{
    const [top,bottom]=n?['Happy','New Year']:car?['Hello,',model]:rev?['Happy','Birthday']:['Make a','Wish'];
    if(hand){
      const v=g.createLinearGradient(0,-cap*1.06,0,cap*1.05);
      for(const [p,col] of [[0,'#fffbde'],[.32,'#ffda92'],[.57,'#fff9da'],[.88,'#ffd992'],[1,'#fff0c2']])v.addColorStop(p,col);
      const face=car?'Plain,system-ui':cursive;
      F.line(g,top,-.241*cap,-cap*.573,cap*1.091,span*.79,cursive,v,0);
      F.line(g,bottom,.095*cap,cap*.486,cap*(car?.889:1.137),span*.974,face,v,car?.1:0)
    }else{
      const dx=-cap*(car?.241:.281);
      const ww=F.line(g,top,dx,-cap*(car?.502:.486),cap*1.105,span*.723,bold,tint,.008);
      F.line(g,bottom,car?.028*cap:.038*cap,cap*(car?.437:.355),cap*(car?1.092:1.058),span*.924,bold,white,car?.037:.006);
      F.dots(g,dx+ww*.5+.277*cap,-cap*.547,cap*.168,'#fff1a9')
    }
 }
 g.restore();
 const start=cy+gap+size*(hand?1.11:1.025);
 let y=start;
 if(hand)hairline(g,x,start-size*.97,min(span*.315,cap*1.22));
 if(sub){F.line(g,sub,x,y,size*.886,span,cjk,tint,.114,400,0,true);y+=size*1.5}
 alpha(g,p.verseAlpha??1,()=>{
   for(const row of words){F.line(g,row,x,y,size,span,cjk,white,.104,400,0,true);y+=size*1.39}
   if(n&&o.clock&&!c.arrived){
     const rem=(c.parts[0]?c.parts[0]+' 天  ':'')+c.mark;
     F.line(g,rem,x,y+size*.075,size*.887,span,'Plain,'+cjk,gold,.095,400,0,true);y+=size*1.5
   }
   if(sign)F.line(g,sign,x,y+size*.049,size*.802,span*.96,cjk,tint,.117,400,0,true)
 });
 g.restore()
};
})(window.Winter);

