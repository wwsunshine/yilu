
/* Two small moving glints pick up the opposite edges of the heart. As the
   heart opens up they skim the lake and lead the way to the other display. */
(function(W){
 'use strict';
 const {sin,cos,PI,min,max,pow}=Math,TAU=2*PI;
 const {step,unit}=W.Wish;
 function glints(g,f,s,p,pens,lite){
   if(!s.active||s.a<1.05||s.a>12.2)return;
   const x=f.treeX,Y=f.treeY,S=f.treeH,h=f.H,cy=Y+S*.5,T=s.t;
   const star=pens.spark,grain=pens.tail;
   const place=(angle)=>{
     const X=pow(sin(angle),3)*.5;
     const V=-(13*cos(angle)-5*cos(2*angle)-2*cos(3*angle)-cos(4*angle))/32-.08;
     const z=X*sin(s.yaw),m=s.scale*S/(1-.37*z);
     return [x+m*X*cos(s.yaw),cy+S*s.rise+m*(V+z*s.tilt)];
   };
   const trace=(point,extent,phase,gain,small)=>{
     const steps=lite?32:64,fac=small?.68:1;
     let prev;
     const c=small?p.cool:p.warm,trail=small?pens.glow[1]:pens.glow[0];
     for(let i=steps;i>=0;i--){
       const u=i/steps,[x1,y]=point(phase-u*extent);
       const power=gain*(1-u)*(1-u);
       if(x1<f.D-S*.29||x1>f.D+f.w+S*.29){prev=null;continue}
       if(prev){
          g.beginPath();g.moveTo(...prev);g.lineTo(x1,y);g.strokeStyle=c;
          g.lineWidth=max(.56,S*.0021*fac);
          g.globalAlpha=power*.72;g.stroke();
       }
       prev=[x1,y];
       for(let j=0;j<(lite?1:3);j++){
          const a=i*8.127+j*14.21;
          const r=S*(.003+u*.044)*(.4+.58*sin(a*4.39));
          const tw=.54+.46*cos(a*4.53+T*3.73);
          W.dot(g,j===0?trail:grain,x1+r*cos(a),y+r*sin(a),max(1.22,S*(j===0?.019:.0061)*(.53+tw)*fac),power*(.54+.62*tw));
       }
     }
     const [xx,yy]=point(phase);
     if(xx<f.D-S*.28||xx>f.D+f.w+S*.28)return;
     W.dot(g,trail,xx,yy,S*.236*fac,gain*.82);
     W.dot(g,star,xx,yy,S*.146*fac,gain);
     W.sparkle(g,xx,yy,S*.033*fac,p.pale,T*.73,gain*.94);
     g.globalAlpha=gain;W.halo(g,xx,yy,S*.192*fac,.03,c,.57);
   };
   g.save();g.globalCompositeOperation='lighter';
   const heart=s.heart*s.heart;
   if(heart>.02){
     const angle=T*TAU/4.65;
     trace(place,.96,angle,heart*.97,false);
     trace(place,-.74,PI*.13-angle,.87*heart,true);
     const y=Y+1.049*S;
     for(let i=0;i<2;i++){
       const t=(T*.61+i*.5)%1;
       const r=(.055+.354*t)*S;
       g.globalAlpha=heart*.36*sin(t*PI);
       g.beginPath();g.ellipse(x,y,r,r*.11,0,0,TAU);
       g.strokeStyle=i?p.warm:p.cool;g.lineWidth=max(.55,S*.0019);g.stroke();
     }
   }
   if(s.a>5.25&&s.a<8.18||s.a>9.47&&s.a<12.2){
     const back=s.a>9.47,frac=back?(s.a-9.47)/2.73:(s.a-5.25)/2.93;
     const gain=step(.01,.165,frac)*(1-step(.78,.99,frac));
     // An arc entirely below the baseline of the greeting.
     const course=q=>{
        const u=unit(back?1-q:q);
        const X=x+(.062*f.W-x)*u;
        const y0=f.portrait?cy+S*.25:h*.792;
        const y1=cy+S*(back?-.014:.21);
        const y=y0+(y1-y0)*pow(1-u,5)+h*.07*sin(PI*u)+.033*h*sin(PI*u*3.04);
        return [X,y];
     };
     if(gain>.025)trace(course,.24,frac,gain*.95,false)
   }
   g.restore();
 }
 W.Wish.glints=glints;
})(window.Winter)

