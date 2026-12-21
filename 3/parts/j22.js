
(function(W){
 'use strict';
 const {min,max,PI,cos,sin,pow,sqrt,exp,abs,floor}=Math,tau=PI*2;
 const F=W.fete,{loop,smooth,sparks}=F,{dot,faded,halo,random,clamp}=W;
 F.garage=(canvas,i,img)=>{
    const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);const iw=w*1.174,ih=iw*img.height/img.width;
    ctx.drawImage(img,(w-iw)*.5,(h-ih)*.5,iw,ih);
 };
 function petal(g,x,y,r,w,c,a,rot){
    g.save();g.globalAlpha=a;g.fillStyle=c;g.translate(x,y);g.rotate(rot);g.scale(r,w);g.beginPath();g.moveTo(-1,0);
    g.bezierCurveTo(-.8,-.8,.48,-.96,1,-.35);g.bezierCurveTo(.73,.59,-.18,.93,-1,0);g.fill();g.restore();
 }
 F.petals=(g,f,p,b,t,a)=>{
    const age=t-b.t,pr=random(4101+b.id*97),r=min(f.H,f.W);
    if(age<0||age>2.65)return;
    const u=1-exp(-2.2*age);
    for(let j=0;j<46;j++){
      const d=pr()*tau,s=(.053+pr()*.26)*r,rx=r*(.003+.009*pr());
      petal(g,b.x*f.W+cos(d)*s*u,b.y*f.H+sin(d)*s*u+.057*r*age*age,rx,rx*cos(5*age+j),j%2?'#ff9e91':'#fff4be',.79*smooth(age,2.41,.08),d+2*age);
    }
 };
})(window.Winter);

