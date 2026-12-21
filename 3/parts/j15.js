
(function(W){
 'use strict';
 const {sin,cos,min,max,abs,pow,exp}=Math,{random,halo,light,dot,faded,clamp}=W;
 const tau=Math.PI*2;
 const hues=[{pale:'#fff2ce',gold:'#ffc774',cool:'#4de0af',night:'#031b26',warm:'#ffe2af'},
             {pale:'#e4f9ff',gold:'#9fceff',cool:'#34aafa',night:'#07172d',warm:'#c5efff'},
             {pale:'#fff2df',gold:'#ffa787',cool:'#f04379',night:'#210b22',warm:'#ffcebe'}];
 const mark='M48 19.5234H33.2686L28.4932 10.6875H43.2021L48 19.5234ZM13.6729 0.546875C13.8532 0.867454 17.0737 6.84186 17.2539 7.13965C17.7719 8.07793 18.2678 8.90182 19.1689 9.61133C20.2501 10.5496 22.007 10.7099 23.6963 10.71H26.6475L31.4229 19.5225H19.2588C17.7047 19.5225 16.1732 19.4766 14.6641 19.1104C13.1322 18.7212 11.8261 18.1031 10.5869 17.165C7.99658 15.2882 6.57738 12.7243 5.09082 9.97754C3.3789 6.86451 1.68935 3.68302 0 0.546875H13.6729ZM37.6846 0.476562L42.46 9.2666H27.7061L22.9531 0.476562H37.6846Z';
 const china='Verse,Classic,ClassicAll,"Songti SC","Noto Serif CJK SC","STSong","PingFang SC",serif';
 let li=null;try{li=new Path2D(mark)}catch(e){}
 function star(g,x,y,d,col,a){
   g.save();g.translate(x,y);g.globalAlpha=clamp(a,0,1);g.fillStyle=col;g.beginPath();g.moveTo(0,-d);
   g.quadraticCurveTo(.048*d,-.08*d,.76*d,0);g.quadraticCurveTo(.048*d,.08*d,0,d);
   g.quadraticCurveTo(-.048*d,.08*d,-.76*d,0);g.quadraticCurveTo(-.048*d,-.08*d,0,-d);
   g.fill();g.restore();
 }
 const CDN='';const P='3/';function cdnUrl(u){if(!u||/^(https?:|data:|blob:)/i.test(u))return u;let p=u.replace(/^\.\//,'');if(p.startsWith('../'))p=p.slice(3);else if(P)p=P+p;return CDN+p;}
function asset(url){
   return new Promise((resolve)=>{
     if(!url){resolve(null);return}
     const rel=url,cdn=cdnUrl(url);
     const request=attempt=>{
       const img=new Image();
       const target=attempt===0?cdn:rel;
       img.onload=()=>resolve(img);
       img.onerror=()=>{if(attempt<2)setTimeout(()=>request(attempt+1),attempt?1070:350);else resolve(null)};
       img.src=target
     };
     request(0);
   });
 }
 function backdrop(g,f,picture,opts,p){
   const {W:width,H:h,portrait,D,treeX:x,treeY:y,treeH:s}=f;
   const xmas=opts.scene==='x', panorama=xmas&&f.split;
   g.save();g.translate(-D,0);
   const grd=g.createLinearGradient(0,0,0,h);
   grd.addColorStop(0,xmas?'#021824':'#09092a');grd.addColorStop(.78,xmas?'#06344a':'#512e49');grd.addColorStop(.81,'#0c2239');grd.addColorStop(1,'#03101b');
   g.fillStyle=grd;g.fillRect(0,0,width,h);
   if(picture){
     const aspect=picture.width/picture.height;
     let ih=portrait?h*.73:max(panorama?1.26*h:h,width/aspect),iw=ih*aspect;
     const ix=portrait?(xmas?.10*width-.235*iw:.80*width-.84*iw):min(0,(width-iw)*(panorama?.135:xmas?.42:.56));
     const iy=portrait?h-ih:panorama?max(h-ih,h*.831-ih*.86):(h-ih)*.797;
     g.drawImage(picture,ix,iy,iw,ih);
     f.village={x:ix,y:iy,k:iw/picture.width,panorama};
     if(portrait){
       const top=g.createLinearGradient(0,iy,0,iy+h*.21);
       const night=xmas?'#021824':'#09092a';top.addColorStop(0,night);top.addColorStop(1,faded(night,0));
       g.fillStyle=night;g.fillRect(0,0,width,iy+.2);g.fillStyle=top;g.fillRect(0,iy-.2,width,h*.21+1);
     }
   }
   if(opts.color){
     g.fillStyle=opts.color===1?'rgba(37,68,176,.105)':'rgba(62,9,45,.26)';g.fillRect(0,0,width,h);
     g.globalCompositeOperation='screen';
     halo(g,x,y+.44*s,s*1.23,.93,p.cool,.132);halo(g,width*.18,h*.49,h*.84,.72,p.cool,.092);
     g.globalCompositeOperation='source-over';
   }
   const edge=g.createLinearGradient(0,0,0,h);edge.addColorStop(0,'#01041566');edge.addColorStop(.35,'#040a0e08');edge.addColorStop(.78,'#03031a08');edge.addColorStop(1,'#01051983');
   g.fillStyle=edge;g.fillRect(0,0,width,h);
   if(xmas&&!portrait) {
     halo(g,f.headingX,h*(f.wide?.33:.42),f.headingW*.87,.84,'#021420',f.wide?.63:.65);
     if(f.wide) {let dark=g.createLinearGradient(0,0,0,h*.68);dark.addColorStop(0,'#000d1caa');dark.addColorStop(1,'#000a1400');g.fillStyle=dark;g.fillRect(0,0,width,h*.7)}
   }
   if(opts.dream)W.galaxy(g,f,opts,p);
   const rnd=random(851705);
   g.globalCompositeOperation='lighter';
   for(let i=0;i<min(4300,Math.floor(1040*width/h));i++){
     let tx=rnd()*width,ty=rnd()*h*.72,q=.45+pow(rnd(),4)*1.12,a=rnd()*.5;
     if(tx<D||tx>D+f.w)continue;
     if(ty>h*.49)a*=clamp((.62-ty/h)*7,0,1);
     g.fillStyle=faded(i%3?p.warm:'#d2e8ff',a);
     g.fillRect(tx,ty,q*f.unit,q*f.unit);
   }
   // A few miniature pinprick stars carry the same twinkle across a pair of windows.
   if(xmas){
     g.globalCompositeOperation='source-over';
     halo(g,x,y+s*.74,s*.40,.86,'#04101a',.84);
     for(let i=0;i<12;i++){
       const t=.10+i*.077;
       halo(g,x,y+s*t,s*(.03+.353*t),.66,'#04101b',.96);
     }
     g.globalCompositeOperation='lighter';
     halo(g,x,y+s*.56,s*.62,1.18,p.cool,.123);
     halo(g,x,y+s,s*.68,.168,p.gold,.18);
     halo(g,x,y+s*1.016,s*.46,.072,p.warm,.39);
     halo(g,x,y-.014*s,s*.22,1,p.gold,.21);
     for(let i=0;i<3780;i++){
       const q=rnd(),a=tau*rnd(),r=s*(.13+.6*q),xx=x+cos(a)*r,yy=y+s*1.014+sin(a)*r*.142;
       g.fillStyle=faded(i%3?p.gold:p.pale,rnd()*(1-q*.76)*.77);
       g.fillRect(xx,yy,f.unit*(.8+rnd()*2.26),f.unit*(.62+rnd()*1.56));
     }
     for(let i=0;i<840;i++){
       const depth=rnd(),xx=x+(rnd()-.5)*s*rnd()*(.9-depth*.61);
       g.fillStyle=faded(i%4?p.gold:p.cool,.29*rnd()*(1-depth));
       g.fillRect(xx,y+s*(1.025+.24*depth),f.unit*(1+rnd()*10),f.unit*.95);
     }
   } else {
     halo(g,width*.5,h*.378,h*.69,.84,p.warm,.066);
   }
   g.restore();
 }
 function brand(g,cx,cy,d,p){
   if(!li)return;
   g.save();g.translate(cx,cy);
   for(let k of [-1,1]){
     let grd=g.createLinearGradient(k*d*.94,0,k*d*2,0);grd.addColorStop(0,faded(p.gold,.77));grd.addColorStop(1,faded(p.gold,0));
     g.fillStyle=grd;g.fillRect(k*d*.95,0,k*d*1.08,max(d*.011,.54));
     star(g,k*d*.811,0,d*.072,p.gold,.91);
   }
   g.scale(d/48,d/48);g.translate(-24,-10);g.fillStyle=p.pale;g.shadowBlur=d*.21;g.shadowColor=faded(p.gold,.4);g.fill(li);g.restore();
 }
 function swash(g,cx,cy,rad,p){
   g.save();g.translate(cx,cy);
   for(const i of [-1,1]){
     const f=g.createLinearGradient(i*rad*.11,0,i*rad,0);
     f.addColorStop(0,faded(p.gold,.81));f.addColorStop(1,faded(p.gold,0));g.fillStyle=f;
     g.fillRect(i*rad*.119,0,i*rad*.87,max(.75,rad*.006));star(g,i*rad*.124,0,rad*.022,p.gold,.81);
   }
   star(g,0,0,rad*.055,p.pale,.96);g.restore();
 }
 function lettering(g,txt,cx,baseline,px,span,p,tilt,thin){
   g.save();g.translate(cx,baseline);g.rotate(tilt);
   g.textBaseline='alphabetic';g.textAlign='center';
   g.font=px+'px Quill, "Snell Roundhand", "Times New Roman", serif';
   g.shadowBlur=min(24,px*.2);g.shadowColor=faded(p.gold,thin?.30:.48);
   const f=g.createLinearGradient(0,-px,0,px*.28);
   f.addColorStop(0,p.warm);f.addColorStop(.26,'#fffbee');f.addColorStop(.55,p.gold);f.addColorStop(.85,p.pale);f.addColorStop(1,p.gold);
   g.fillStyle=f;g.fillText(txt,0,0,span);
   g.restore();
 }
 function typeset(g,txt,x,cy,size,limit,tracking,color,font){
   const a=Array.from(txt);
   if(!a.length)return;
   g.save();g.translate(x,cy);g.fillStyle=color;g.font=size+'px '+font;
   g.textAlign='left';g.textBaseline='middle';
   const widths=a.map(t=>g.measureText(t).width);
   const sum=widths.reduce((s,n)=>s+n,0)+tracking*(a.length-1);
   const scale=min(1,limit/max(sum,1));
   g.scale(scale,scale<.82?.91:1);
   let pos=-sum*.5;
   for(let j=0;j<a.length;j++){g.fillText(a[j],pos,0);pos+=widths[j]+tracking}
   g.restore();
 }
 function verse(g,o,p,cx,cy,size,span){
   const a=W.lines(o.verse,16);
   g.save();g.shadowColor='#010514';g.shadowBlur=6;
   const lineHeight=size*1.42;
   a.forEach((txt,i)=>typeset(g,txt,cx,cy+i*lineHeight,size,span,size*.086,p.pale,china));
   if(o.sign)typeset(g,'—  '+o.sign,cx,cy+lineHeight*(a.length+.19),size*.81,span,size*.066,p.warm,china);
   g.restore();
 }
 function gild(g,txt,x,y,px,limit,p,seed){
   g.save();g.textAlign='center';g.textBaseline='alphabetic';
   g.font=px+'px Noel,"Times New Roman",serif';
   const m=g.measureText(txt),ascent=m.actualBoundingBoxAscent||px*.73,desc=m.actualBoundingBoxDescent||px*.015;
   const h=ascent+desc,w=min(m.width,limit),base=y+(ascent-desc)*.5;
   const grad=g.createLinearGradient(0,y-h*.53,0,y+h*.53);
   grad.addColorStop(0,p.gold);grad.addColorStop(.12,p.pale);grad.addColorStop(.39,'#fff4d5');grad.addColorStop(.55,p.gold);grad.addColorStop(.82,p.warm);grad.addColorStop(1,p.gold);
   g.fillStyle=grad;g.lineWidth=max(.56,h*.003);g.strokeStyle=faded(p.pale,.97);
   g.shadowColor=faded(p.gold,.66);g.shadowBlur=px*.138;g.fillText(txt,x,base,limit);
   g.shadowBlur=0;g.strokeText(txt,x,base,limit);
   const rnd=random(seed);
   for(let i=0;i<460;i++){
      const q=rnd(),xx=x+w*(rnd()-.5)*1.12,yy=y+h*(rnd()-.5)*1.43;
      if(q<.06)star(g,xx,yy,h*(.005+rnd()*.015),p.gold,.82*rnd());
      else {g.fillStyle=faded(p.pale,.75*rnd());g.fillRect(xx,yy,h*.005*q,h*.005*q)}
   }
   g.restore();
 }
 function drawChristmas(g,f,o,p){
   const {headingX:cx,headingW:span,W:w,H:h,portrait}=f;
   if(!f.lead)return;
   const chained=f.split;
   const len=Array.from(o.verse).length;
   const extra=(len>16?1:0)+(o.sign?1:0);
   // Keep the two original lines together on the centre display, including 32:9.
   const unit=portrait?min(w*.17,h*.067):min(h*(chained?.184:.132),span*.238);
   const size=portrait?max(13,min(.042*w,.021*h)):max(15,min(h*(chained?.041:.034),span*.067));
   const offset=portrait?-(extra>1?.013*h:0):-(chained?.013:.021)*h*extra;
   const markSize=portrait?min(w*.112,h*.06):min(.079*h,span*.125);
   const cy=portrait?h*.238+offset:h*(chained?.327:.313)+offset;
   const markY=portrait?h*.112+offset*.25:(chained?.112:.098)*h+offset*.33;
   lettering(g,'Merry',cx-unit*.22,cy-unit*.187,unit*.971,span*.85,p,-.074,false);
   lettering(g,'Christmas',cx+unit*.08,cy+unit*.853,unit*1.113,span*.966,p,-.074,false);
   star(g,cx+unit*1.20,cy-unit*.64,unit*.092,p.pale,.98);
   star(g,cx+unit*1.39,cy-unit*.852,unit*.036,p.gold,1);
   star(g,cx-unit*1.68,cy-unit*.28,unit*.059,p.gold,.94);
   const textY=portrait?cy+unit*1.65:chained?cy+unit*1.63:h*.564+offset*1.37;
   if(o.logo)brand(g,cx,markY,markSize,p);
   if(!portrait&&(o.verse||o.sign))halo(g,cx,textY+extra*.62*size,span*.66,(extra+2)*size/span*1.37,'#00111c',chained?.36:.55);
   if(o.verse||o.sign){
     if(!portrait||!extra)swash(g,cx,textY-size*1.54,unit*1.19,p);
     const first=portrait&&extra ? Math.max(textY-h*.011,cy+unit*1.08+size*1.08) : textY;
     verse(g,o,p,cx,first,size,span*1.09);
   }
 }
 function timer(g,clock,x,y,px,span,p){
    const row=(clock.parts[0]>0?clock.parts[0]+' 天   ':'')+clock.mark;
    g.save();g.shadowColor='#06050c';g.shadowBlur=6;
    const font='system-ui,-apple-system,"PingFang SC",sans-serif';
    typeset(g,row,x,y,px,span,px*.09,p.pale,font);
    const r=min(span*.5,px*6.86);
    star(g,x-r,y,px*.22,p.gold,.95);star(g,x+r,y,px*.22,p.gold,.95);
    g.restore();
 }
 function drawYear(g,f,o,p,clock){
    const {W:w,H:h,portrait,split}=f;
    const main=split?.25*w:.5*w,extra=split?.709*w:.5*w;
    const span=split?.392*w:portrait?.88*w:min(w*.51,h*1.04);
    const numeral=ClockText(clock);
    const height=portrait?min(h*.196,w*.359):min(h*(split?.385:.32),span*.436);
    const size=portrait?max(14,min(.043*w,.023*h)):max(14,min(h*.035,span*.066));
    const extraLines=max(0,W.lines(o.verse,16).length-1)+(o.sign?1:0);
    const baseline=(portrait?.336:.317)*h-size*max(0,extraLines)*.334;
    const visibleTime=o.clock&&!clock.arrived;
    const titleSize=portrait?min(w*.148,h*.083):min(h*(split?.181:.106),span*.178);
    const markSize=portrait?min(w*.108,h*.062):min(h*.078,span*.129);
    if(clock.last){
      const centers=split?[main,.75*w]:[main];
      centers.forEach((x)=>{
        if(o.logo)brand(g,x,h*.117,markSize,p);
        gild(g,numeral,x,h*.434,min(h*.222,w*.316)*(clock.seconds===10?1.19:1.76),span*.89,p,7042+clock.seconds);
        typeset(g,'一起跨年',x,h*.703,size,span,.27*size,p.pale,china);
      });return;
    }
    if(o.logo)brand(g,main,split?h*.114:portrait?h*.143:h*.092,markSize,p);
    if(split){
       lettering(g,'Happy New Year',main,h*.363,titleSize,span,p,-.054,false);
       swash(g,main,.47*h,.185*h,p);
       verse(g,o,p,main,.528*h,size,span);
       gild(g,numeral,extra,.382*h,height,min(span*.744,h*.86),p,7301);
       if(visibleTime)timer(g,clock,extra,.637*h,size*1.14,span,p);
       else typeset(g,'新年快乐',extra,.638*h,size*1.22,span,.42*size,p.pale,china);
    } else {
       gild(g,numeral,main,baseline,height,span*.895,p,7301);
       const lineY=baseline+.397*height+titleSize*1.25+(portrait?.028:.011)*h;
       lettering(g,'Happy New Year',main,lineY,titleSize,span*.91,p,-.029,true);
       const vY=lineY+size*(portrait?3.2:2.48);
       verse(g,o,p,main,vY,size,span*1.105);
       if(visibleTime)timer(g,clock,main,portrait?h*.846:h*.876,size*1.068,span,p);
    }
 }
 function ClockText(clock){return clock.last?String(clock.seconds):String(clock.year)}
 function treetop(g,f,p,t,wave){
    const {treeX:x,treeY:y,treeH:s}=f;
    const r=s*.0565,cy=y-.019*s,pulse=.925+.07*sin(1.92*t)+.44*exp(-pow(wave*7,2));
    g.save();g.translate(x,cy);
    g.globalCompositeOperation='lighter';
    halo(g,0,0,r*3.18,1,p.gold,.55*pulse);
    halo(g,0,0,r*3.44,.049,p.warm,.68*pulse);
    halo(g,0,0,r*.12,13,p.pale,.44*pulse);
    halo(g,0,0,r*.97,1,p.warm,.61*pulse);
    g.globalCompositeOperation='source-over';g.shadowColor=p.gold;g.shadowBlur=r*.1;
    for(let i=0;i<10;i++){
      const a=i*tau/10,b=(i+1)*tau/10;
      const d=(i%2?.45:1)*r,e=(i%2?1:.45)*r;
      g.fillStyle=i%2?'#fffce7':p.gold;g.beginPath();g.moveTo(0,0);
      g.lineTo(sin(a)*d,-cos(a)*d);g.lineTo(sin(b)*e,-cos(b)*e);g.closePath();g.fill();
    }
    g.globalCompositeOperation='lighter';
    halo(g,0,0,r*.804,1,p.warm,.84*pulse);g.restore();
 }
 function sprinkle(g,f,o,t,dust,sprites,lite){
    const {W:w,H:h,D,unit:u,treeX:x,treeY:y,treeH:s}=f;
    const n=lite?92:clamp(Math.round(158*f.aspect),125,540);
    g.globalCompositeOperation='lighter';
    for(let i=0;i<148;i++){
      const d=dust[i],xx=d[0]*w,yy=d[1]*h*.664;
      if(xx<D-20||xx>D+f.w+20)continue;
      dot(g,sprites[i%4?1:2],xx,yy,(4+pow(d[3],2)*21)*u,.32+.32*sin(d[4]*6+t*(.44+d[3])));
    }
    if(o.scene==='x'&&o.lights){
      for(let i=0;i<n;i++){
        let a=dust[i+200],z=pow(a[2],2.43);
        const velocity=.016+.02*a[4]+z*.064;
        let q=(a[1]+t*velocity)%1;
        let xx=((1+a[0]+q*.057+.015*sin(a[3]*9+t*(.3+.4*a[2]))+.012*cos(q*3))%1)*w;
        if(xx<D-40||xx>D+f.w+40)continue;
        let yy=q*(h+45)-22,sz=(1.34+z*6.47)*u;
        if(i%18===0)sz*=2.98;
        dot(g,sprites[0],xx,yy,sz,min(1,q*6,(1-q)*9)*(i%18?.29+a[3]*.5:.172));
      }
    }
    if(o.scene==='n'&&o.lights){
      // One soft meteor glides into the bay at long intervals.
      for(let j=0;j<2;j++){
        const a=(t+9.527*j)%23;
        if(a>1.54)continue;
        const xx=w*(.32+j*.58)-a*h*.371,yy=h*(.05+a*.163);
        const f1=g.createLinearGradient(xx,yy,xx+.174*h,yy-.074*h);
        f1.addColorStop(0,'#fff5cf');f1.addColorStop(1,'#feffff00');g.strokeStyle=f1;g.lineWidth=u*1.15;
        g.globalAlpha=sin(a/1.54*Math.PI)*.7;g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+.174*h,yy-.074*h);g.stroke();
        dot(g,sprites[2],xx,yy,27*u,.92*g.globalAlpha);
      }
    }
    g.globalAlpha=1;
    if(o.scene!=='x'||!f.drawTree)return;
    for(let i=0;i<(lite?98:258);i++){
      const a=dust[i],r=s*(.088+.582*a[2]),az=a[0]*tau+.046*t;
      const xx=x+r*cos(az),yy=y+1.012*s+r*.142*sin(az);
      dot(g,sprites[i%8?3:4],xx,yy,(4+14*a[4])*s/550,(.52+.44*sin(t*1.53+a[1]*18))*(1-a[2]*.68));
    }
    for(let i=0;i<(lite?70:262);i++){
      const a=dust[i+329],q=(a[1]+t*(.016+a[4]*.022))%1;
      const xx=x+s*(a[0]-.5)*(1.49-.71*q)+.019*s*sin(q*8+i),yy=y+s*(1.01-.92*q);
      dot(g,sprites[i%12?5:4],xx,yy,s/551*(i%12?1.38+a[2]*2.91:7+a[2]*18),sin(q*Math.PI)*(.39+.32*sin(a[3]*6+t*1.34)));
    }
    g.globalAlpha=1;
 }
 function countdownDial(g,f,p,t,clock,sprites){
    const radius=min(f.H*.222,f.W*.316);
    for(const xx of f.split?[.25*f.W,.75*f.W]:[.5*f.W]){
      const yy=.434*f.H;
      g.save();g.translate(xx,yy);
      g.globalCompositeOperation='lighter';
      const pct=1-clock.delta/10;
      g.lineWidth=max(1,f.unit);g.strokeStyle=faded(p.gold,.28);
      g.beginPath();g.arc(0,0,radius,0,tau);g.stroke();
      g.strokeStyle=p.pale;g.beginPath();g.arc(0,0,radius,-tau*.25,tau*(pct-.25));g.stroke();
      for(let i=0;i<100;i++){
        let a=i*tau/100;
        dot(g,sprites[3],sin(a)*radius,-cos(a)*radius,f.unit*(i%10?6:14),i<=pct*100?.92:.41);
      }
      dot(g,sprites[4],sin(pct*tau)*radius,-cos(pct*tau)*radius,f.unit*40,1);
      g.restore();
    }
 }
 class Art{
   constructor(onChange){
     this.onChange=onChange;this.car=new W.Orbit();
     this.loading={};this.images={};this.layers={};
     ['vista','sky','ink','glint'].forEach(name=>{
       const el=document.getElementById(name);this.layers[name]=el;
       this[name]=el.getContext('2d',{alpha:name!=='vista'});
     });
     const R=random(47291);this.dust=Array.from({length:780},()=>[R(),R(),R(),R(),R()]);
     this.sprites=hues.map(p=>[light('#e2f5ff',0),light(p.pale,1),light(p.pale,2),light(p.gold,1),light(p.gold,2),light(p.gold,0)]);
     this.wish=new W.Wish.Clock();this.ornaments=new W.Wish.Gifts();this.dream=new W.Dream();this.aurora=new W.Aurora();this.fire=new W.Fireworks();this.fir=null;this.shift=.01;this.flashAt=-100;this.freezeAngle=null;this.spin=new W.TreeSpin();this.dragging=false;this.stardust=null;
   }
   fetch(name){
     if(this.loading[name])return;
     this.loading[name]=true;
     asset(name==='x'?'../assets/mountain.webp':name==='panorama'?'../assets/ridge.webp':W.fete.url(name)).then(img=>{
       this.images[name]=img;
       if(this.opts.scene!=='x'&&W.After&&img&&W.After.arrived(this,name)){this.lastInk='';if(this.ready)this.ready();return}
       if(this.assetKey===name||(this.opts.scene==='c'&&(name==='bow'||name==='car'+this.opts.model)||this.opts.scene==='b'&&name==='cake')){this.still();if(this.ready)this.ready()}
       if(img&&this.assetKey!==name&&name.startsWith('car')&&this.ready)this.ready();
       if(!img){delete this.loading[name];this.onChange(name)}
     });
   }
   fit(o,weight){
      this.opts=o;this.lite=weight;
      
      const el=document.getElementById('world');
      el.classList.toggle('sample',o.view==='p');document.getElementById('seam').hidden=o.view!=='p';
      const w=el.clientWidth,h=el.clientHeight;
      if(!w||!h)return;
      const f=this.f=W.frame(w,h,o.view);
      this.assetKey=o.scene==='x'?(f.split?'panorama':'x'):W.After.key(o);
      if(o.scene!=='x')W.After.prepare(this);
      if(o.scene==='c'&&f.D+f.w>f.W*.5){this.car.select(o.model);this.car.prep(o.angle);this.fetch('car'+o.model)}
      if(o.scene==='c'&&o.ribbon)this.fetch('bow');
      this.fetch(this.assetKey);
      this.fire.clear();this.dream.marks=[];this.lastInk='';
      const dpr=min(devicePixelRatio||1,2.5),area=w*h;
      const ratio=(cap)=>min(dpr,sqrtCap(cap,area),7000/w,4032/h);
      const film=ratio(weight?1120000:2780000);
      for(let name of Object.keys(this.layers)){
        const r=name==='ink'?ratio(weight?2200000:6480000):name==='vista'?ratio(weight?1740000:4410000):film;
        const el=this.layers[name];el.width=Math.round(w*r);el.height=Math.round(h*r);
        this[name].setTransform(el.width/w,0,0,el.height/h,0,0);
      }
      const magic=o.scene==='x'&&o.particles===3;
      if(o.scene==='x'&&(f.drawTree||magic)){
        if(!this.fir)this.fir=new W.Fir(document.getElementById('fir'));
        this.fir.fit(f,ratio(weight?1440000:4400000),weight,magic);
      }
      document.getElementById('fir').hidden=o.scene!=='x'||(!f.drawTree&&!magic);
      this.still();
   }
   still(){
      if(!this.f)return;
      const o=this.opts;
      if(o.scene==='x')backdrop(this.vista,this.f,this.images[this.assetKey],o,hues[o.color]);
      else W.After.back(this);
      this.lastInk='';
   }
   label(clock){
      const o=this.opts,f=this.f;
      const key=[this.look,o.scene,o.starry,o.logo,o.verse,o.sign,o.clock,o.color,o.title,o.sub,o.date,o.font,o.numeral,o.who,o.plate,o.model,clock.year,
        o.scene==='n'&&(o.clock||clock.last)?clock.seconds:-1,clock.last].join('|');
      if(this.lastInk===key)return;
      this.lastInk=key;
      const g=this.ink;g.save();g.clearRect(0,0,f.w,f.h);g.translate(-f.D,0);
      if(this.look===1)W.After.oneLine(g,f,o,o.verse||'一路有你，平安又欢喜。');
      else if(this.look!==2)W.fete.title(g,f,o,clock);
      g.restore();
   }
   hitTree(x,y){
      const f=this.f,k=(y-f.treeY)/f.treeH;
      if(this.opts.particles===3&&this.pose&&this.pose.open>.15)return f.drawTree&&Math.hypot((x+f.D-f.treeX)/f.treeH,k-.49)<.5;
      return f.drawTree&&k>-.119&&k<1.105&&Math.abs(x+f.D-f.treeX)<Math.max(34,f.treeH*(.106+.354*clamp(k,0,1)));
   }
   action(x,y,time){
      const f=this.f;
      if(this.opts.scene==='x'&&this.hitTree(x,y)){
        this.flashAt=time;if(this.opts.dream&&!f.dual)this.dream.cue(time);return 'tree';
      }
      this.fire.touch(x,y,time,f);return 'sky';
   }
   render(t,real,clock,paused){
      clock=W.Duet.forArt(clock);
      const f=this.f;if(!f)return;
      const o=this.opts,p=hues[o.color],g=this.sky,front=this.glint;
      const choice=o.color,lite=this.lite,sprites=this.sprites[choice];
      g.clearRect(0,0,f.w,f.h);front.clearRect(0,0,f.w,f.h);
      if(o.scene!=='x'){this.layers.ink.style.opacity=clock.take?.pre?'0':'';W.After.draw(this,t,clock,paused);return}
      const k=t%3200;
      const magic=o.particles===3;
      const dAge=clock.take?clock.take.deer:magic||o.dream?this.dream.time(f,t,paused):40;
      const a=magic?(clock.take?clock.take.star:this.wish.time(f,t,dAge,o,paused)):-4;
      const pose=this.pose=magic?W.Wish.state(a,t,o):null;
      this.wish.prev=a;
      const show=o.dream&&(!!clock.take||!magic||!pose.active||(!this.wish.own&&o.shape===0));
      const age=this.age=show?dAge:40;
      const power=show?exp(-pow((age-8.63)/1.12,2)):0;
      if(o.dream){g.save();g.translate(-f.D,0);this.aurora.paint(g,f,o,t,lite,power);g.restore()}
      if(magic)this.ornaments.back(g,f,p,pose);
      if(magic&&pose.heart>.001)W.After.wash(g,0,0,f.w,f.h,'#031324',pose.heart*.218);
      this.fire.paint(g,f,o,t,real,clock,lite,paused);
      g.save();g.translate(-f.D,0);
      sprinkle(g,f,o,k,this.dust,sprites,lite);
      if(o.lights&&o.particles&&o.scene==='x')W.iceFlakes(g,f,sprites,this.dust,t,lite,o.particles);
      const wave=show&&age>8.31&&age<10.75?clamp((age-8.53)*.69,-1.4,1.4):clamp(1.2-(t-this.flashAt)*1.22,-1.4,1.4);
      const tree=o.scene==='x'&&f.drawTree;
      const quiet=magic?pose.grounded:1;
      const dust=tree&&o.particles>0&&quiet>.01;
      if(tree||magic){
        // Recompute the actual bearing after a dropped frame, pause or tab restore.
        if(f.dual&&(clock.duet||clock.take)&&!this.dragging)this.freezeAngle=o.turn?(real%o.period)/o.period*tau:0;
        else if(!f.dual||!clock.duet&&!clock.take)this.freezeAngle=this.spin.at(real,o.period,o.turn&&!paused&&!this.dragging);
        if(!Number.isFinite(this.freezeAngle))this.freezeAngle=0;
      }
      const azimuth=this.freezeAngle+this.shift;
      if(dust){
        if(!this.stardust)this.stardust=new W.Stardust();
        this.stardust.update(f,choice,t,azimuth,wave,lite,o.particles);
        this.stardust.paint(g,false,quiet);
      }
      if(magic){
        this.ornaments.prepare(f,pose,choice,azimuth,lite);
        W.Wish.boughs(g,f,pose,azimuth,choice,lite,this.ornaments.pens);
        this.ornaments.paint(g,f,p,pose,false,lite);
      }
      if(show)this.dream.flight(g,f,p,age,choice,lite);
      g.restore();
      this.label(clock);
      const inkAlpha=(clock.take?clock.take.opacity:magic?1-.91*pose.galaxy:1);
      const opacity=inkAlpha>=.999?'':inkAlpha.toFixed(3);
      if(this.layers.ink.style.opacity!==opacity)this.layers.ink.style.opacity=opacity;
      W.Encore.christmas(this,g,front,t,age,pose,clock,p);
      if(tree||magic){
        this.fir.holder.hidden=!tree&&!(magic&&pose.active);
        if(tree||pose.active)this.fir.draw(f,azimuth,k,wave,choice,lite,o.particles,pose);
        front.save();front.translate(-f.D,0);
        if(tree&&show&&quiet>.01)W.threads(front,f,p,sprites,k,azimuth,wave,lite,quiet);
        if(dust)this.stardust.paint(front,true,quiet);
        if(magic){
          W.Wish.glints(front,f,pose,p,this.ornaments.pens,lite);
          this.ornaments.paint(front,f,p,pose,true,lite);
        }
        if(tree&&quiet>.005){
           front.save();front.globalAlpha=quiet;
           treetop(front,f,p,k,wave);front.restore();
        }
        if(tree&&show)this.dream.finale(front,f,p,age,choice,lite);front.restore();
      }else if(o.scene==='n'&&clock.last){
        front.save();front.translate(-f.D,0);countdownDial(front,f,p,k,clock,sprites);front.restore();
      }
      if(o.dream)this.dream.ink(front,f,p,t,choice,lite);
      if(show&&o.lights){
        front.save();front.translate(-f.D,0);W.drift(front,f,p,sprites,this.dust,k,lite,power);front.restore();
      }
   }
   snapshot(){
      const f=this.f,s=f.treeH;
      const canvas=document.createElement('canvas');
      const r=min(4096/f.w,2560/f.h,Math.max(1,devicePixelRatio||1));
      canvas.width=Math.round(f.w*r);canvas.height=Math.round(f.h*r);
      const g=canvas.getContext('2d');g.scale(canvas.width/f.w,canvas.height/f.h);
      for(let name of ['vista','sky','fir','ink','glint']){
         if(name==='fir'){
           if(this.opts.scene==='x'&&this.opts.particles===3){if(!this.fir.holder.hidden)g.drawImage(this.fir.el,0,0,f.w,f.H)}
           else if(this.opts.scene==='x'&&f.drawTree)g.drawImage(this.fir.el,f.treeX-f.D-s*.632,f.treeY-s*.132,s*1.264,s*1.264);
         }else {
           g.save();if(name==='ink')g.globalAlpha=Number(this.layers.ink.style.opacity||1);
           g.drawImage(this.layers[name],0,0,f.w,f.h);g.restore();
         }
      }
      return canvas;
   }
 }
 function sqrtCap(cap,area){return Math.sqrt(cap/area)}
 W.inlay={classicHoliday:(g,f,o)=>drawChristmas(g,f,o,hues[o.color]),star,li,brand,swash,typeset,verse,gild,china,timer,lettering,countdownDial};W.Art=Art;
})(window.Winter);

