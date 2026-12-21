
/* Tiny gift models. Two projected side faces, a real lid and folded
   satin loops. Only the paper and the glass reflections are cached. */
(function(W){
'use strict';
const {sin,cos,sqrt,min,max,abs,PI}=Math, tau=PI*2;
const fade=W.faded;
const stock=[
  // shadow, lacquer, sheen, edge
  ['#472108','#c17926','#ffcb69','#fff5ce'],   // amber
  ['#00392e','#008468','#43e7b5','#d5ffdb'],   // emerald
  ['#7c1219','#ce3634','#ff8054','#fff5cf'],   // holly
  ['#896c54','#e8cc9c','#fff7dc','#ffffff'],   // pearl
  ['#012e32','#056057','#39b299','#bcffde'],   // spruce
  ['#2d1c6b','#7859cf','#e1b8ff','#f1e6ff'],   // amethyst
  ['#092969','#326edc','#66d6ff','#edfeff'],   // sapphire
  ['#33619e','#96d3ee','#c2f8ff','#ffffff'],   // ice
  ['#600b3a','#b61757','#ff80ac','#ffeadf'],   // berry
  ['#97214b','#ee5479','#ffb6bf','#fff0ea'],   // blush
  ['#854149','#ed9d87','#ffdfc8','#fff7e2']    // rose gold
];
const sets=[
  [[1,0],[3,0],[2,0],[0,4],[4,3],[0,2],[1,3],[3,1]],
  [[6,7],[7,6],[5,7],[7,5],[6,3],[5,3],[3,6],[6,7]],
  [[8,10],[3,8],[9,0],[10,8],[8,0],[9,3],[10,9],[8,3]]
];
function ramp(f,values){
 for(let i=0;i<values.length;i++)f.addColorStop(i/(values.length-1),values[i]);
 return f;
}
function image(n,render){
 const c=document.createElement('canvas');c.width=c.height=n;
 const g=c.getContext('2d');g.scale(n,n);render(g);return c;
}
const line=(g,x0,y0,x1,y1,l)=>ramp(g.createLinearGradient(x0,y0,x1,y1),l);
const ellipse=(g,x,y,w,h,r=0)=>{g.beginPath();g.ellipse(x,y,w,h,r,0,tau);g.fill()};
function band(g,b){
 g.fillStyle=line(g,.396,0,.604,0,[b[0],b[3],b[2],b[1],b[2],b[3],b[0]]);
 g.fillRect(.388,0,.224,1);
 g.fillStyle=line(g,0,.01,0,.99,[fade(b[3],.55),fade(b[3],0),fade(b[0],.29),fade(b[3],.51),fade(b[0],.23)]);
 g.fillRect(.399,0,.202,1);
}
function paper(a,b,lid,pattern){
 return image(128,g=>{
   g.fillStyle=line(g,.1,-.17,.87,1.06,lid?[a[2],a[3],a[2],a[1]]:[a[2],a[1],a[1],a[0]]);
   g.fillRect(0,0,1,1);
   // A tiny pattern in the wrapping paper. Keep the strip under the bow bare.
   g.fillStyle=fade(a[3],.59);
   for(let j=0;j<6;j++)for(let i=0;i<6;i++){
      const x=.063+i*.17+(j%2)*.046,y=.066+j*.172;
      if(pattern===0){
        g.fillRect(x-.007,y-.034,.014,.068);g.fillRect(x-.026,y-.008,.052,.016);
      }else if(pattern===1)ellipse(g,x,y,.014,.014);
   }
   if(!lid){
     g.fillStyle=line(g,0,.114,0,.32,[fade('#160016',.8),fade('#130113',0)]);g.fillRect(0,.114,1,.21);
     g.fillStyle=line(g,-.1,0,1,.18,[a[2],a[1],a[2],a[1]]);g.fillRect(0,0,1,.172);
     g.fillStyle=fade(b[2],.7);g.fillRect(0,.15,1,.023);
   }else{
     g.save();g.translate(1,0);g.rotate(PI/2);band(g,b);g.restore();
   }
   band(g,b);
   g.lineWidth=.014;g.strokeStyle=fade(a[3],.82);g.strokeRect(.006,.006,.988,.988);
   g.fillStyle=fade('#ffffff',.74);g.fillRect(.01,0,.98,.021);
 })
}
function glass(a,b,pattern){
 return image(144,g=>{
   g.translate(.5,.569);
   const sphere=g.createRadialGradient(-.127,-.21,.01,0,0,.411);
   for(let [at,c] of [[0,'#ffffff'],[.085,a[3]],[.213,a[2]],[.498,a[1]],[.72,a[0]],[.902,a[1]],[.973,a[2]],[1,a[3]]])sphere.addColorStop(at,c);
   g.fillStyle=sphere;ellipse(g,0,0,.413,.413);
   g.save();g.clip();
   g.fillStyle=line(g,0,-.377,.037,.33,[fade(a[3],.55),fade(a[3],.03),fade(a[0],.69),fade(a[1],.1),fade(a[3],.64)]);
   ellipse(g,0,0,.41,.41);
   if(pattern<2){
     g.save();g.rotate(pattern===0?.35:-.4);
     g.strokeStyle=fade(b[3],.79);g.lineWidth=.015;
     for(let dy of [-.066,.031]){
       g.beginPath();g.moveTo(-.415,dy);g.quadraticCurveTo(0,.245+dy,.415,dy);g.stroke()
     }
     for(let k=-4;k<5;k++){g.fillStyle=b[2];ellipse(g,k*.092,.107-.0061*k*k,.017,.019)}
     g.restore();
   }
   g.fillStyle=fade('#ffffff',.85);ellipse(g,-.16,-.22,.112,.043,-.51);
   g.fillStyle='#ffffff';ellipse(g,-.225,-.166,.052,.03,-1.1);
   ellipse(g,.194,-.275,.019,.026,.6);
   g.fillStyle=fade(a[3],.76);ellipse(g,.188,.252,.115,.026,-.67);
   g.restore();
   g.lineWidth=.019;g.strokeStyle=b[2];g.beginPath();g.arc(0,-.496,.052,0,tau);g.stroke();
   g.fillStyle=line(g,-.103,0,.103,0,[b[0],b[3],b[1],b[2],b[0]]);
   g.fillRect(-.097,-.474,.194,.093);ellipse(g,0,-.385,.114,.02);
 })
}
// The bow consists of two perpendicular pairs of three-dimensional ribbon loops.
// Each visible arc folds from a dark satin lining back out to a narrow bright rim.
function bow(g,b,yaw,s,c){
 const bright=b[3],low=b[0];
 for(let j=0;j<4;j++){
    // Draw the far loops first, independent of the cube's rotation.
    let q=(yaw+.2)%(PI/2);if(q<0)q+=PI/2;
    q+=([2,3,0,1][j])*PI/2;
    const u=cos(q),v=sin(q)*s,dx=.476*u,dy=.476*v;
    g.save();
    g.translate(0,-.5*c);
    const sign=u<0?-1:1,w=.041+.044*abs(sin(q)),lift=.376*c;
    const k=sign*w;
    g.fillStyle=line(g,dx*.5,-lift+dy,dx*.5,dy*.4,[bright,b[2],b[1],low,b[2]]);
    g.beginPath();g.moveTo(-k*.4,0);
    g.bezierCurveTo(dx*.47,-lift*.96+dy*.4,dx*1.02+k,-lift*1.18+dy,dx+k,-lift*.51+dy);
    g.bezierCurveTo(dx+k*.3,-lift*.05+dy,dx*.5-k,-lift*.07+dy*.31,-k*.4,.02);
    g.fill();
    g.fillStyle=line(g,0,0,dx,-lift+dy,[b[2],low,b[1],low]);
    g.beginPath();g.moveTo(.04*u,-.034);
    g.bezierCurveTo(dx*.64,-lift*.95+dy*.69,dx,-lift*.87+dy,dx*.98,-lift*.48+dy);
    g.bezierCurveTo(dx*.87,-lift*.17+dy,dx*.55,-lift*.2+dy*.42,.04*u,-.034);g.fill();
    g.strokeStyle=fade(bright,.93);g.lineWidth=.023;
    g.beginPath();g.moveTo(.04*u,-.026);
    g.bezierCurveTo(dx*.48,-lift*.96+dy*.4,dx*1.03+k,-lift*1.19+dy,dx+k,-lift*.51+dy);g.stroke();
    g.restore();
 }
 g.fillStyle=line(g,-.105,-.5*c-.08,.114,-.5*c+.02,[b[1],bright,b[2],b[0]]);
 ellipse(g,0,-.5*c-.042,.136,.108,.08);
}
function drawBox(g,mat,yaw,pitch,stretch){
 const c=cos(pitch),s=sin(pitch),u=cos(yaw),v=sin(yaw),h=c*stretch;
 function side(nx,nz){
   if(nz<.004)return;
   g.save();
   g.transform(nz,-nx*s,0,h,(nx-nz)/2,((nz+nx)*s-h)/2);
   g.drawImage(mat.wrap,-.006,-.002,1.012,1.004);
   g.fillStyle='rgba(8,2,23,'+(.026+.19*(1-nz)+max(0,nx)*.29)+')';g.fillRect(-.003,0,1.006,1);
   g.restore();
 }
 side(-v,u);side(v,-u);side(u,v);side(-u,-v);
 g.save();g.transform(u,v*s,-v,u*s,(-u+v)/2,(-h-(u+v)*s)/2);
 g.drawImage(mat.top,-.008,-.014,1.016,1.028);g.restore();
 g.save();g.translate(0,-.5*(h-c));bow(g,mat.ribbon,yaw,s,c);g.restore();
}
function jewel(g,mat,rot){
  const a=mat.ribbon,b=mat.paper,w=.39;
  for(let i=0;i<6;i++){
    const t=rot+i*tau/6,x=w*cos(t),z=sin(t),X=w*cos(t+tau/6),Z=sin(t+tau/6);
    if(z+Z<=-.001)continue;
    const lit=sin(t+.71);
    for(let r of [0,1]){
      g.fillStyle=r?lit>.9?b[3]:lit>.62?b[1]:a[2]:lit>.9?a[3]:lit>.72?b[2]:b[3];
      g.beginPath();g.moveTo(x,-.12+.096*z);g.lineTo(X,-.12+.096*Z);g.lineTo(0,r?.71:-.58);g.fill();
      g.strokeStyle=fade('#ffffff',.76);g.lineWidth=.022;g.stroke();
    }
  }
}
function materials(k){
 return sets[k].map(([i,j],a)=>{
    const paperTone=stock[i],ribbon=stock[j];
    return {paper:paperTone,ribbon,wrap:paper(paperTone,ribbon,false,a%3),
     top:paper(paperTone,ribbon,true,a%3),glass:glass(paperTone,ribbon,a%4)};
 })
}
W.Wish.packageArt={drawBox,jewel,materials};
})(window.Winter);

