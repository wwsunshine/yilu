
/* 一路有你 · 冬夜. All time and layout calculations are independent of browser storage. */
(function (root) {
  'use strict';
  const clamp = (n, a, b) => Math.max(a,Math.min(b,n));
  const dateshift=8*3600000;
  // A bare /3/ or screen-only link always starts on the tree, including New Year's Eve.
  const homeScene = 'x';
  const digits = n => String(n).padStart(2,'0');
  function timeAt(ts) {
    const beijing=new Date(ts+dateshift);
    const year=beijing.getUTCFullYear() + (beijing.getUTCMonth()===0 ? 0 : 1);
    const midnight=Date.UTC(year,0,1)-dateshift;
    const delta=(midnight-ts)/1000;
    const seconds=Math.max(0,Math.ceil(delta));
    const parts=[Math.floor(seconds/86400), Math.floor(seconds%86400/3600), Math.floor(seconds%3600/60), seconds%60];
    return {year,delta,seconds,midnight,parts,mark:digits(parts[1])+':'+digits(parts[2])+':'+digits(parts[3]),
      last:delta>0&&delta<=10, arrived:delta<=0,finale:delta<=0&&delta>-40};
  }
  // Hours are UTC+8 on every client, even if the dashboard is using a different timezone.
  function showtime(ms,start,target) { return timeAt(start==null ? ms : target-10000+Math.max(0,ms-start)) }
  const presets={
    x:['一路有你，平安又欢喜。','今年的初雪，想和你一起看。','一起看雪，一起回家。'],
    n:['新年的第一秒，还是你。','新年的第一场烟花，一起看吧。','愿新的一年，所盼皆如愿。','烟花满城，身边是你。'],
    b:['你只管许愿，我来想办法。','愿你的每一岁，都有星光作伴。','快乐不止今天。','今天的星星，只为你亮。','愿你自由又明亮。'],
    c:['别等改天了，就今天。','第一站，去追一场日落。','和你一起，去吹海风。','今天起，山海都顺路。','从今天起，我们也有自己的车了。','愿每一次出发，都有喜欢的人同行。']
  };
  function empty(scene){
   if(!['x','n','c','b'].includes(scene))scene='x';
   const base={scene,view:'a',color:0,logo:true,hat:0,look:0,verse:presets[scene][0],sign:'',dream:true,lights:true,turn:true,particles:scene==='x'?3:1,period:18,sky:scene!=='x',clock:true};
   if(scene==='x')return {...base,shape:0,font:0};
   if(scene==='n')base.clock=false;
   return {...base,starry:false,cake:0,loopWish:false,holdCake:false,display:0,drone:'',title:'',sub:'',font:2,model:0,date:'',who:'',angle:0,plate:'',ribbon:false,numeral:true,period:scene==='c'?15:18};
  }
  const safeText = (s,cap) => typeof s==='string' ? Array.from(s.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\u200b\uFEFF]/g,'') .trim()).slice(0,cap).map(c=>c.length===1&&/^[\uD800-\uDFFF]$/.test(c)?'�':c).join('') : '';
  function clean(obj) {
    const o=empty(obj && obj.scene);
    if(!obj || typeof obj!=='object') return o;
    if(['s','w','l','r','p'].indexOf(obj.view)>-1)o.view=obj.view;
    if([0,1,2].indexOf(obj.color)>-1)o.color=obj.color;
    if(obj.hat===1)o.hat=1;
    if([0,1,2].includes(obj.look))o.look=obj.look;
    ['logo','dream','lights','turn','sky','clock'].forEach(k=>{if(typeof obj[k]==='boolean')o[k]=obj[k]});
    // Non-holiday scenes also support the two holiday alphabets.
    if(o.scene!=='x'){
      if([2,3].includes(obj.font))o.font=obj.font;
    }
    if([0,1].includes(obj.font))o.font=obj.font;
    if(o.scene==='x'){
      if([0,1,2,3].includes(obj.particles))o.particles=obj.particles;
      if([0,1,2,3].includes(obj.shape))o.shape=obj.shape;
      if(rotations.includes(obj.period))o.period=obj.period;
    }
    if(o.scene!=='x'){
      if(typeof obj.title==='string')o.title=safeText(obj.title,22);
      if(o.scene==='c'&&obj.color===3)o.color=3;
      if(o.scene==='b'){o.cake=obj.cake===1?1:0;o.loopWish=obj.loopWish===true;o.holdCake=obj.holdCake===true&&!o.loopWish}
      if(o.scene==='n'){if([0,1,2,3].includes(obj.display))o.display=obj.display;o.drone=safeText(obj.drone,6)}
      if(o.scene==='c'||o.scene==='b'){
        if(typeof obj.starry==='boolean')o.starry=obj.starry;
        if(o.scene==='b')o.who=safeText(obj.who,10);
        if(o.scene==='c'){if(Number.isInteger(obj.angle)&&obj.angle>=0&&obj.angle<36)o.angle=obj.angle;if(rotations.includes(obj.period))o.period=obj.period}
        if(typeof obj.sub==='string')o.sub=safeText(obj.sub,24);
        if([0,1,2].includes(obj.model))o.model=obj.model;
        if(typeof obj.plate==='string')o.plate=safeText(obj.plate,10);
        if(typeof obj.date==='string'&&/^\d{4}-\d\d-\d\d$/.test(obj.date)&&isFinite(Date.parse(obj.date))&&new Date(obj.date).toISOString().slice(0,10)===obj.date)o.date=obj.date;
        if(typeof obj.ribbon==='boolean')o.ribbon=obj.ribbon;
      }else if(typeof obj.numeral==='boolean')o.numeral=obj.numeral;
    }
    if(typeof obj.verse==='string')o.verse=safeText(obj.verse,32);
    o.sign=safeText(obj.sign,12);return o;
  }
  // A link is a postcard, not a database key. Keep all custom text in the URL fragment.
  function encode(o) {
    o=clean(o);
    const d=empty(o.scene), obj={};
    ['color','starry','logo','hat','look','dream','verse','sign','lights','turn','particles','period','sky','clock','shape','title','font','sub','model','date','who','angle','plate','ribbon','numeral','cake','loopWish','holdCake','display','drone'].forEach(k=>{ if(o[k]!==d[k])obj[k]=o[k] });
    let code=o.scene+(o.view==='a'?'':o.view);
    if(Object.keys(obj).length) code+='.'+btoa(encodeURIComponent(JSON.stringify(obj)).replace(/%([0-9A-F]{2})/g,(_,c)=>String.fromCharCode(parseInt(c,16)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    return '#'+code;
  }
  function decode(hash){
    const s=String(hash||'').slice(0,2400).replace(/^#/,'');
    const m=/^([xncb]?)([swlrp]?)(?:\.([a-zA-Z0-9_-]{1,2184}))?$/.exec(s);
    if(!m||!s)return null;
    let obj={};
    if(m[3]){
      try{
        const raw=atob(m[3].replace(/-/g,'+').replace(/_/g,'/'));
        const parsed=JSON.parse(decodeURIComponent(raw.split('').map(c=>'%'+c.charCodeAt(0).toString(16).padStart(2,'0')).join('')));
        if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return null;
        obj=parsed;
      } catch(e){return null}
    }
    obj.scene=m[1]||homeScene;obj.view=m[2]||'a'; return clean(obj);
  }
  function frame(w,h,view) {
    const portrait=w/h<1.11,dual=!portrait&&(view==='l'||view==='r');
    const W=dual?w*2:w, H=h, aspect=W/H;
    const wide=!portrait && (dual||view==='p'||view==='w'||(view!=='s'&&aspect>=2.65));
    const fat=clamp((aspect-1.75)/1.52,0,1);
    const D=dual&&view==='r'?w:0;
    const treeH=portrait?Math.min(w*.92,h*.425):Math.min(H*(.704+.012*fat),W*(wide?.422:.46));
    const treeX=W*(portrait?.5:wide?.735:.701+.024*fat);
    const treeY=portrait?H*.882-treeH:H*.849-treeH;
    const headingX=portrait?W*.5:wide?W*.257:W*(.254+.006*fat);
    const headingW=portrait?W*.85:Math.min(W*(wide?.394:.41),H*1.41);
    const headingY=portrait?Math.max(58,.093*H):H*(wide?.108:.115);
    const split=dual||(wide&&aspect>=2.52);
    return {w,h,W,H,D,wide,portrait,dual,aspect,treeH,treeX,treeY,headingX,headingW,headingY,split,
      drawTree:treeX+treeH*.63>D && treeX-treeH*.63<D+w,lead:dual?view!=='r':true,
      unit:clamp(Math.min(H/720,W/1150),.52,4)};
  }
  // A balanced two-line wish. Prefer a break after punctuation.
  function lines(s,limit) {
    const a=Array.from(s);
    if(a.length<=limit)return s?[s]:[];
    let n=Math.ceil(a.length/2),best=Infinity;
    for(let j=1;j<a.length;j++){
      const cost=Math.abs(a.length/2-j)+(/[，。！、？,.!? ]/.test(a[j-1])?-3:0)+(/[，。！、？,.!?]/.test(a[j])?9:0);
      if(cost<best){n=j;best=cost}
    }
    return [a.slice(0,n).join('').trim(),a.slice(n).join('').trim()].filter(Boolean)
  }
  function random(seed) {let state=seed>>>0;return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}}
  const rotations=[68,36,24,18,15,12,10];
  // A held screen, a rate change and a touch all keep the current azimuth.
  // Only the first frame needs an absolute time reference across displays.
  class TreeSpin {
    constructor(){this.epoch=null;this.base=0;this.rate=0;this.last=0;this.t=null}
    at(t,period,run){
      const tau=2*Math.PI;
      const rate=run ? tau/period : 0;
      if(this.epoch===null){
         this.base=t%period/period*tau;
         this.epoch=t;this.rate=rate;
      }else if(this.rate!==rate||t<this.t){
         this.base=this.last;this.epoch=t;this.rate=rate;
      }
      this.t=t;
      return this.last=(this.base+(t-this.epoch)*this.rate)%tau;
    }
  }
  root.Winter={rotations,TreeSpin,homeScene, timeAt, showtime, clamp, clean, encode, decode, safeText, empty, presets, frame,lines,random,digits};
})(typeof window==='undefined'?module.exports:window);

