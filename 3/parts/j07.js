
/* The stag is drawn in profile from joint chains, tapered legs and an
   articulated head. Distant and near legs lead the stride at different times.
   All coordinates are original and use the withers as the motion reference. */
(function(W){
 'use strict';
 const {cos,sin,min,max,pow,exp,atan2,hypot,PI}=Math;
 const tau=PI*2,{random,clamp,dot,halo,faded}=W;
 const swatches=[
    ['#c66a20','#fcb84c','#ffe69c','#ffffed'],
    ['#588dff','#92eaff','#d4ffff','#f8ffff'],
    ['#fc5484','#ffad91','#ffe2cb','#fff8f0']
 ];
 const segment=(p,l,ang)=>[p[0]+sin(ang)*l,p[1]+cos(ang)*l];
 const shape=(g,d,fill,line,thick,alpha=1)=>{
   const p=typeof d==='string'?new Path2D(d):d;
   g.globalAlpha=alpha;
   if(fill){g.fillStyle=fill;g.fill(p)}
   if(line){g.lineWidth=thick;g.strokeStyle=line;g.stroke(p)}
   g.globalAlpha=1;
 };
 const stream=(g,col,width,d,a)=>shape(g,d,null,col,width,a);
 const ellipse=(g,x,y,rx,ry,r,col,a)=>{
    g.globalAlpha=a;g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,r,0,tau);g.fill();g.globalAlpha=1;
 };
 const paint=(g,p,x1,y1,x2,y2)=>{
   const s=g.createLinearGradient(x1,y1,x2,y2);
   for(let i=0;i<p.length;i++)s.addColorStop(i/(p.length-1),p[i]);
   return s;
 };
 function leg(g,p,base,angles,lengths,widths,near){
   let pts=[base];
   for(let j=0;j<angles.length;j++)pts.push(segment(pts[j],lengths[j],angles[j]));
   let side=(dir)=>{
     let upper=[];
     for(let i=0;i<pts.length;i++){
       const prev=i===0?0:i-1,next=min(i,angles.length-1);
       const ang=(angles[prev]+angles[next])*.5,d=widths[i]*dir;
       upper.push([pts[i][0]+cos(ang)*d,pts[i][1]-sin(ang)*d]);
     }
     return upper;
   };
   let edge=side(1),other=side(-1);
   const foot=pts[pts.length-1],tip=segment(foot,9,angles[angles.length-1]);
   const path=new Path2D();
   function contour(side){
      for(let i=1;i<side.length;i++){
         let [x,y]=side[i],last=side[i-1],k=i===1?.38:.17;
         path.quadraticCurveTo(last[0]*k+x*(1-k),last[1]*k+y*(1-k),x,y);
      }
   }
   path.moveTo(...edge[0]);contour(edge);path.lineTo(...tip);path.lineTo(...other[other.length-1]);contour(other.reverse());path.closePath();
   const shining=paint(g,[p[0],p[1],p[1],p[2]],base[0],base[1],foot[0],foot[1]);
   shape(g,path,shining,near?p[3]:p[2],near?1.25:.88,near?.96:.70);
   for(let i=1;i<pts.length-1;i++){
     let [x,y]=pts[i];
     ellipse(g,x,y,widths[i]*1.07,widths[i]*1.16,-angles[i],p[2],near?.87:.61);
   }
   stream(g,p[3],1.25,'M'+pts.slice(-3).join(' L')+' L'+tip,near?.93:.52);
   return tip;
 }
 function limbs(g,p,t,near){
   const a=t+(near?.33:-.80),sp=cos(a),up=sin(a);
   // Hips, stifles, hocks and rear fetlocks. The trailing foot folds below
   // the body as the hind knee comes forward.
   const rear=leg(g,p,[near?-42:-39,near?-2:-4],[
     -.08-.54*sp+.16*up,
     -1.049-.33*sp+.23*up,
     -.49-.95*sp-.32*up,
     -.85-.54*sp-.26*up
   ],[25,29,34,9],[12.5,7.7,3.4,2.29,3.18],near);
   const reach=cos(a+.12),lift=sin(a+.12);
   const front=leg(g,p,[near?33:37,near?-1:-6],[
     .034+.51*reach-.18*lift,
     .844+.74*reach-.24*lift,
     -.184+1.127*reach-.46*lift,
     -.495+1.31*reach-.34*lift
   ],[18,30,28,10],[9,5.5,3.3,2.28,3.12],near);
   return [rear,front];
 }
 const torso='M-65 -10 C-62 -24 -50 -29 -36 -27 C-14 -23 9 -25 25 -31 C40 -37 49 -58 64 -74 L80 -65 C70 -56 64 -38 62 -21 C60 -2 50 13 37 16 C19 20 7 17 -9 14 C-25 9 -29 10 -38 13 C-50 21 -70 10 -65 -10Z';
 const throat='M61 -66 C56 -54 44 -33 28 -27 C43 -29 51 -33 57 -41 C49 -22 47 -13 56 -6 C61 -17 70 -53 80 -64Z';
 const antlers=[
  [3.05,'M-6 -7 C-13 -17 -22 -26 -34 -28 C-53 -32 -65 -39 -72 -57'],
  [2.05,'M-13 -16 C-19 -30 -13 -36 -19 -48'],
  [1.3,'M-15 -35 Q-9 -35 -7 -44'],
  [1.88,'M-29 -26 C-40 -34 -34 -47 -42 -60'],
  [1.24,'M-37 -44 Q-29 -48 -31 -57'],
  [1.97,'M-44 -31 Q-56 -37 -55 -53 Q-56 -62 -62 -68'],
  [1.29,'M-56 -49 Q-50 -54 -51 -63'],
  [1.32,'M-63 -42 Q-74 -43 -81 -54'],
  [2.16,'M-9 -11 Q-2 -20 -6 -31'],
  [1.12,'M-4 -22 Q2 -23 4 -31']
 ];
 function crown(g,p,time,far){
   g.save();g.rotate(-.07+.023*sin(time)+(far?.21:0));if(far)g.scale(.78,.96);
   g.translate(far?2:0,far?1:0);
   for(let [n,d] of antlers){
     stream(g,p[0],n+3,d,far?.12:.26);
     stream(g,p[1],n+.82,d,far?.59:.9);
     stream(g,p[3],n*.63,d,far?.68:1);
   }
   if(!far){
     let i=0;
     for(let [x,y] of [[-7,-44],[-42,-60],[-62,-68],[-81,-54],[-15,-31],[-72,-57],[-35,-29],[-4,-28]]){
       const q=1.14+.82*cos(time*1.4+i++*1.36);
       ellipse(g,x,y,q,q,0,p[3],.99);
     }
   }
   g.restore();
 }
 function head(g,p,t){
   g.save();g.translate(69,-73);g.rotate(-.098+.068*sin(t-.17));
   crown(g,p,t,true);
   shape(g,'M-5 -3 Q-18 -17 -30 -11 Q-22 4 -7 3Z',p[1],p[2],1.6,.94);
   const face=paint(g,[p[3],p[2],p[0],p[2]],2,-11,4,14);
   shape(g,'M-12 -2 C-7 -15 8 -13 14 -7 C19 -2 23 -1 31 0 Q36 0 34 5 Q34 9 27 10 L17 11 C9 17 2 13 -6 13 L-14 7Z',face,p[3],1.24);
   shape(g,'M8 8 Q15 13 19 9 L33 6 Q27 11 18 11 Q9 16 4 12Z',p[3],null,0,.8);
   ellipse(g,10,-1,2.8,1.65,.05,'#633827',.96);
   ellipse(g,11,-1.7,.98,.92,0,p[3],.97);
   ellipse(g,32,2,2.78,1.65,-.09,'#9b583b',.8);
   stream(g,p[3],1.3,'M5 -5 Q9 -7 14 -4',.91);
   crown(g,p,t,false);
   shape(g,'M-4 -4 Q-10 -17 -28 -19 Q-21 -3 -8 0 Z',p[1],p[3],1.17);
   stream(g,p[0],1.84,'M-23 -16 L-10 -7',.9);
   g.restore();
 }
 class Stag{
   constructor(){
     this.src=document.createElement('canvas');this.glow=document.createElement('canvas');
     this.src.width=456;this.src.height=384;
     this.glow.width=76;this.glow.height=64;
     this.g=this.src.getContext('2d');this.soft=this.glow.getContext('2d');
     this.brush=swatches.map(p=>[W.light(p[1],1),W.light(p[2],2),W.light(p[3],0)]);
     this.body=new Path2D(torso);
     let rng=random(494012);
     this.spots=[];
     for(let i=0;i<2150;i++){
       const x=rng()*149-66,y=rng()*97-74;
       if(this.g.isPointInPath(this.body,x,y))this.spots.push([x,y,rng(),rng(),rng()]);
     }
   }
   draw(t,color,lite){
      const p=swatches[color],g=this.g,halo=this.soft,b=this.brush[color];
      g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,456,384);
      g.setTransform(1.45,0,0,1.45,234,224);
      g.lineCap='round';g.lineJoin='round';
      const k=sin(t)*.055;
      g.rotate(k);
      limbs(g,p,t,false);
      g.save();
      g.translate(-58,-15);g.rotate(.18+.31*sin(t+.6));
      shape(g,'M6 10 Q-6 5 -22 -16 Q-4 -14 7 -3Z',p[2],p[3],1.2,.9);
      g.restore();
      const col=paint(g,[p[2],p[0],faded(p[0],.4),p[0],p[2]],-15,-31,-8,16);
      shape(g,this.body,col,p[2],1.11,.81);
      const soft=paint(g,[p[2],faded(p[1],.10),p[1]],-33,-29,36,10);
      shape(g,this.body,soft,p[3],.83,.46);
      shape(g,throat,p[3],null,0,.42);
      stream(g,p[2],2.3,'M-61 -18 C-41 -34 -15 -18 22 -30 C41 -35 46 -58 66 -71',.86);
      stream(g,p[3],.92,'M-60 -13 C-9 -2 29 -41 49 -33 M-61 0 Q-21 -12 11 6 Q28 12 49 -14 M24 1 Q9 -15 -32 -16',.69);
      stream(g,p[0],2.26,'M-29 8 Q-28 -5 -43 -13 M22 7 Q17 -11 36 -22',.66);
      const feet=limbs(g,p,t,true);
      // Hide the limb roots beneath the near shoulder and thigh.
      ellipse(g,-41,-6,15.2,15.7,0,p[1],.38);
      ellipse(g,34,-7,10,14,.21,p[1],.28);
      stream(g,p[3],1.4,'M-62 -8 Q-43 -28 -29 2 M29 8 Q18 -19 48 -25 M42 -42 Q46 -48 56 -57',.74);
      head(g,p,t);
      g.globalCompositeOperation='lighter';
      const pts=this.spots;
      for(let i=0;i<pts.length;i+=lite?4:1){
        const [x,y,a,b,c]=pts[i];
        g.globalAlpha=(.52+.47*sin(b*15+t*.88))*.81;
        g.fillStyle=i%6?p[2]:p[3];const d=.5+c*c*1.47;
        g.fillRect(x,y,d,d);
      }
      g.globalAlpha=1;
      let z=0;
      for(let [x,y] of [[-48,-16],[43,-24],[3,-19],[66,-73],[17,-131],[-4,-112],...feet]){
        const l=.5+.43*sin(t*1.68+z*7.34);
        dot(g,b[1],x,y,8+21*l,.88*l);
        dot(g,b[0],x,y,13,.42);z++;
      }
      g.globalAlpha=1;
      g.globalCompositeOperation='source-over';
      halo.clearRect(0,0,76,64);halo.drawImage(this.src,0,0,76,64);
   }
   paint(g,x,y,scale,heading,phase,opacity,c,lite){
     if(opacity<.01)return;
     this.draw(phase,c,lite);
     const p=swatches[c];
     g.save();g.translate(x,y);g.rotate(heading);g.scale(scale,scale);
     g.globalCompositeOperation='lighter';
     halo(g,0,-21,118,.84,p[0],.22*opacity);
     g.globalAlpha=opacity*.18;g.drawImage(this.glow,-165,-158,324,272);
     g.globalAlpha=opacity;g.globalCompositeOperation='source-over';
     g.drawImage(this.src,-234/1.45,-224/1.45,456/1.45,384/1.45);
     g.globalCompositeOperation='lighter';g.globalAlpha=opacity*.128;
     g.drawImage(this.glow,-234/1.45,-224/1.45,456/1.45,384/1.45);
     g.restore();
   }
 }
 W.Stag=Stag;W.starPalettes=swatches;
})(window.Winter);

