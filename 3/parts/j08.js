
/* A crossing lasts eight and a half seconds. Double displays use a common
   clock; independent taps never send a message outside the page. */
(function(W){
 'use strict';
 const {sin,cos,abs,exp,floor,pow,min,max,PI}=Math,tau=2*PI;
 const {clamp,halo,random,dot,faded}=W;
 const sat=t=>clamp(t,0,1),smooth=t=>(t=sat(t),t*t*(3-2*t));
 const bell=u=>exp(-u*u),fade=(x,a,b)=>smooth((x-a)/(b-a));
 const arrival=8.55;
 function skyway(f,age){
   const u=sat(age/arrival);
   const single=!f.split,phone=f.portrait,h=f.H,w=f.W;
   const begin=phone?.075*w:single?.067*w:.085*w;
   const finish=f.treeX,peak=f.treeY-.019*f.treeH;
   const turn=phone?-.082*bell((u-.73)/.225)*sin(PI*u):single?.049*bell((u-.573)/.239)*sin(PI*u):.006*sin(u*PI);
   const sx=begin+(finish-begin)*(u+.012*sin(tau*u)+turn);
   let sy;
   if(phone){
     sy=peak+(h*.714-peak)*(1-u)-.017*h*sin(u*PI);
   }else{
     const low=(single?.796:.788)*h;
     sy=peak+(low-peak)*(1-u*u)-h*(.048*sin(u*tau*1.61)+.032*sin(u*tau*2.35))*sin(PI*u);
     if(single)sy+=.048*h*bell((u-.389)/.153)+.028*h*bell((u-.49)/.112);
     else sy+=.043*h*bell((u-.32)/.164);
   }
   return [sx,sy];
 }
 function sparkle(g,x,y,d,col,angle,brightness){
   if(brightness<=.006||d<.3)return;
   g.save();g.globalAlpha=min(1,brightness);g.translate(x,y);g.rotate(angle);
   g.fillStyle=col;g.beginPath();
   for(let i=0;i<4;i++){
     g.moveTo(0,0);g.lineTo(-d*.114,0);g.quadraticCurveTo(-d*.017,-d*.12,0,-d);
     g.quadraticCurveTo(d*.017,-d*.12,d*.114,0);g.lineTo(0,0);g.rotate(PI/2);
   }
   g.fill();g.restore();
 }
 function sprinkles(){
   const rng=random(4217148),dust=[];
   for(let i=0;i<2450;i++)dust.push([rng(),rng(),rng(),rng(),rng(),rng(),rng(),rng()]);
   return dust;
 }
 class Dream{
   constructor(){
      this.dust=sprinkles();
      this.stag=typeof Path2D!=='undefined'?new W.Stag():null;
      this.brush=W.starPalettes.map(p=>[W.light(p[0],0),W.light(p[1],1),W.light(p[2],2),W.light(p[3],0)]);
      this.reset();
   }
   reset(){
     this.origin=null;this.pairedCue=null;this.marks=[];this.ringing=false;this.lastMark=null;this.initial=true;this.stroke=0;
   }
   cue(t){this.origin=t;this.initial=false;this.ringing=false}
   time(f,t,paused){
     if(this.origin==null)this.origin=t;
     if(paused&&this.initial)return 5.96;
     this.initial=false;
     if(f.dual&&this.pairedCue!=null&&t-this.pairedCue<22)return t-this.pairedCue;
     let age=f.dual?t%36:(t-this.origin)%36;
     if(age<0)age+=36;
     return age;
   }
   startInk(x,y,t){
     this.stroke=(this.stroke+1)%10000;
     this.lastMark=[x,y,t,this.stroke];
   }
   write(x,y,t){
     const last=this.lastMark;
     if(!last)return;
     const distance=Math.hypot(x-last[0],y-last[1]);
     if(distance<2)return;
     if(!this.marks.length||this.marks[this.marks.length-1][3]!==this.stroke)this.marks.push(last);
     const count=min(26,Math.ceil(distance/5));
     for(let i=1;i<=count;i++){
       const q=i/count;
       this.marks.push([last[0]+(x-last[0])*q,last[1]+(y-last[1])*q,t-(1-q)*min(.065,t-last[2]),this.stroke]);
     }
     if(this.marks.length>440)this.marks.splice(0,this.marks.length-440);
     this.lastMark=[x,y,t,this.stroke];
   }
   ink(g,f,p,t,c,lite){
     const points=this.marks;
     if(!points.length)return;
     let cut=0;
     while(cut<points.length&&t-points[cut][2]>1.72)cut++;
     if(cut)points.splice(0,cut);
     if(!points.length)return;
     const b=this.brush[c],u=min(3,max(.83,f.unit));
     g.save();g.globalCompositeOperation='lighter';
     g.lineCap='round';
     let prev;
     for(let i=0;i<points.length;i++){
       const a=points[i],age=max(0,t-a[2]),q=sat(age/1.72),bright=1-smooth(q);
       const x=a[0]+13*q*q*sin(a[1]*.01+q*2)*u,y=a[1]-q*q*24*u;
       if(prev&&prev[2]===a[3]){
         g.strokeStyle=p.pale;g.lineWidth=u*(.52+1.45*bright);
         g.globalAlpha=.82*bright;g.beginPath();g.moveTo(prev[0],prev[1]);g.lineTo(x,y);g.stroke();
       }
       prev=[x,y,a[3]];
       const id=(Math.round(a[0]*4+a[1]*10)+a[3]*31)>>>0;
       const d=this.dust[id%this.dust.length];
       if(!lite||i%2===0)dot(g,b[1],x,y,u*(23-6*q),.52*bright);
       const r=u*(3+30*q)*d[0];
       const sx=x+r*cos(d[2]*tau+q),sy=y+r*sin(d[2]*tau+q)-q*9;
       const amp=bright*(.53+.47*sin(d[4]*25+age*5));
       dot(g,b[id%6?3:2],sx,sy,u*(id%6?1.6+2.61*d[3]:12+16*d[3]),amp);
       if(id%11===2)sparkle(g,sx,sy,u*(3+6*d[5]),p.warm,age*1.7,amp);
     }
     const tip=points[points.length-1];
     dot(g,b[2],tip[0],tip[1],u*52,1-fade(t-tip[2],.04,.39));
     g.restore();
   }
   flight(g,f,p,age,c,lite){
     if(age<0||age>12.6)return;
     const {W:w,H:h,unit:unit,portrait:phone}=f;
     const u=sat(age/arrival),unitH=phone?min(w*1.04,h*.56):h;
     const head=skyway(f,age),[x,y]=head,b=this.brush[c],pal=W.starPalettes[c];
     const power=fade(age,0,.78)*(1-fade(age,8.64,11.94));
     if(power<.001)return;
     const curve=(time,stream,offset)=>{
       const [px,py]=skyway(f,time),v=sat(time/arrival),lag=sat((age-time)/3);
       let amplitude=(.009+.042*bell((v-.534)/.223))*sin(PI*sat(v*1.1))*(.58+.42*lag);
       const sway=sin(v*18.7+stream+age*.41)+.32*sin(v*31-3*stream-age*.29);
       return [px,py+unitH*(offset*.028+amplitude*sway+lag*.026*lag)];
     };
     const end=min(age,arrival),start=max(.006,age-4.32);
     const life=sat(1-(age-arrival)/3.32)*power;
     g.save();g.globalCompositeOperation='lighter';
     if(start<end&&life>.002){
       const samples=lite?48:100;
       const route=[];
       // Long silky filaments. All widths taper independently toward the tail.
       for(let j=0;j<(lite?3:7);j++){
         const coords=[];
         for(let i=0;i<=samples;i++){
           let q=i/samples,ct=start+(end-start)*q;
           let a=curve(ct,j*1.07,(j-2.5)*.177*(1-q*.72));
           coords.push(a);
         }
         if(j===0)route.push(...coords);
         let [x1,y1]=coords[0],[x2,y2]=coords[samples];
         const stroke=g.createLinearGradient(x1,y1,x2||x1+.1,y2);
         stroke.addColorStop(0,faded(p.gold,0));
         stroke.addColorStop(.39,faded(p.gold,.45));stroke.addColorStop(.78,p.warm);
         stroke.addColorStop(1,faded(p.pale,.26));
         g.strokeStyle=stroke;g.lineJoin='round';g.lineCap='round';
         g.beginPath();g.moveTo(x1,y1);
         for(let i=1;i<coords.length;i++)g.lineTo(...coords[i]);
         g.globalAlpha=life*(j===0?.83:j===1?.46:.26);
         g.lineWidth=max(.47,unitH*(j===0?.00185:j===1?.00151:.00097));g.stroke();
         if(j<3&&!lite){
           g.globalAlpha=life*.084;g.lineWidth=unitH*(.008+j*.001);g.stroke();
           g.globalAlpha=life*.032;g.lineWidth=unitH*.019;g.stroke();
         }
       }
       // Moving dust is tied to the time of emission; its tail fades from the
       // oldest end first. Precomputed samples keep this inexpensive in 2D.
       const count=lite?392:1116;
       for(let i=0;i<count;i++){
         const a=this.dust[i],span=4.32;
         const born=(floor(age/span-a[0])+a[0])*span;
         if(born<0||born>arrival)continue;
         const delay=age-born,decay=delay/span;
         const phase=sat((born-start)/(end-start))*samples,idx=min(samples-1,floor(phase)),k=phase-idx;
         const r=route[idx],next=route[idx+1];
         const spread=.012+.036*sin(born/arrival*PI)+decay*.054;
         const px=r[0]+k*(next[0]-r[0])+unitH*((a[1]-.5)*.023+delay*.007*(a[4]-.5));
         if(px<f.D-35||px>f.D+f.w+35)continue;
         const py=r[1]+k*(next[1]-r[1])+unitH*((a[2]+a[3]+a[4]-1.5)*spread+.033*decay*decay+.007*delay*sin(a[5]*6+age));
         const tw=.56+.44*cos(5.4*age+a[7]*51);
         const intensity=pow(1-decay,1.3)*(.37+tw*.94)*power;
         const size=(.00135+.00363*a[6])*unitH;
         dot(g,b[i%5?3:1],px,py,size*(i%5?1:4.6),intensity);
         if(!lite&&i%38===0)dot(g,b[2],px,py,size*(3+10*tw),intensity);
       }
       g.globalAlpha=1;
       if(!lite){
         for(let i=0;i<samples;i+=4){
           const [px,py]=route[i];
           dot(g,b[1],px,py,unitH*.18,.091*i/samples*life);
         }
       }
     }
     g.restore();
     const dissolve=phone?fade(age,6.51,7.43):fade(age,6.89,7.94);
     const phase=(age-5.91)*tau*.932;
     const size=(.64+.54*bell((u-.699)/.218))*(phone?.617:f.split?1.035:clamp(f.aspect*.47,.61,.86));
     const scale=unitH*size/1000;
     const jump=unitH*.016*cos(phase);
     const tilt=(-.035-.13*fade(u,.38,.73))-.056*sin(phase-.28);
     const opacity=fade(age,.2,1.26)*(1-dissolve);
     if(x+180*scale>f.D&&x-180*scale<f.D+f.w){
       if(this.stag&&opacity>.01)this.stag.paint(g,x,y-jump,scale,tilt,phase,opacity,c,lite);
       g.save();g.globalCompositeOperation='lighter';
       if(age>(phone?6.42:6.81)&&age<8.86){
         for(let i=0;i<(lite?110:340);i++){
           const a=this.dust[i],q=sat((age-(phone?6.42:6.81))*(phone?.73:.86)-a[1]*.48);
           const dx=(a[2]+a[3]-1)*.22,dy=(a[4]+a[5]-1)*.21;
           const off=(1-q)*(.54+dissolve*.79);
           const px=x+dx*off*unitH,py=y+(dy-.029)*off*unitH;
           dot(g,b[i%7?1:2],px,py,(.006+.025*a[6])*unitH,sin(q*PI)*.93);
         }
       }
       const flare=fade(age,6.9,7.83)*(1-fade(age,8.55,9.14));
       dot(g,b[2],x,y,unitH*.145,flare);
       if(age<4.6&&!phone){
         const a=power*.42*(1-fade(age,2.28,4.55));
         g.globalAlpha=1;halo(g,x,h*.886,.121*h,.34,p.gold,a);
         for(let i=0;i<65;i++){
           const b=this.dust[i],j=.1+b[4]*.43;
           g.globalAlpha=a*b[4]*(1-b[1]*.81);g.fillStyle=p.warm;
           g.fillRect(x+h*((b[2]-.5)*j*.21+.006*sin(5*age+b[0]*15)),h*(.853+.132*b[1]),h*(.003+.017*b[3]),max(.5,h*.0012));
         }
       }
       g.restore();
     }
   }
   finale(g,f,p,age,c,lite){
     const a=age-arrival;
     if(a<-.27||a>3.69)return;
     const {treeX:x,treeH:h}=f, y=f.treeY-.019*h, b=this.brush[c];
     g.save();g.globalCompositeOperation='lighter';
     const flash=bell((a-.235)/.39);
     halo(g,x,y,h*.344,.81,p.warm,flash*.43);
     halo(g,x,y,h*.61,.012,p.gold,flash*.66);
     if(a>0){
        for(let i=0;i<(lite?94:254);i++){
           const m=this.dust[i+245],s=a/(1.28+2.31*m[3]);
           if(s>1)continue;
           const angle=m[1]*tau,dist=(1-exp(-a*2.95))*h*(.06+pow(m[2],1.5)*.383);
           const dx=dist*cos(angle),dy=dist*sin(angle)*.89+h*(.14*a*a*m[4]+.042*a);
           const brightness=(1-s)*(.54+.46*cos(a*8+m[6]*12));
           dot(g,b[i%4?1:2],x+dx,y+dy,h*(.011+.035*m[0]),brightness);
           if(i%19===0)sparkle(g,x+dx,y+dy,h*.014*brightness,p.pale,angle+.61*a,brightness);
        }
     }
     g.restore();
   }
 }
 W.Dream=Dream;W.sparkle=sparkle;
})(window.Winter);

