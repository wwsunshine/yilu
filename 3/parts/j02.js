
/* Winter light show. All positions live in the same full panorama, also on
   separate displays. One stable destination per fir particle, no frame RNG. */
(function(W){
 'use strict';
 const {sin,cos,PI,abs,min,max,sqrt,pow,exp}=Math,tau=PI*2;
 const unit=x=>min(1,max(0,x));
 const step=(a,b,x)=>{x=unit((x-a)/(b-a));return x*x*(3-2*x)};
 const bell=x=>exp(-x*x);
 const settings={start:8.85,finish:12.75};
 // Sample by horizontal chords. Correct for chord length so the cleft and
 // the point don't gather a solid blob of particles. The depth follows
 // the cross-section of each of the rounded lobes.
 function targets(n){
   const rnd=W.random(9101202),data=new Float32Array(8*n);
   const y=t=>-(13*cos(t)-5*cos(t*2)-2*cos(t*3)-cos(t*4))/16-.16;
   for(let i=0;i<n;i++){
     let u,x,near,far;
     const rim=rnd()<.098;
     if(rim){
       const t=rnd()*tau;
       x=sin(t)**3;near=far=y(t);
     }else{
       do{
         x=2*rnd()-1;u=Math.asin(Math.cbrt(abs(x)));near=y(u);far=y(PI-u);
       }while(rnd()*1.79>far-near);
     }
     const phi=rnd()*tau;
     const radius=rnd()<.43?.94+.06*rnd():sqrt(rnd());
     const yy=(near+far)*.5+(far-near)*.5*radius*cos(phi);
     const z=radius*sin(phi)*sqrt(max(.0,(far-near)*.62))*(.36+.16*abs(x));
     const fuzz=rim?.028:.014;
     const idx=i*8;
     data[idx]=x*.5+(rnd()+rnd()-1)*fuzz;
     data[idx+1]=yy*.5+(rnd()+rnd()-1)*fuzz;
     data[idx+2]=z*.5;
     data[idx+3]=rim?1:radius*.58;
     // A mixture of pinpoints in deep space and a nearer layer of fireflies.
     data[idx+4]=rnd()*1.16-.08;data[idx+5]=rnd()*1.22-.11;
     data[idx+6]=rnd();data[idx+7]=rnd();
   }
   return data
 }
 function state(age,t,options){
   const phase=t%3200;
   const ready=age>=-.5&&age<=settings.finish;
   const a=ready?age:-2;
   const open=step(.05,1.96,a)*(1-step(9.35,12.37,a));
   const fly=step(.3,1.86,a)*(1-step(9.66,12.44,a));
   const galaxy=step(5.08,7.05,a)*(1-step(9.50,12.21,a));
   const heart=step(1.08,1.98,a)*(1-step(5.12,6.82,a));
   const beat=pow(max(0,cos(phase*tau/1.52)),12)+.47*pow(max(0,cos(phase*tau/1.52-1.22)),16);
   const scale=.948+.021*cos(phase*2.2)+beat*.056;
   const yaw=.36*sin(phase*1.13)+.075;
   const tilt=.085*cos(phase*1.56);
   const rise=-.031+.013*sin(phase*1.7);
   const grounded=1-step(.08,.64,a)+step(11.52,12.43,a);
   const flash=bell((a-.18)/.25)+bell((a-12.16)/.24);
   return {a,t:phase,open,fly,galaxy,heart,beat,scale,yaw,tilt,rise,grounded,flash,active:ready,options};
 }
 class Clock{
   constructor(){this.reset()}
   reset(){this.start=null;this.prev=-4;this.own=false;this.skip=null}
   cue(t){this.start=t+.24;this.own=true;this.skip=null}
   time(f,t,age,o,paused){
     if(this.start!==null){
       const q=t-this.start;
       if(q<=settings.finish&&q>=-1)return q;
       this.start=null;this.own=false;this.skip=t-age;
     }
     if(o.shape===1)return -4;
     if(o.shape===2)return 3.5;
     if(o.shape===3)return 8.41;
     if(this.skip!=null&&abs(t-age-this.skip)<.1)return -4;
     if(paused&&this.prev===-4)return -4;
     return age-settings.start;
   }
 }
 W.Wish={state,targets,settings,Clock,unit,step,bell};
})(window.Winter);

(function(W){
 'use strict';
 const {min,max,sin,cos,pow}=Math,{step}=W.Wish;
 // Canvas 2D build for browsers without WebGL. It visits the same buffers,
 // sampling fewer very small points, instead of swapping to a still picture.
 W.Wish.software=function(g,points,extra,n,art,az,lite,f,s,atlas){
   const {a,t}=art,ca=cos(az),sa=sin(az),cy=cos(art.yaw),sy=sin(art.yaw);
   const farX=(f.treeX/s.user),farY=(f.treeY/s.user+.5),W0=f.W/s.user,H0=f.H/s.user;
   const count=n*8;
   for(let i=0;i<count;i+=8){
     const k=points[i+4],h=points[i+1],seed=extra[i+7],rnd=extra[i+6];
     if(k<2&&i%(lite?56:24))continue;
     if(k>=5&&(i/8)%(lite?11:7))continue;
     const p=step(0,1.27,a-h*.48-seed*.22),k2=step(0,1.68,a-4.98-h*.37-.27*seed);
     const b=step(0,2.06,a-9.35-h*.48-.4*seed),open=p*(1-b);
     const phase=seed*Math.PI*2,rx=cos(phase),ry=sin(phase);
     let x=points[i]*ca-points[i+2]*sa,z=points[i]*sa+points[i+2]*ca;
     const lens=1/(1-.24*z),ox=x*lens,oy=(h-.5)*lens+.111*z;
     const hx=cy*extra[i]-sy*extra[i+2],hz=sy*extra[i]+cy*extra[i+2];
     const size=art.scale/(1-hz*.37),sx=hx*size+.004*sin(phase+t*.76),sy0=(extra[i+1]+hz*art.tilt)*size+art.rise+.004*cos(t*1.22+phase);
     const wide=4*k2*(1-k2),tail=4*b*(1-b),swell=4*p*(1-p);
     const phi=(1-p)*1.3*seed+wide*(seed-.5)*1.7,r=cos(phi),q=sin(phi);
     const zoom=.78+.64*rnd*rnd+.061*sin(phase+t*.58)+.4*step(6.4,10.45,a)*rnd,depth=rnd*rnd;
     const dx=(.5+(extra[i+4]-.5)*zoom)*W0-farX+(.049+.108*depth)*cos(.49*t+phase);
     const dy=(.5+(extra[i+5]-.5)*zoom)*H0-farY+(.039+.13*depth)*sin(.64*t+phase);
     const ex=(ox*(1-p)+(r*sx-q*sy0)*p+swell*(.034+.28*rnd)*rx)*(1-k2)+k2*dx+wide*.18*rx;
     const ey=(oy*(1-p)+(q*sx+r*sy0)*p+swell*(.034+.28*rnd)*ry)*(1-k2)+k2*dy+wide*.18*ry;
     let px=s.cx+s.actual*(ex*(1-b)+ox*b+tail*(.029+seed*.324)*cos(phase+b*2.37));
     let py=s.cy+s.actual*(ey*(1-b)+oy*b+tail*(.029+seed*.324)*sin(phase+b*2.37));
     if(px<-36||py<-36||px>g.canvas.width+36||py>g.canvas.height+36)continue;
     // The same samples and lighting as the quiet tree avoid a pop when
     // a low-power browser enters or leaves the show.
     const side=z/(.025+h*.39),twinkle=.8+.19*sin(t*1.67+points[i+7]*3.7);
     const wave=s.wave,crest=max(0,1-Math.abs(h-wave)*8);
     const strength=1+.56*crest,texture=k>=5;
     const shimmer=.54+.46*sin(t*1.52+points[i+7]*3.7);
     const flash=max(0,1-Math.abs(h-wave)*10);
     const visible=texture?side<-.47&&Math.abs(x)<.02+.35*h?0:1:side<-.56&&k>=2?0:1;
     let a0=points[i+6]*visible*(texture?(.31+.62*shimmer)*(k===5?.72:1.02)*(1+.63*flash):
        max(.28,min(1,.68+.75*side))*twinkle*strength*(k===1?1.24:1));
     let sh=points[i+5],kind=texture?(k===7?2:0):k;
     let d=points[i+3]*lens*(texture?(1.23+.61*shimmer+.5*flash):
       (k<2?(lite?2.12:1.54):.94)*(k===4?twinkle:1)*strength);
     if(texture){
       px+=s.actual*ox*(1-open)*.072*flash;
       py+=s.actual*(1-open)*.004*flash;
     }
     if(open>.02){
       const pulse=sin(phase+t*(1+seed)),glow=max(0,pulse)**10;
       const star=rnd>.98;
       sh=k2>.55?seed>.62?4:rnd>.31?2:6:seed<.17?2:seed>.81?6:extra[i+1]>.012?3:4;
       if(open>.19)kind=star?2:0;
       d=d*(1-open)+open*(star?15+8*glow:1.92+1.42*seed+2.65*rnd**4+1.01*glow);
       a0=a0*(1-open)+open*(.63+.23*pulse+.38*glow)*((1-k2)*(.55+hz+.14*extra[i+3])+k2*(.23+.71*depth));
     }
     d=max(texture?1.1:1,d*(s.actual/570)*(1+open*(lite?.28:.03)));
     g.globalAlpha=min(1,max(0,a0));g.drawImage(atlas[sh][kind],px-d/2,py-d/2,d,d);
   }
 };
})(window.Winter);

