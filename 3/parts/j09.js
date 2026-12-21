
/* Project the filaments with the same camera and rotation as the needles.
   Slow points of light are reflected as short, broken strips below the ice. */
(function(W){
 'use strict';
 const {sin,cos,pow,abs,PI,exp,max,min}=Math,tau=2*PI;
 const {clamp,dot,halo,faded,sparkle}=W;
 function sample(f,a,h,off){
   let r=.012+.41*pow(h,1.12)+off*.12;
   const arg=h*tau*4.08+.29+.24*sin(h*10)+a;
   const x=r*cos(arg),z=r*sin(arg),lens=1/(1-.24*z);
   let v=(h-.5+off)*lens+z*.111;
   return [f.treeX+f.treeH*x*lens,f.treeY+f.treeH*(v+.5),sin(arg)];
 }
 function threads(g,f,p,sprites,t,a,wave,lite,quiet=1){
    const s=f.treeH,x=f.treeX,y=f.treeY;
    const scale=s/570,n=lite?138:246;
    g.save();g.globalCompositeOperation='lighter';
    // Each turn on the dark side of the tree recedes behind the needles.
    for(let j=0;j<(lite?1:3);j++){
       let last=null;
       for(let i=0;i<=n;i++){
         const h=i/n*.967+.005;
         const move=(.41+.59*h)*(.003*sin(h*61+t*1.58)+.003*sin(h*39-t));
         const offset=j===0?move:j===1?.014*sin(h*41+t*.74)+.006:.021*cos(h*35-t*.82)-.004;
         const pos=sample(f,a,h,offset),[px,py,d]=pos;
         const gain=quiet*clamp((d+.19)*2.1,0,1);
         const sweep=pow(.5+.5*sin(h*32+t*3.88),6);
         const flume=1+.48*exp(-pow((h-wave)*10,2));
         if(last&&gain>.03){
           g.beginPath();g.moveTo(last[0],last[1]);g.lineTo(px,py);
           g.lineCap='round';g.strokeStyle=j===0?p.pale:p.gold;
           g.lineWidth=max(.54,(j===0?1.36:.77)*scale);
           g.globalAlpha=gain*flume*(j===0?.51+sweep*.22:.35);
           g.stroke();
           if(!j){
             dot(g,sprites[3],px,py,(17+21*sweep)*scale,gain*(.16+.153*sweep));
             if((i%8===0||i%5===0)&&sweep>.29){
                sparkle(g,px,py,(2+8*sweep)*scale,p.pale,h*13+t*.4,clamp(sweep*gain,0,1));
                dot(g,sprites[4],px,py,(12+19*sweep)*scale,gain*sweep);
             }
           }
         }
         last=pos;
       }
    }
    const anchor=y+s*1.02;
    g.globalAlpha=quiet;
    const strike=exp(-pow((wave-1)*5.4,2));
    halo(g,x,anchor,s*.49,.062,p.warm,.295+strike*.16);
    halo(g,x,anchor+s*.074,s*.43,.254,p.cool,.159);
    // The brightest flecks sit over the projected lower branches.
    for(let i=0;i<(lite?86:238);i++){
       const h=.776+.216*((i*.6180339)%1),v=sample(f,a,h,0);
       if(v[2]<-.12)continue;
       const q=(i*.3822319)%1;
       const z=.113+q*.878;
       const dx=(.014+.028*z)*sin(i*12.47+t*1.32)*s;
       const dy=(.009+.176*z)*s;
       g.fillStyle=i%3?p.gold:p.pale;
       g.globalAlpha=quiet*(1-q)*.47*(.54+.45*cos(i*1.21+t*2.7))*(.65+v[2]*.35);
       const width=scale*(2+15*abs(sin(i*21.1+t*1.61)));
       g.fillRect(v[0]+dx-width/2,anchor+dy,width,max(.5,scale*(.75+.83*q)));
    }
    // The ice ring is made of broken, tapered arcs, not a solid pedestal.
    for(let j=0;j<(lite?2:4);j++){
       const q=(j+t*.24)%4/4,R=(.247+q*.496)*s;
       const strength=sin(q*PI)*(.58+.11*sin(1.3*t)+.34*strike);
       const yaw=t*(j%2?-.14:.16)+j*1.53;
       for(let k=0;k<72;k++){
         const u=tau*k/72+yaw,hot=pow(.5+.5*sin(u*3+yaw),4);
         const near=.56+.38*sin(u);
         g.globalAlpha=strength*near*(.13+.68*hot);
         g.strokeStyle=j%3?p.warm:p.cool;g.lineWidth=max(.56,scale*(.64+1.1*hot));
         g.beginPath();g.ellipse(x,anchor,R,R*.134,0,u,u+.0874);g.stroke();
         if(k%3===0&&hot>.15){
            dot(g,sprites[3],x+cos(u)*R,anchor+sin(u)*R*.134,scale*(9+24*hot),strength*near*hot);
         }
       }
    }
    g.restore();
 }
 function drift(g,f,p,sprites,dust,t,lite,flare){
   const {W:w,H:h,D,unit}=f;
   const count=lite?12:Math.round(clamp(f.aspect*19,17,75));
   g.save();g.globalCompositeOperation='lighter';
   for(let i=0;i<count;i++){
     const a=dust[423+i],z=a[2];
     const u=(t*(.012+.021*z)+a[1])%1,scale=max(.68,unit),amp=sin(u*PI);
     const x=w*((a[0]+.025*cos(5*u+i)+u*.046)%1);
     if(x<D-50||x>D+f.w+50)continue;
     const y=h*(1.10*u-.065);
     const atten=clamp(abs(y-h*.3)/(h*.29)+abs(x/w-.26)*2,.23,1);
     let r=(.002+.009*z)*h;
     if(i%9===0){
        // A few very near, gently blurred snow crystals.
        const s=r*(1.69+a[3]);
        g.fillStyle=i%4?'#d1efff':p.pale;
        g.globalAlpha=amp*atten*(.036+.061*a[4]);
        g.beginPath();g.arc(x,y,s,0,tau);g.fill();
        dot(g,sprites[0],x,y,s*2.14,.069*amp);
     }else if(i%3===1){
        const glint=pow(.5+.5*cos(i+t*1.34),4),alpha=atten*amp;
        dot(g,sprites[4],x,y,r*(2.91+glint*4.29),alpha*(.293+.69*glint));
        sparkle(g,x,y,r*(.43+glint*.81),p.pale,i+t*.19,alpha*glint);
     }else dot(g,sprites[0],x,y,r*(1.74+a[4]),amp*(.135+.213*z));
   }
   g.restore();
 }
 Object.assign(W,{threads,drift});
})(window.Winter);

