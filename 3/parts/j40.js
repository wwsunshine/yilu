
/* Midnight lettering. The capital cuts are drawn at a 100-unit cap height.
   They stay as paths at every display scale, including a still from the car. */
(function(W){
'use strict';
const {min,max,sin,cos,PI,abs}=Math,A=W.After,F=W.fete,L=W.North;
const {s,mix,line,dot,spark,gleam,alpha,light}=A;
const roman={
 N:'M0 0H23L73 76V12Q73 2 60 2V0H89V2Q76 2 76 12V101H73L15 13V88Q15 98 28 98V100H0V98Q12 98 12 88V10Q9 2 0 2Z',
 E:'M0 0H68L69 24H67C63 4 54 2.4 40 2.4H25V47H33Q49 47 50 30H52V68H50Q49 49.5 33 49.5H25V97.6H40Q66 97.6 70 72H72L70 100H0V98Q11 98 11 93V7Q11 2 0 2Z',
 W:'M-1 0H34V2Q23 2 25 8L49 78L66 30L59 9Q57 2 49 2V0H86V2Q73 2 75 9L98 78L120 12Q123 2 108 2V0H136V2Q127 2 123 12L92 101H89L67.5 34.8L43 101H40L9 9Q7 2 -1 2Z',
 Y:'M-1 0H37V2Q24 2 28 9L51 52L72 13Q78 2 63 2V0H92V2Q82 2 76 12L52 56V92Q52 98 66 98V100H24V98Q38 98 38 92V55L12 10Q8 2 -1 2Z',
 A:'M-2 100V98Q8 98 12 88L48 -2H51L87 91Q90 98 98 98V100H59V98Q74 98 71 91L61 65H24L15 88Q11 98 26 98V100ZM25 62H60L43 17Z',
 R:'M0 0H38C62 0 77 7 77 24C77 38 64 46 49 47C62 48 69 54 74 67C83 90 89 106 109 102C96 111 79 106 71 94C61 78 62 51 43 49H25V92Q25 98 37 98V100H0V98Q11 98 11 92V8Q11 2 0 2ZM25 2.5V46.5H36C54 46.5 61 39 61 24C61 11 56 2.5 37 2.5Z'
};
const paths={};
if(typeof Path2D!=='undefined')for(const k in roman)paths[k]=new Path2D(roman[k]);
const cuts=[['N',0],['E',99],['W',179],['Y',373],['E',473],['A',555],['R',662]],width=758;
const paper='#fff6df',pearl='#fffdf5',metal='#f6ce8e';
const chinese='Verse,Classic,ClassicAll,"Songti SC","Noto Serif CJK SC",serif';
const classic='Classic,ClassicAll,serif';
const happy='Swashes,Quill,cursive';
const original=o=>o.font===2&&(!o.title||/^happy\s*new\s*year[!！]?$/i.test(o.title));
function layout(a,c){
 const {opts:o,f}=a,{W:w,H:h,portrait:m,split}=f;
 const u=m?min(w,.525*h):min(h,.593*w),x=w*(m?.5:.247),y=h*(m?.212:.335);
 const span=m?min(.858*w,.491*h):min(w*(split?.375:.409),h*1.172);
 const lines=W.lines(o.verse,16),tm=o.clock&&!c.arrived;
 const extra=(lines.length>1?1:0)+(tm?1:0)+(o.sign?1:0);
 const d=(m?min(.046*w,h*.024):min(u*.041,span*.061));
 const cap=span*(1-extra*.039),yy=y-d*extra*(m?.48:.365);
 const h0=min(cap*.215,u*(.182-.011*extra)),h1=cap*(100/width);
 const upper=yy-h1*.55-.02*u;
 const lower=yy+u*(.046-.031*s(2.18,3.24,w/h));
 const dy=lower+h1+(.059-.01*s(2.18,3.24,w/h))*u;
 const logo=max(u*.045,upper-h0*.57-u*.051);
 return {x,y,u,w,h,m,d,lines,tm,span,cap,yy,h0,h1,upper,lower,dy,logo}
}
function gold(g,y0,y1,shade){
 const v=g.createLinearGradient(0,y0,0,y1);
 const tones=shade===1?['#ffecd1','#fff8df','#f5bf8c','#ffdeac']:shade===2?['#ffebe0','#fff7ec','#ffbfaa','#fff1d7']:['#ffecbf','#fff5dc','#eec080','#ffe5ae'];
 for(const [i,n] of [0,.235,.82,1].entries())v.addColorStop(n,tones[i]);
 return v
}
function star(g,x,y,r,c){
 g.save();g.translate(x,y);g.scale(r,r);
 g.beginPath();g.moveTo(0,-1);
 for(let i=0;i<4;i++){g.quadraticCurveTo(.093,-.096,1,0);g.rotate(PI*.5)}
 g.fillStyle=c;g.fill();g.restore()
}
function capitals(g,widthPx,x,y,tone){
 g.save();g.translate(x-widthPx*.502,y);const k=widthPx/width;
 g.scale(k,k);
 if(paths.N){
   g.fillStyle=tone;
   for(const [id,off] of cuts){g.save();g.translate(off,0);g.fill(paths[id],'evenodd');g.restore()}
 }else F.line(g,'NEW YEAR',width/2,50,138,width,classic,tone,.08);
 g.restore()
}
function divider(g,x,y,half,u){
 const col=g.createLinearGradient(x-half,0,x+half,0);
 for(const [t,s] of [[0,'00'],[.405,'b8'],[.46,'52'],[.54,'52'],[.595,'b8'],[1,'00']])col.addColorStop(t,'#f6d8a4'+s);
 for(const i of [-1,1]){
   line(g,[[x+i*u*.023,y],[x+i*half,y]],max(.6,u*.00108),col);
   spark(g,x+i*u*.026,y,.00224*u,metal,1)
 }
 star(g,x,y,u*.0134,metal)
}
function lettering(g,a,c,p){
 const {opts:o}=a;
 const {x,y,u,w,h,m,d,lines,tm,span,cap,yy,h0,h1,upper,lower,dy,logo}=layout(a,c);
 if(!L.on(a.f,x,span*.62))return;
 const pop=p.active?s(1.44,2.83,p.at):1;
 g.save();
 if(!m){
   dot(g,x,yy+u*.043,span*.765,'#020c26',.48,.58);
   dot(g,x,dy+u*.062,span*.666,'#03122b',.48,.214)
 }
 if(o.logo)L.brand(g,x,logo,.069*u);
 g.save();g.translate(x-.04*cap,upper+(1-pop)*.03*u);g.rotate(-.057);
 g.shadowColor='#0b1229b0';g.shadowBlur=d*.32;g.shadowOffsetY=d*.075;
 const measured=F.line(g,'Happy',0,0,h0*.976,cap*.555,happy,gold(g,-h0*.53,h0*.58,o.color===2?2:0));
 star(g,-measured*.5-.036*u,.046*h0,.0135*u,metal);
 star(g,-measured*.5-.059*u,-.036*u,.0055*u,paper);
 g.restore();
 const cold=o.color===1,rose=o.color===2;
 const grad=g.createLinearGradient(0,0,0,100);
 grad.addColorStop(0,pearl);grad.addColorStop(.42,'#fff9ea');grad.addColorStop(1,cold?'#caebff':rose?'#ffd6cb':'#f7d79e');
 g.save();g.shadowColor='#040920cc';g.shadowOffsetY=d*.109;g.shadowBlur=d*.32;
 capitals(g,cap,x,lower+(1-pop)*.048*u,grad);
 g.restore();
 divider(g,x,dy,min(cap*.295,u*.26),u);
 alpha(g,p.verseAlpha??1,()=>{
   let y=dy+.067*u;
   for(const row of lines){F.line(g,row,x,y,d,span*.995,chinese,paper,.137,400,0,true);y+=d*1.43}
   if(tm){
     F.line(g,(c.parts[0]?c.parts[0]+' 天  ':'')+c.mark,x,y+d*.12,d*.923,span,'Classic,'+chinese,'#ffda9b',.12,400,0,true);y+=d*1.5
   }
   if(o.sign)F.line(g,o.sign,x,y+d*.12,d*.845,.96*span,chinese,'#ffdbab',.132,400,0,true)
 });
 g.restore()
}
function count(a,g,c){
 const {x,y,u,m,w}=layout(a,c);
 const phase=1-(c.seconds-c.delta),th=2*PI*(1-phase)-PI*.5;
 const pulse=(1-s(0,.349,1-phase)),r=u*.198;
 if(!L.on(a.f,x,r*1.7))return;
 g.save();g.translate(x,y);
 dot(g,0,0,r*2.25,'#05132b',.76);
 if(a.opts.logo)L.brand(g,0,-u*.269,.072*u);
 g.lineCap='round';g.lineWidth=max(.65,.0013*u);
 for(const [rr,from,to,tone] of [[r,0,2*PI,'#ecc9896e'],[r*.909,0,2*PI,'#fbe7c532'],[r,-PI*.5,th,'#ffe8b5']]){
   g.beginPath();g.arc(0,0,rr,from,to);g.strokeStyle=tone;g.stroke()
 }
 for(let i=0;i<60;i++){
   const angle=PI*i/30-PI/2,sinA=sin(angle),cosA=cos(angle);
   const len=i%5?.027:.065,sz=i%5?.0046:.0072;
   line(g,[[cosA*r*.957,sinA*r*.957],[cosA*r*(.957-len),sinA*r*(.957-len)]],max(.59,r*sz),i%5?'#fada9479':'#fff1c5')
 }
 for(let i=0;i<4;i++)star(g,cos(i*PI*.5)*r,sin(i*PI*.5)*r,.048*r,metal);
 const xx=r*cos(th),zz=r*sin(th);
 light(g,()=>{dot(g,xx,zz,r*.26,metal,.81);gleam(g,xx,zz,.093*r,pearl,.99)});
 F.line(g,String(c.seconds),0,-.006*u,u*(c.seconds===10?.262:.313)*(1+.043*pulse),r*1.442,'Quill,Classic,serif',gold(g,-u*.124,u*.122,a.opts.color===2?2:0),-.025,400,0,true);
 F.line(g,'和你一起倒数',0,.267*u,.042*u,min(w*.71,u*.66),chinese,paper,.185,400,0,true);
 g.restore()
}
// These marks also position the performer in a viewport where no text was
// drawn. Both windows can reconstruct the same blocking without sharing names.
function marks(a,c){
 const {x,y,w,h,m,u,cap,h0,upper,span,yy}=layout(a,c);
 const vr=m?.15:.176,sz=vr*u,count=[x+.314*u,y+.076*u,sz];
 let home=[x+cap*.379,upper-.003*u,min(sz,cap*.229)];
 if(!original(a.opts)){
    const opt=a.opts;
    const size=min((m?.123:.144)*u,span*.184);
    const top=m?max(.077*h,.101*u):h*(opt.title&&opt.font>=2?.105:.131);
    home=[x+min(.443*span,.482*u),top,size]
 }
 if(a.look!==0)home=[x+.154*u,y-.125*u,.18*u];
 if(a.look===2)home=[x+.042*u,h*(m?.24:.32),.193*u];
 return {home,count,u}
}
// A single glint follows the engraved letter edges after the performer
// returns, with several seconds of quiet between sweeps. No texture redraw.
function glints(a,g,t,c){
 const p=a.phase,o=a.opts;
 if(a.look!==0||!o.lights||c.last||!original(o)||p.title<.98||!paths.N)return;
 const elapsed=p.active?p.at-3.23:t+4.65;
 if(p.active&&elapsed<0)return;
 const u=A.cycle(elapsed,14.63)/2.91;
 if(u>1)return;
 const {x,cap,lower,h1}=layout(a,c);
 if(!L.on(a.f,x,cap*.612))return;
 const pick=s(0,1,u),lit=s(0,.102,u)*s(1,.825,u);
 g.save();
 g.translate(x-cap*.502,lower);
 g.scale(cap/width,cap/width);
 const px=mix(754,-66,pick);
 light(g,()=>{
   const v=g.createLinearGradient(px-47,93,px+47,68);
   for(const [q,shade] of [[0,'00'],[.32,'11'],[.56,'63'],[.71,'1c'],[1,'00']])v.addColorStop(q,'#fff1cf'+shade);
   g.fillStyle=v;g.globalAlpha*=lit;
   for(const [id,k] of cuts){
     if(px<k-79||px>k+212)continue;
     g.save();g.translate(k,0);g.fill(paths[id],'evenodd');g.restore()
   }
   for(const [xx,yy] of [[692,46],[480,4],[384,2],[274,94],[166,75],[15,95]]){
      const q=(px-xx)/25,amp=Math.exp(-q*q);
      if(amp<.011)continue;
      dot(g,xx,yy,41,metal,.75*amp);
      gleam(g,xx,yy,10+7*amp,pearl,.97*amp,.057)
   }
 });
 g.restore()
}
W.Eve={original,marks,layout,count,lettering,star,glints};
})(window.Winter);

