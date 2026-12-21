
/* A humpback made of suspended light. The backbone travels as a vertical
   wave from the shoulder into the peduncle. The tail and both flippers
   share the body's local coordinate frames. No bitmap distortion. */
(function(W){
'use strict';
const A=W.After,{s,sat,mix,light,line,dot,spark,gleam,seeds,alpha}=A;
const {PI,sin,cos,sqrt,pow,min,max,exp,abs}=Math,tau=2*PI;
const frost='#b8ddff',ivory='#fff3d6',pink='#ffad70',violet='#a9bdff';
const sections=[
 [0,-.015,.002,.002],[.016,-.016,.026,.05],[.066,-.012,.055,.091],
 [.14,.002,.079,.108],[.245,.014,.098,.121],[.325,.017,.105,.116],
 [.414,.018,.098,.097],[.52,.017,.081,.074],[.63,.005,.060,.052],
 [.74,-.016,.04,.032],[.846,-.035,.023,.02],[.918,-.041,.012,.017],[1,-.04,.002,.003]
];
function section(u){
 let i=1;while(i<sections.length-1&&sections[i][0]<u)i++;
 const a=sections[i-1],b=sections[i],k=(u-a[0])/(b[0]-a[0]);
 return [mix(a[1],b[1],k),mix(a[2],b[2],k),mix(a[3],b[3],k)]
}
const dims=Array.from({length:321},(_,i)=>section(i/320));
const random=W.random(2739591),body=[],fins=[],tail=[];
for(let i=0;i<12500;i++)body.push([Math.round(pow(random(),1.34)*293),tau*random(),random(),random(),random()]);
for(let i=0;i<2900;i++)fins.push([random(),random()*2-1,random(),random()]);
for(let i=0;i<2800;i++)tail.push([random()*2-1,random(),random(),random()]);
A.swimmer=(a,g,age,opacity)=>{
 if(opacity<.001)return;
 const f=a.f,{W:w,H:h,portrait:m}=f,lite=a.lite;
 const u=s(.86,6.43,age),fall=s(4.872,6.16,age),beat=age*2.14;
 const yaw=-.44+.91*u+.14*sin(beat*.5),roll=.11+.36*sin(beat*.54-.3);
 const dst=A.fit(f,'argent'),k=dst.sw/2172;
 const cx=m?w*(.63-.13*u):mix(w*.842,dst.X(528),u);
 const cy=m?h*(.737-.218*sin(PI*u)-.064*u):mix(h*.541,dst.Y(352),u)-.111*h*sin(PI*u);
 const L=m?min(w*.864,h*.63):min(w*.462,h*1.46);
 const length=mix(.52,1,Math.pow(Math.sin(PI*u*.71),.79))*L;
 const co=cos(roll),si=sin(roll),ca=cos(yaw),sa=sin(yaw),amp=.57+.43*sin(u*PI);
 const chain=new Array(321),bones=new Float32Array(321);
 const glide=.088*cos(u*PI)-.093*sin(beat*.52);
 for(let i=0;i<=320;i++){
   const r=i/320;
   bones[i]=dims[i][0]+glide*(r-.4)+amp*(.021+.148*r*r)*sin(beat-4.92*r)
 }
 for(let i=0;i<=320;i++){
   const r=i/320,dy=160*(bones[min(i+1,320)]-bones[max(i-1,0)]),coef=1/sqrt(1+dy*dy);
   const sw=.023*sin(beat*.5-3*r)*r*r;
   chain[i]=[r-.46,bones[i],sw,coef,dy*coef]
 }
 function proj(i,y,z,extraX=0,extraY=0){
   const [u,v,w0,c,d]=chain[i];
   const xx=u-y*d+extraX,yy=v+c*y+extraY,zz=z+w0;
   const ey=yy*co+si*zz,ez=zz*co-yy*si,hz=ez*ca+xx*sa,persp=3.2/(3.2-hz);
   return [cx+length*persp*(xx*ca-sa*ez),cy+length*persp*ey,hz]
 }
 function trunk(i,phi){
   const a=dims[i];return proj(i,a[1]*sin(phi),a[2]*cos(phi))
 }
 function fluke(d,v){
   const b=abs(d),t=b*b;
   const u=.858+.127*t+.03*b+.108*v*(1-b**1.58)+.022*(1-Math.exp(-24*b))*(1-b);
   const cf=cos(beat-4.92);
   const bank=.51+.112*sin(beat*.776)-roll*.433;
   return proj(Math.min(320,Math.round(u*320)),.029*t*sin(beat-4.9)*b-.017*sin(PI*v)*(1-b)+.216*d*sin(bank),d*.236*cos(bank),0,d*.037*cf)
 }
 function paddle(r,v,j){
   const wing=.32*sin(beat*.73-1.2*r)+.12*j,span=.028*(1-r)+.044*sin(PI*r)**.72;
   const y=.036+r*(.153+.113*wing)+.046*sin(PI*r);
   const xt=.346*r+.022*sin(PI*r),z=j*(.091+r*.247+.014*sin(PI*r));
   return proj(99,y+v*span*.63,z+v*span*.36,xt-v*span,0)
 }
 const size=length/992;
 function bead(P,r,col,k){
    if(P[0]<f.D-40||P[0]>f.D+f.w+40||k<.023)return;
    const a=min(1,k*(.82+.5*P[2]));
    const radius=max(.31,r*size*(lite?1.22:1));
    if(radius>.51&&r>2.1)dot(g,P[0],P[1],radius*2.1,col,a);
    else spark(g,P[0],P[1],radius,col,a)
 }
 function thread(n,where,col,width,power){
   const out=[];for(let i=0;i<=n;i++)out.push(where(i/n).slice(0,2));
   line(g,out,width*size,col,power)
 }
 function wing(j){
    const count=lite?487:2048;
    for(let i=0;i<count;i++){
      const [r,v,b,h]=fins[i],z=paddle(r,v,j);
      bead(z,.41+b*1.25,v>.64?pink:frost,(.16+.5*h)*(.68+.32*cos(beat+h*18)))
    }
    for(let v of [-1,-.85,.85,1])thread(54,r=>paddle(r,v,j),v<0?frost:ivory,1.24,v===1?.82:.45)
 }
 alpha(g,opacity,()=>{
   light(g,()=>{
     dot(g,cx,cy,length*.476,violet,.184,.41);
     dot(g,cx-length*.187,cy+length*.064,length*.227,pink,.22,.52);
     dot(g,cx+length*.28,cy,length*.42,frost,.09,.46);
     alpha(g,.52,()=>wing(-1));
     for(let i=0,n=lite?740:2650;i<n;i++){
       const [v,b,c,d]=tail[i];bead(fluke(v,b),.47+1.31*c,b>.77?pink:frost,.16+.57*d)
     }
     for(const v of [0,.03,.42,.75,.94,1])thread(58,r=>fluke(2*r-1,v),v>.5?ivory:frost,1.11,v===1?.87:.52);
     const n=lite?3310:11660;
     for(let i=0;i<n;i++){
       const [j,phi,z,q,d]=body[i],front=cos(phi),down=sin(phi);
       let P=trunk(j,phi),flick=sin(beat+39*d+.063*j),rim=1-Math.abs(front);
       let v=(.1+.47*rim+.25*flick*flick)*(.59+.41*q)*(front>0?1:.48);
       const spread=fall*fall*(.069+.292*d)+.12*(1-s(1.01,2.38,age))*d;
       if(spread){P[0]+=length*spread*(z-.5);P[1]+=length*spread*(q-.69)}
       if(i%325===0)gleam(g,P[0],P[1],size*(2+9*q),ivory,v,.1);
       else bead(P,.38+z*1.33+(i%14===0?1:0),down>.42?d>.28?pink:ivory:z>.34?frost:violet,v)
     }
     for(const phi of [-1.571,-1.33,-1.113,-.93,.34,.64,1.28,1.54]){
       thread(98,r=>trunk(Math.round(294*r),phi),phi>0?pink:frost,1.26,(abs(phi)>1.48?.91:.23)*(1-fall))
     }
     // Distinct ventral grooves and rostral edge.
     for(let i=0;i<14;i++){
       const phi=.342+i*.099;
       thread(65,u=>trunk(Math.round(1+(157-i*2)*u),phi-.218*(1-u)**2),i%3?pink:ivory,.85,.52)
     }
     thread(44,u=>trunk(Math.round(2+67*u),.018+.17*u*u),ivory,1.97,.88);
     for(let i=0;i<19;i++)bead(trunk(7+i*3,-.18+.07*sin(i*3)),1.93,ivory,.97);
     for(let i=0;i<6;i++)thread(26,u=>{const v=202+Math.round(31*u);return proj(v,-dims[v][1]-.032*sin(PI*u)*pow(u,.6)*(1-.18*i),0,.017*u,0)},frost,.8,.44);
     const eye=trunk(72,.123);
     dot(g,eye[0],eye[1],.027*length,pink,.88);
     gleam(g,eye[0],eye[1],.009*length,ivory,1);
     wing(1);
     for(let i=0,n=lite?277:847;i<n;i++){
       const [r,v,b,ph,z,off]=seeds[i+510],t0=(age*.22+off)%1;
       const pt=fluke(v*2-1,ph);
       const x=pt[0]+t0*length*.617,y=pt[1]+length*t0*(.177*sin(beat-ph*2-9*t0)+.227*(b-.5));
       const power=(1-t0)**2*(.41+.56*sin(beat*1.5+z*11)**2);
       if(i%37===0)gleam(g,x,y,size*8,ivory,power);
       else if(i%5===0)dot(g,x,y,size*(3+5*b),frost,power);
       else spark(g,x,y,size*(.5+1.14*z),i%3?frost:ivory,power)
     }
   })
 })
}
})(window.Winter);

