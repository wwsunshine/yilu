
(function(W){
 'use strict';
 const F=W.fete,{min,max,PI,sin,cos}=Math,{star,li}=W.inlay;
 const system='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",system-ui,sans-serif';
 const faces=['Drive, DriveAll,'+system,'Moon, MoonAll,'+system,system];
 const plain='Plain,'+system, burst='Burst,'+system, pen='Pen,'+plain;
 const CJK=s=>/[\u3000-\u9fff\uf900-\ufaff]/.test(s);
 function metric(g,txt,size,font,tracking=0,weight=''){
   g.textBaseline='alphabetic';g.textAlign='left';g.font=(weight?weight+' ':'')+size+'px '+font;
   if('letterSpacing'in g)g.letterSpacing=tracking+'px';
   const m=g.measureText(txt),l=m.actualBoundingBoxLeft||0,r=m.actualBoundingBoxRight||m.width;
   const top=m.actualBoundingBoxAscent||size*.76,base=m.actualBoundingBoxDescent||0;
   return {x:(l-r)/2,y:(top-base)/2,w:max(1,l+r),h:max(1,top+base)};
 }
 function line(g,txt,x,y,size,span,font,col,track=0,weight='',tilt=0,shade=false){
   if(!txt||!txt.trim())return 0;
   g.save();g.translate(x,y);g.rotate(tilt);
   const m=metric(g,txt,size,font,track*size,weight),k=min(1,span/m.w);
   g.scale(k,k);g.fillStyle=col;
   if(shade){g.shadowBlur=size*.29;g.shadowOffsetY=size*.065;g.shadowColor='#20183d78'}
   g.fillText(txt,m.x,m.y);g.restore();return k*m.w;
 }
 function brand(g,x,y,w,color){
   if(!li)return;
   g.save();g.translate(x,y);g.scale(w/48,w/48);g.translate(-24,-10);g.fillStyle=color;g.fill(li);g.restore();
 }
 function dots(g,x,y,r,fg){
   star(g,x,y,r,fg,1);star(g,x+r*.98,y-r*.7,r*.41,fg,1);
   g.save();g.beginPath();g.arc(x-r*.69,y+r*.34,r*.122,0,PI*2);g.fillStyle=fg;g.fill();g.restore()
 }
 function loopHeart(g,x,y,r,col,angle=.16){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(r,r);g.beginPath();
    g.moveTo(.03,.94);g.bezierCurveTo(-2,-.58,-.56,-1.57,.02,-.26);
    g.bezierCurveTo(.71,-1.49,1.81,-.61,.03,.94);
    g.lineCap='round';g.lineJoin='round';g.strokeStyle=col;g.lineWidth=.135;g.stroke();g.restore();
 }
 function story(g,f,o,x,y,span,sz,tone,sub,who){
   const rows=W.lines(o.verse,16),sign=[o.sign,o.date?o.date.replaceAll('-','.'):null].filter(Boolean).join('   /   ');
   const font=faces[1];
   if(who)line(g,who,x,y-sz*1.66,sz*1.1,span,font,tone,.07,600,0,true);
   rows.forEach((row,i)=>line(g,row,x,y+i*sz*1.41,sz,span,font,tone,.067,500,0,true));
   if(sign)line(g,sign,x,y+(rows.length*1.41+.34)*sz,sz*.8,span,plain,sub,.08,500,0,true);
 }
 function holiday(g,f,o){
   if(!f.lead)return;
   if(o.font===1)return W.inlay.classicHoliday(g,f,o);
   const {W:w,H:h,portrait:m}=f,x=f.headingX,span=m?w*.82:min(w*(f.split?.369:.33),h*1.23);
   const size=m?min(.042*w,.022*h):min(.038*h,.06*span);
   const extra=(W.lines(o.verse,16).length>1?1:0)+(o.sign?1:0);
   const y=(m?.235:f.split?.383:.361)*h-extra*size*(m?.55:.8);
   const cap=m?min(.115*h,w*.19):min((f.split?.183:.166)*h,span*.286),accent=['#b7ffdb','#b9eeff','#ffbdc6'][o.color];
   if(o.logo)brand(g,x,y-cap*1.29,min(cap*.408,.101*w),'#fffefa');
   g.save();g.translate(x,y);g.rotate(-.079);
   line(g,'Merry',-cap*.38,-cap*.48,cap*1.13,span*.68,burst,accent,.012);
   line(g,'Christmas',0,cap*.287,cap*1.02,span*.955,burst,'#fffcf2',.004);
   dots(g,cap*(m?1.252:1.276),-cap*.54,cap*.19,'#fff3a9');g.restore();
   if(m)story(g,f,o,x,y+cap*1.26,span,size,'#fffcf2',accent);
   else{
      const baseline=h*(f.split?.61:.561)-extra*size*1.04;
      const rows=W.lines(o.verse,16);
      const ink='Verse,Classic,ClassicAll,"Songti SC","Noto Serif CJK SC",serif';
      rows.forEach((r,i)=>line(g,r,x,baseline+i*size*1.39,size*1.033,span,ink,'#fff9ed',.104,400,0,true));
      if(o.sign)line(g,o.sign,x,baseline+size*(1.37*rows.length+.13),size*.81,span,ink,accent,.125,400,0,true)
   }
 }
 // Reuse both live inscriptions in the picker. No screenshot, personal message or second font approximation.
 F.holidaySample=(canvas,color,font)=>{
   const g=canvas.getContext('2d'),f=W.frame(1280,720,'s'),scale=font?.93:1.04;
   g.save();g.clearRect(0,0,canvas.width,canvas.height);
   g.translate(canvas.width/2,canvas.height/2);
   g.scale(scale,scale);g.translate(-f.headingX,font?-225:-262);
   holiday(g,f,{font,color,verse:'',sign:'',logo:false});
   g.restore();
 };
 F.line=line;F.dots=dots;F.loopHeart=loopHeart;
 F.title=holiday;
})(window.Winter);

