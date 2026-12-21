
/* The four letterpress masters are kept independent of the artwork. A typed
   dedication uses the same layout and remains editable all the way to the car. */
(function(W){
'use strict';
const A=W.After, {alpha,cvs,s,mix}=A, {sin,cos,PI,min,max,abs}=Math;
const cap='"PingFang SC","Hiragino Sans GB","Noto Sans CJK SC","Microsoft Yahei",sans-serif';
const print=A.faces=['Classic,ClassicAll,"Songti SC","Songti TC","SimSun",serif','Letter,LetterAll,"Kaiti SC","KaiTi",cursive'];
print.push(print[0],print[1]);
const paper='#fff9e9',ivory='#fff8ed',rose='#ffe1cd',powder='#ffe6bc';
const handwriting=[[128,188,850,380],[144,582,833,307],[161,933,781,348]];
const cinema=[[131,97,825,241],[137,430,814,258],[204,766,727,253],[158,1116,785,273]];
function inkYear(c,x,y,w){
 c.save();c.translate(x,y);c.scale(w/822,w/822);c.rotate(-.061);c.translate(-411,-119);
 const two=new Path2D('M29 93 C22 78 44 50 67 35 C99 13 144 2 167 17 C202 38 157 92 127 121 C94 152 48 190 20 212 C59 199 133 197 180 192 C199 190 207 194 211 199 C209 199 203 200 198 201 C144 209 91 212 46 224 C20 231 8 237 4 227 C-2 216 14 205 37 185 C76 150 152 83 161 46 C167 22 149 18 127 24 C95 33 46 58 29 93Z');
 c.fillStyle=paper;c.fill(two);
 const zero=new Path2D('M347 14 C382 18 397 47 379 104 C360 165 287 241 246 227 C177 203 272 34 333 24 C270 67 220 186 247 210 C272 233 364 118 368 59 C371 28 357 25 322 36 C322 26 332 17 347 14 Z');
 c.fill(zero);c.save();c.translate(395,4);c.fill(two);c.restore();
 const seven=new Path2D('M598 36 C607 21 661 28 709 22 C755 17 814 6 811 29 C808 42 794 54 763 90 C719 140 685 206 680 224 C672 217 675 193 692 158 C716 116 760 58 781 36 C745 40 647 52 613 48 Q592 47 598 36');
 c.fill(seven);c.restore()
}

function brand(g,x,y,w,col){
 const li=W.inlay.li;if(!li)return;
 g.save();g.translate(x,y);g.scale(w/48,w/48);g.translate(-24,-10);g.fillStyle=col;g.fill(li);g.restore()
}
const tiles=new Map();
function stencil(a,font,id){
 const key=font+'-'+id;if(tiles.has(key))return tiles.get(key);
 const board=a.images[font?'penMark':'filmMark'];if(!board)return;
 const [u,v,w,h]=(font?handwriting:cinema)[id];
 const plate=cvs(w,h),c=plate.getContext('2d',{willReadFrequently:true});
 c.drawImage(board,u,v,w,h,0,0,w,h);
 try{
   const data=c.getImageData(0,0,w,h),d=data.data;
   for(let i=0;i<d.length;i+=4){
     const l=d[i]*.31+d[i+1]*.59+d[i+2]*.10;
     d[i+3]=(l-5)*1.05;d[i]=255;d[i+1]=250;d[i+2]=239
   }
   c.putImageData(data,0,0);tiles.set(key,plate);return plate
 }catch(_){return null}
}
// Even tracking on older Chromium versions without letterSpacing support.
function phrase(g,str,x,y,sz,lim,family=cap,gap=.09,ink=ivory,style='300 '){
 if(!str||!sz)return;
 const l=Array.from(str);g.save();g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
 g.font=(family===cap?style:'400 ')+sz.toFixed(2)+'px '+family;
 const has='letterSpacing' in g,sp=sz*gap;
 if(has)g.letterSpacing=sp+'px';
 const w=g.measureText(str).width+(has?-sp:sp*(l.length-1)),k=min(1,lim/max(w,1));
 g.translate(x,y);g.scale(k,k);
 if(has||sp===0)g.fillText(str,sp/2,0);
 else{let off=-w/2;for(const ch of l){const v=g.measureText(ch).width;g.fillText(ch,off+v*.5,0);off+=v+sp}}
 g.restore()
}
function headline(a,g,text,x,y,w,h,area,progress=1){
 if(!text||progress<.001)return;
 const font=a.opts.font,id=['许个愿吧','生日快乐','去看海','2027'].indexOf(text),hand=font===1;
 const hasArt=id===3&&hand?true:id<0?false:stencil(a,font,id);
 g.save();g.translate(0,h*.2*(1-progress));
 if(hasArt){
   const tw=min(w,area);
   if(id===3&&hand)inkYear(g,x,y,tw);
   else {const th=tw*hasArt.height/hasArt.width;g.drawImage(hasArt,x-tw*.5,y-th*.5,tw,th)}
 }else{
   const chars=Array.from(text).length;
   const num=/^\d{4}$/.test(text);
   let rows=W.lines(text,chars>12&&/^[A-Za-z0-9 .!',]+$/.test(text)?15:7);
   const nh=rows.length===1?num?1.24:hand?.994:.932:hand?.61:.53;
   const size=h*nh;
   for(let i=0;i<rows.length;i++){
     const stamp=rows[i],yy=y+(i-(rows.length-1)*.5)*size*(hand?1.09:1.22);
     const ratio=num?1:chars>=6?.96:.93;
     phrase(g,stamp,x,yy,size,area*ratio,print[font],num?.017:hand?.014:chars>4?.058:.107,paper)
   }
 }
 g.restore()
}
function lines(g,v,x,y,fs,maxw,tone=ivory,kerning=.1){
 let words=W.lines(v,Math.max(12,Math.floor(maxw/(fs*(1+kerning)))+1));
 if(words.length>1)fs*=.855;
 words.forEach((l,i)=>phrase(g,l,x,y+(i-.5*(words.length-1))*fs*1.42,fs,maxw,cap,kerning,tone));
}
// A one-line dedication stays in the quiet half of the panorama.
A.oneLine=(g,f,o,txt,back=false)=>{
 const {W:w,H:h,portrait:m}=f,unit=m?min(w,h*.52):min(h,w*.54);
 const x=m?w*.5:w*(back?.752:.251),y=h*(m?.242:.469);
 if(x<f.D||x>f.D+f.w)return;
 const rows=W.lines(txt||'',13),size=unit*(m?.071:rows.length>1?.049:.059);
 const lim=m?w*.843:min(w*.404,h*1.27);
 const face=o.scene==='x'?'Verse,Classic,ClassicAll,"Songti SC",serif':print[o.font];
 g.save();g.shadowColor='#041126aa';g.shadowBlur=size*.32;
 A.gleam(g,x,y-size*(rows.length>1?2.01:1.44),size*.282,'#ffe1a8',.98);
 rows.forEach((l,i)=>phrase(g,l,x,y+(i-(rows.length-1)*.5)*size*1.55,size,lim,face,.087,paper));
 g.restore()
};
function caption(o,top){
 const date=o.date?o.date.replaceAll('-',' . '):'';
 return [o.sign,date,top].filter(Boolean).join('    ·    ')
}
function inset(g,a,c,p){
 const f=a.f,o=a.opts,{W:w,H:h,portrait:m}=f,hand=o.font===1;
 const birthday=o.scene==='b',car=o.scene==='c',ny=o.scene==='n',revealed=birthday&&p.reveal;
 const loc=birthday?revealed?.748:o.cake?.232:.24:ny?.224:.23;
 const ux=min(h,w/2.35),unit=m?min(.555*h,w*.965):ux;
 const x=m?w*.5:w*(loc+(f.aspect<2.28&&!revealed?.016:0));
 const lim=m?w*.878:min(w*(ny?.414:.416),1.31*h);
 const strip=m?min(h*.404,w*.801):h;
 const sy=(n)=>m?(h*.217+strip*(n-.45)*1.035):h*.05+h*.9*n+(n-.5)*.10*unit;
 const subSize=(m?.050:ny?.052:.054)*unit,logoScale=unit*(m?.109:ny?.095:.102);
 const constellation=ny&&p.mode===3&&o.numeral&&!o.drone&&p.run;
 const cta=constellation?(o.title||'新年快乐'):car?o.title||['去看海','去追光','去看花','去远方'][o.color]:ny?o.numeral?String(c.year):o.title:birthday&&revealed?o.title||'生日快乐':'许个愿吧';
 let verse=birthday&&!revealed?'今晚，星星听你的。':o.verse;
 const eyebrow=birthday&&revealed&&o.who?(/^(给|致|亲爱的|To\b)/i.test(o.who)?o.who:'给'+o.who):'';
 const micro=car||revealed?caption(o,''):ny?o.sign:'';
 const sub=ny?o.numeral&&o.title&&!constellation?o.title:'':car||revealed?o.sub:'';
 const busy=ny&&!!(sub||o.clock||o.sign||Array.from(o.verse).length>15);
 const bsub=!!sub&&!!o.numeral;
 const logoY=sy(car?.116:ny?busy?.089:.126:revealed?.195:hand?.158:.18)-(m?(car?.056:ny?.041:0)*unit:0);
 const cy=sy(car?.345:ny?busy?.292:.369:revealed?.452:.436);
 const bw=unit*(car?hand?.72:.68:ny?hand?.936:.845:revealed?hand?.907:.843:hand?.83:.842);
 const strokeH=unit*(car?.225:ny?.264:.227);
 const verseY=sy(car?sub?.685:.573:ny?busy?bsub?.607:cta?.528:.451:cta?.625:.444:revealed?sub?.779:.734:hand?.728:.697);
 if(o.logo&&!eyebrow)brand(g,x,logoY,logoScale,birthday&&o.cake?'#ffecdd':ny?'#ffe8c9':'#fff6df');
 if(eyebrow)phrase(g,eyebrow,x,logoY,.068*unit,lim*.86,print[o.font],.144,'#ffe9ca');
 headline(a,g,cta,x,cy,min(bw*(busy?.815:1),lim*(car?.806:ny?.829:.844)),strokeH*(busy?.853:1),lim,p.title);
 if(sub){
    if(ny)phrase(g,sub,x,sy(.462),unit*.071,lim,print[o.font],hand?.04:.109,paper);
    else phrase(g,sub,x,sy(car?.539:.633),unit*.042,lim*.94,cap,.165,powder)
 }
 alpha(g,p.verseAlpha??1,()=>lines(g,verse,x,verseY,subSize,lim,ny?'#fff6de':ivory,birthday&&!revealed?.14:.099));
 if(ny&&o.clock&&!c.arrived){
    const timer=(c.parts[0]?c.parts[0]+' 天    ':'')+c.mark;
    phrase(g,timer,x,sy(bsub?.757:.68),unit*.046,lim,'Plain,'+cap,.101,powder);
 }
 if(car&&o.plate)phrase(g,o.plate,w*(m?.5:.743),h*(m?.907:.93),unit*.042,min(w*(m?.86:.391),h*1.16),print[o.font],.128,'#ffefd9');
 if(micro)phrase(g,micro,x,sy(car?(sub?.822:.733):ny?o.clock?(bsub?.857:.792):(bsub?.767:.683):.899),unit*.0368,lim*.91,cap,.127,'#ffe3c8');
}
A.typeset=(a,t,c,p)=>{
 const o=a.opts,f=a.f,g=a.ink,pct=Math.round(p.title*100);
 const key=JSON.stringify([a.look,p.mode,o.model,o.drone,Math.round((p.verseAlpha??1)*60),o.scene,o.logo,o.font,o.cake,o.color,o.who,o.title,o.verse,o.sign,o.sub,o.date,o.plate,o.numeral,c.year,o.clock,
      o.scene==='n'?(c.last?Math.round(32*c.delta):o.clock?c.seconds:null):null,!!p.reveal,pct]);
 if(a.lastInk===key&&a._labelKey===key)return;
 a.lastInk=a._labelKey=key;
 g.save();g.clearRect(0,0,f.w,f.h);g.translate(-f.D,0);
 if(a.look!==2){
   if(o.scene==='n'&&c.last)W.Eve.count(a,g,c);
   else if(a.look===1){
     const hidden=o.scene==='b'&&!p.reveal;
     const txt=hidden?'今晚，星星听你的。':o.verse||o.title||W.presets[o.scene][0];
     alpha(g,p.title,()=>A.oneLine(g,f,o,txt,o.scene==='b'&&p.reveal))
   }else alpha(g,p.title,()=>(o.scene==='n'&&W.Eve.original(o)?W.Eve.lettering:o.font>=2?W.North.letter:inset)(g,a,c,p))
 }
 g.restore()
};
})(window.Winter);

