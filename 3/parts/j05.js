
(function(W){
 'use strict';
 const pi=Math.PI,tau=pi*2, {cos,sin,max,min,pow,sqrt,exp}=Math;
 function faded(hex,a) {
   const n=parseInt(hex.slice(1),16);
   return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+W.clamp(a,0,1)+')';
 }
 function halo(c,x,y,r,flat,col,intensity){
    if(r<.2||intensity<=0)return;
    c.save();c.translate(x,y);c.scale(1,flat);
    const f=c.createRadialGradient(0,0,0,0,0,r);
    f.addColorStop(0,faded(col,intensity));f.addColorStop(.25,faded(col,intensity*.52));
    f.addColorStop(.58,faded(col,intensity*.145));f.addColorStop(1,faded(col,0));
    c.fillStyle=f;c.fillRect(-r,-r,r*2,r*2);c.restore();
 }
 function light(col,kind){
    const img=document.createElement('canvas');img.width=img.height=64;
    const g=img.getContext('2d'),f=g.createRadialGradient(32,32,0,32,32,32);
    if(kind===0){
      f.addColorStop(0,col);f.addColorStop(.38,faded(col,.91));f.addColorStop(.66,faded(col,.43));f.addColorStop(1,faded(col,0));
    }else if(kind===3){
      f.addColorStop(0,col);f.addColorStop(.25,faded(col,.82));f.addColorStop(.34,col);f.addColorStop(.39,faded(col,.14));f.addColorStop(1,faded(col,0));
    }else{
      f.addColorStop(0,'#fffef8');f.addColorStop(.065,'#fff9e9');f.addColorStop(.12,col);f.addColorStop(.22,faded(col,.46));f.addColorStop(.44,faded(col,.145));f.addColorStop(1,faded(col,0));
    }
    g.fillStyle=f;g.fillRect(0,0,64,64);
    if(kind===2){
      g.translate(32,32);
      for(let i=0;i<4;i++){
        g.fillStyle=faded(col,.86);g.rotate(pi*.5);g.beginPath();g.moveTo(-2,0);g.quadraticCurveTo(-.22,-6,0,-32);g.quadraticCurveTo(.22,-6,2,0);g.fill();
      }
    } else if(kind===3){g.fillStyle='#fff9d6';g.beginPath();g.arc(28,28,2.44,0,tau);g.fill()}
    return img;
 }
 function dot(g,img,x,y,d,brightness){
    if(d<.4||brightness<.008)return;
    g.globalAlpha=min(1,brightness);g.drawImage(img,x-d*.5,y-d*.5,d,d);
 }
 const colors=[['#ffb45e','#ffdfa2','#ffe6c2','#f17873','#ffc790','#d9acff'],['#78cdff','#bde7ff','#e1ffff','#83ffeb','#999dff','#ffd1da'],['#ff997f','#ffcda2','#fff4d5','#ff679e','#c786ff','#ffc9da']];
 class Fireworks{
   constructor(){
      this.cache=new Map();this.taps=[];this.sprites=colors.map(p=>p.map(k=>light(k,1)));this.spark=light('#ffe4ba',2);
   }
   clear(){this.taps=[];this.cache.clear()}
   touch(x,y,t,f){
     this.taps.push({x:(x+f.D)/f.W,y:y/f.H,t,id:(Math.floor(t*1300)%100000)+4100});
     if(this.taps.length>4)this.taps.shift();
   }
   shell(id,lite,shape){
     const key=id+'_'+lite+'_'+shape;
     if(this.cache.has(key))return this.cache.get(key);
     const rnd=W.random((id*7831+22173)|0),particles=[],amount=lite?72:157;
     const colorA=id%4===0?3:id%4===1?4:0,colorB=id%5===1?5:1;
     const ring=shape===1,willow=shape===2,heart=shape===3;
     for(let i=0;i<amount;i++){
       let phase=i*2.39996322973+rnd()*.16, z=rnd()*2-1;
       let d=(.82+rnd()*.22)*sqrt(1-z*z);
       let style=colorA;
       if(i%5===1||i%12===0)style=colorB;
       if(i%9===0)style=2;
       if(ring){
         if(i<amount*.6){d=.99+.035*rnd();style=i%7?colorA:2}
         else {d*=.53;style=colorB}
       }
       let vx=d*cos(phase),vy=d*sin(phase);
       if(willow){vx*=1.07;vy-=.21}
       if(heart){
         phase= i*tau/amount;
         const size=i%4?.98+rnd()*.05:.79+rnd()*.14;
         vx=pow(sin(phase),3)*size;vy=-(13*cos(phase)-5*cos(2*phase)-2*cos(3*phase)-cos(4*phase))/16*size;
         style=i%7?3:1;
       }
       particles.push({vx,vy,style,life:(willow?2.65:2.02)*(.76+rnd()*.38),radius:(.6+.7*rnd()),j:rnd()*tau});
     }
     const s={particles,willow,heart,color:colorA};
     if(this.cache.size>24)this.cache.delete(this.cache.keys().next().value);
     this.cache.set(key,s);return s;
   }
   launch(g,f,opts,age,cx,cy,r,id,shape,lite,fade){
      if(age<-.79||age>3.2||cx+r*1.15<f.D||cx-r*1.15>f.w+f.D)return;
      const set=colors[opts.color],sprites=this.sprites[opts.color],u=f.unit;
      const water=f.H*.78,swirl=r*(id%2?.27:-.16);
      if(age<0){
        const q=(age+.79)/.79;
        const y=cy+Math.pow(1-q,1.65)*(water-cy);
        const x=cx+swirl*(1-q);
        for(let i=0;i<14;i++){
          let t=q-i*.012;
          if(t<=0)continue;
          dot(g,sprites[1],cx+swirl*(1-t)+u*sin(i)*1.1,cy+Math.pow(1-t,1.65)*(water-cy),u*(7-i*.3),(.68-i*.047)*fade);
        }
        dot(g,this.spark,x,y,u*21,fade);return;
      }
      const s=this.shell(id,lite,shape),a=age;
      const after=exp(-a*1.12),force=1-exp(-2.95*a),fall=(s.willow?.205:.16)*r;
      const glare=min(1,age*8+.21)*exp(-1.28*age)*fade;
      g.globalAlpha=1;
      halo(g,cx,cy,r*1.6,1,set[s.color],glare*.31);
      if(a<.35)halo(g,cx,cy,r*.4,1,set[2],.88*exp(-a*12)*fade);
      // The warm shimmer on the water follows each shell. It fades as the sparks fall.
      if(opts.scene==='n'&&cy<water){
         halo(g,cx,water+.042*f.H,r*.79,.31,set[s.color],glare*.36);
         const rnd=W.random(id+753);g.fillStyle=set[s.color];
         for(let i=0;i<(lite?52:126);i++){
            const depth=rnd(),yy=water+depth*f.H*.245;
            g.globalAlpha=glare*(.72-.58*depth)*rnd();
            const drift=(rnd()-.5)*(rnd()+.14)*r*.74+sin(i*51+a*6)*u*7;
            g.fillRect(cx+drift,yy,u*(2+rnd()*13),u*(.42+rnd()));
         }
      }
      const gravity=fall*a*a;
      const trailTime=max(0,a-.064-.05*after);
      const tail=1-exp(-2.95*trailTime),base=cy+gravity;
      for(let p of s.particles){
        let life=1-a/p.life;if(life<=0)continue;
        const flicker=.72+.28*sin(17*a+p.j*4.61);
        const intensity=fade*min(1,life*1.85)*(.4+.6*flicker);
        const dx=p.vx*r,dy=p.vy*r;
        const x=cx+dx*force,y=base+dy*force;
        const trail=s.willow?max(0,trailTime-.09):trailTime;
        g.strokeStyle=set[p.style];g.globalAlpha=.64*intensity;
        g.lineWidth=u*(.74+life*.76)*p.radius;
        g.beginPath();g.moveTo(x,y);g.lineTo(cx+dx*tail,cy+dy*tail+fall*trail*trail);g.stroke();
        if(!lite&&(p.style<3||s.willow)){
          for(let j=1;j<=4;j++){
            const at=trailTime-j*(.048+.033*sin(j+p.j))*(s.willow?1.82:1);
            if(at<0)break;
            const spread=(1-exp(-2.95*at));
            g.globalAlpha=intensity*(1-j*.18)*(.64+.32*sin(j*48+p.j+a*9));
            g.fillStyle=set[p.style];
            g.fillRect(cx+dx*spread+sin(j+p.j*17)*u,cy+dy*spread+fall*at*at,u*1.26,u*1.26);
          }
        }
        dot(g,sprites[p.style],x,y,(6+7*flicker)*p.radius*u,intensity);
      }
   }
   paint(g,f,opts,t,real,clock,lite,staticMode){
     g.save();g.translate(-f.D,0);g.globalCompositeOperation='lighter';
     const final=opts.scene==='n'&&clock.finale, big=final&&clock.delta>-16;
     if((opts.sky || final)&&(!clock.last||opts.scene!=='n')){
       const tempo=big?.54:opts.scene==='x'?3.15:1.75;
       const sec=final?-clock.delta:(staticMode?4.22:real);
       const epoch=Math.floor(sec/tempo);
       for(let i=epoch-(big?5:2);i<=epoch+1;i++){
         if(final&&i<0)continue;
         const id=((i%16384)+16384)%16384;
         const rnd=W.random(id*8831+12319),side=id%2;
         let x,y,rad;
         if(opts.scene==='x'){
           x=(side?.875+.06*rnd():.065+.069*rnd());y=.19+.22*rnd();rad=.135+.12*rnd();
         }else if(f.split){
           x=[.084,.61,.388,.925][id%4]+(rnd()-.5)*.058;
           y=.195+.24*rnd();rad=.165+.142*rnd();
         }else{
           x=side?.794+.104*rnd():.119+.101*rnd();
           y=.192+.225*rnd();rad=.178+.144*rnd();
         }
         if(f.portrait){x=side?.74:.21; y=side?.214:.59;rad=.198+.122*rnd()}
         const age=sec-i*tempo;
         this.launch(g,f,opts,age,x*f.W,y*f.H,rad*min(f.H,f.W*.8),id,id%13===3?3:id%3,lite,opts.scene==='x'?.83:1);
         if(!lite && (id%3===1 || big)&&opts.scene==='n')
           this.launch(g,f,opts,age-.32,(1-x)*f.W,(.27+.29*rnd())*f.H,rad*.69*min(f.H,f.W*.73),id+279,0,true,.82);
       }
     }
     this.taps=this.taps.filter(p=>t-p.t<3.2);
     for(let p of this.taps)this.launch(g,f,opts,t-p.t,p.x*f.W,p.y*f.H,.224*min(f.H,f.W*.79),p.id,p.id%5===1?3:p.id%3,lite,1);
     g.restore();
   }
 }
 Object.assign(W,{light,halo,dot,Fireworks,faded});
})(window.Winter);

