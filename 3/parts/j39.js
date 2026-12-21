
/* Plush travel companion. Pose indices are orthographic projections of the
   same 3D textile model. The eyes, shoulder sockets, hands, hip and shoes
   follow its continuous local frame. Timestamp-based, with no simulation
   to warm up when the other dashboard appears partway through a shot. */
(function(W){
'use strict';
const {min,max,sqrt,cos,sin,PI,abs,exp,floor,round}=Math,rad=PI/180;
const {s,cycle,sat,dot,light,mix,gleam,line,alpha}=W.After;
const tau=PI*2,cell=224,pow2=x=>x*x;
const paths=['./assets/sprout-pine.webp','./assets/sprout-sun.webp'];
const images=[];
function load(style,ready){
  const key=style===1?1:0;
  if(!images[key]){
    const img=images[key]=new Image();img.decoding='async';
    img.onload=()=>{img.loaded=true;if(ready)ready(key)};
    img.onerror=()=>{img.failed=true;if(ready)ready(key)};
    img.src=paths[key];
  }
  return images[key]
}
function tile(g,img,i,x,y){
  g.drawImage(img,i%10*cell,floor(i/10)*cell,cell,cell,x-112,y-(i<70?134:112),cell,cell);
}
function projection(yaw,pitch){
 const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch);
 return (x,y,z)=>[a*x+b*z,-(y*c+(z*a-x*b)*d)]
}
function pupil(g,draw,p,t,sign){
 const x=sign*21.9,y=2.57,z=68;
 const [px,py]=draw(x,y,z);
 const [fx,fy]=draw(x+1,y,z-x*.0134);
 const blink=p.blink,glint=p.glint,heart=p.heart;
 g.save();g.translate(px,py);g.transform(fx-px,fy-py,0,.874*cos(p.pitch*rad),0,0);
 if(sign<0){
   const e=1-blink;
   g.translate(0,1.8*blink);
   g.beginPath();
   g.moveTo(-9.1,6.4*e);g.bezierCurveTo(-9,17.9*e+1,-1.4,17.2*e+1,0,17.2*e+1);
   g.bezierCurveTo(7.1,17.2*e+1,9.2,11.5*e+1,9.2,6*e);
   g.lineTo(9.2,-5.9*e);
   g.bezierCurveTo(9.2,-18.5*e-1,1.5,-17.2*e-1,0,-17.2*e-1);
   g.bezierCurveTo(-7,-17.2*e-1,-9.1,-11.9*e-1,-9.1,-5.9*e);g.closePath();
   const col=g.createLinearGradient(-6,-13,6,16);col.addColorStop(0,'#17181d');col.addColorStop(.69,'#14141c');col.addColorStop(1,'#38303a');
   g.fillStyle=col;g.strokeStyle='#27232a';g.lineWidth=1.91;g.fill();g.stroke();
   if(e>.13)alpha(g,e,()=>{
     const ex=-2.5+p.gaze*1.45,ey=(-7-p.up*2)*e;
     if(heart>.24){
       g.save();g.translate(-.6,-2);g.scale(.86,.86);
       g.fillStyle='#ffcfbe';g.beginPath();g.moveTo(0,6);g.bezierCurveTo(-13,-3,-5,-11,0,-5);g.bezierCurveTo(5,-11,13,-3,0,6);g.fill();g.restore();
     }else{
       g.fillStyle='rgba(255,247,221,.87)';g.beginPath();g.arc(ex,ey,1.83+.63*glint,0,tau);g.fill();
       if(glint>.02)gleam(g,ex,ey,5.3,'#fff1bd',glint);
     }
     dot(g,1,8*e,9,p.tint,.24+.47*glint,.68);
   });
 }else{
   g.lineWidth=10.3;g.strokeStyle='#17161d';g.lineJoin=g.lineCap='round';
   g.beginPath();g.moveTo(8,-10.9+blink*6);g.lineTo(-5.5,-.48);g.lineTo(7.75,10.4-blink*4.85);g.stroke();
 }
 g.restore()
}
function limb(angle,side,shoulder,fold){
 const h=angle*rad,c=cos(h),v=sin(h),[sx,sy]=shoulder;
 const d=1-fold*.159;
 return {sx,sy,h,d,x:sx+side*v*65*d,y:sy-c*65*d,side}
}
function reach(p,side){
  const turn=sin(p.yaw*rad),near=turn*side<0;
  const point=projection(p.yaw*rad,p.pitch*rad);
  const shoulder=point(60.2*side,-2,7);
  const q=sat(p.fold);
  const angle=mix(81-p.lift[side>0?1:0]*62+(near?4:0),133,s(0,.34,q));
  const pose=limb(angle,side,shoulder,min(1,q*1.5));
  // Shoulders are set back in the cotton. On folding, the elbow comes
  // towards the camera before it swings in over the lower edge of the belt.
  const bend=s(.33,1,q),curl=s(.19,.72,q);
  pose.near=near;
  pose.q=q;pose.curl=curl;
  pose.x=mix(pose.x,12*side+turn*48,bend);
  pose.y=mix(pose.y,41+side*turn*3,bend);
  pose.bx=mix(pose.sx,72*side+turn*6,curl);
  pose.by=mix(pose.sy,12+side*2*turn,curl);
  pose.cx=mix(pose.sx+33*side,71*side+turn*35,bend);
  pose.cy=mix(pose.sy+27,54,bend);
  return pose
}
function sleeves(g,m){
  g.save();g.lineCap='round';
  g.shadowColor='#572e1d6e';g.shadowOffsetY=1.4;g.shadowBlur=3.1;
  function draw(dx,dy,col,width){
    g.beginPath();g.moveTo(m.bx+dx,m.by+dy);g.quadraticCurveTo(m.cx+dx,m.cy+dy,m.x+dx,m.y+dy);
    g.lineWidth=width;g.strokeStyle=col;g.stroke()
  }
  draw(0,0,'#71452f',20);
  g.shadowColor='transparent';
  for(let i=-8;i<=8;i+=2){
    const v=Math.max(0,1-((i+2)/11)**2);
    draw(-m.side*i*.855,i*.86,'rgb('+round(134+54*v)+','+round(88+46*v)+','+round(62+32*v)+')',1.68)
  }
  const u=m.x+(m.cx-m.x)*.41,w=m.y+(m.cy-m.y)*.42;
  g.beginPath();g.moveTo(u,w);g.lineTo(u-m.side*2.86,w-10.9);g.lineWidth=9.78;g.strokeStyle='#ab7453';g.stroke();
  g.restore();
}
function hand(g,img,m){
 g.save();g.translate(m.sx,m.sy);g.scale(m.side,1);g.rotate(m.h);g.scale(-1,m.d);
 tile(g,img,70,0,0);g.restore()
}
function legs(g,img,p){
 for(let j=0;j<2;j++){
   const k=(p.yaw<0?-1:1)*(j?-1:1);
   const sx=k*23+sin(rad*p.yaw)*18,sy=54+p.seat*2;
   const thigh=(k*6+p.yaw*.23+k*p.kick*13+p.swing*(j?1:-1))*rad;
   const leg=1-.225*p.seat;
   g.save();g.translate(sx,sy);g.rotate(-thigh);g.save();g.scale(k,-leg);
   tile(g,img,71,0,0);g.restore();
   g.translate(0,49*leg);g.rotate(-.32*thigh);g.scale(p.yaw>0?1:-1,1);
   tile(g,img,72+min(3,round(abs(p.yaw)/11)),0,0);g.restore()
 }
}
function pose(g,img,p){
 const left=reach(p,-1),right=reach(p,1),far=left.near?right:left,near=left.near?left:right;
 const yaw=p.yaw*rad,pitch=p.pitch*rad;
 const project=projection(yaw,pitch);
 g.save();g.translate(p.dx,p.dy);g.rotate(p.lean);
 g.imageSmoothingEnabled=true;
 if(p.shoes)legs(g,img,p);
 if(p.fold<.53){hand(g,img,far);hand(g,img,near)}
 // Two neighbouring view directions at fractional pitch and yaw. The two
 // samples are rigid 3D poses; never stretch a single view to fake a turn.
 const ax=min(9,abs(p.yaw)/4),ay=W.clamp((p.pitch+8)/5,0,6);
 const x=round(ax),y=round(ay),h=abs(ax-x),v=abs(ay-y);
 g.save();if(p.yaw>0)g.scale(-1,1);
 tile(g,img,x+y*10,0,0);
 if(!p.lite){
   if(h>.025)alpha(g,h,()=>tile(g,img,x+Math.sign(ax-x)+10*y,0,0));
   if(v>.025)alpha(g,v,()=>tile(g,img,x+10*(y+Math.sign(ay-y)),0,0));
 }
 g.restore();
 pupil(g,project,p,p.time,-1);pupil(g,project,p,p.time,1);
 // The embroidered star, eye and fingertips all catch light from the scene.
 light(g,()=>{
   const [x,y]=project((p.yaw>0?-1:1)*22,29,80);
   if(!p.style){
     dot(g,x,y,22,'#ffbe5e',.38+p.glint*.55);
     gleam(g,x,y,7.6,'#fff8d4',p.glint);
   }
   dot(g,-53*p.dir,-20,102,'#6fc9ff',.198);
   dot(g,72*p.dir,-16,90,p.tint,.26+.16*p.glint);
 });
 if(p.fold>.22)alpha(g,s(.22,.49,p.fold),()=>{sleeves(g,far);sleeves(g,near)});
 g.restore()
}
function still(style=0){
 return {style,time:0,dx:0,dy:0,lean:0,dir:-1,pitch:2,yaw:-5,blink:0,glint:.49,heart:0,tint:'#ffdc91',up:0,gaze:0,
   seat:0,lift:[.5,.5],fold:0,shoes:true,swing:0,kick:0,lite:false}
}
function icon(canvas,style,sec=0){
 const img=images[style];if(!img?.loaded)return;
 const d=canvas.width,g=canvas.getContext('2d');
 g.clearRect(0,0,d,d);g.save();g.translate(d*.5,d*.58);g.scale(d/237,d/237);
 const t=cycle(sec,240);
 pose(g,img,{...still(style),shoes:false,lean:-.075+.076*sin(t*1.95),yaw:-6+4*sin(t*1.36),pitch:5+4*sin(t*1.16),
   blink:exp(-pow2((cycle(t,4.1)-1.65)/.132)),lift:[.25+.18*cos(t*1.59),.66+.26*sin(t*5.6)]});g.restore()
}
W.Sprout={load,pose,still,icon,projection,reach};
})(window.Winter);

