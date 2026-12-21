
/* The hour and minute hands use Beijing time in ordinary playback. During a
   take they follow its simulated New Year's Eve. No user text is rasterised
   into the background or the transparent bezel artwork. */
(function(W){
'use strict';
const A=W.After,F=W.fete,L=W.North;
const {sin,cos,min,max,PI,abs,exp,pow,floor}=Math,TAU=2*PI;
const {s,cycle,sat,line,spark,seeds,dot,gleam,alpha,mix,light,trail}=A;
const gold='#ffd28b',cream='#fff8d2',aqua='#80f4df',blue='#91d5ff';
const dial=f=>{
 const {W:w,H:h,portrait:m}=f;
 return {x:w*(m?.5:.742),y:h*(m?.648:.418),r:m?min(.375*w,.199*h):min(.192*w,.328*h)}
};
L.companionDial=dial;
L.hitClock=(a,x,y)=>{
 const q=dial(a.f);
 return a.dialVisible!==false&&Math.hypot(x-q.x,y-q.y)<q.r*1.085
};
function circle(g,r,color,w,from=0,end=TAU){
 g.beginPath();g.arc(0,0,r,from,end);g.strokeStyle=color;g.lineWidth=w;g.stroke()
}
function dialFace(a){
 const img=a.images.astrolabe;if(!img)return null;
 const id=document.fonts?.status||'loaded';
 if(a.savedDial?.id===id)return a.savedDial.face;
 const face=A.cvs(1120,1120),g=face.getContext('2d');
 a.savedDial={face,id};
 g.translate(560,560);g.scale(5.6,5.6);
 g.drawImage(img,-100,-100,200,200);
 const tone=g.createRadialGradient(0,0,0,0,0,75);
 for(const [q,col] of [[0,'#28545c93'],[.62,'#09586987'],[.97,'#0a2836aa'],[1,'#07102400']])tone.addColorStop(q,col);
 A.wash(g,-75,-75,150,150,tone);
 for(let i=0;i<510;i++){
    const [u,b,d,e]=seeds[15+i],r=65*Math.sqrt(u);
    spark(g,r*cos(b*TAU),r*sin(b*TAU),.07+d**4*.35,e>.62?blue:cream,.25+.5*e)
 }
 circle(g,71.1,'#ffddab99',.27);circle(g,67.5,'#ffc88556',.21);
 circle(g,51.1,'#ffdcaa66',.16);circle(g,50.2,'#ffc5824b',.12);
 for(let i=0;i<120;i++){
   const theta=i*TAU/120-PI*.5,big=i%10===0,medium=i%2===0;
   const u=cos(theta),v=sin(theta),h=big?65.3:medium?67.48:68.93;
   line(g,[[h*u,h*v],[70.2*u,70.2*v]],big?.676:medium?.393:.18,big?cream:gold,medium?.93:.68);
   if(big)gleam(g,64*u,64*v,1.31,cream,1,theta);
   if(i%5===0){
     const r=i%10===0?45.6:39;
     const poly=[[0,-r],[1.79,-12],[7.2,-6.3],[0,-r]];
     g.save();g.rotate(theta+PI*.5);
     line(g,poly,.14,'#aadbe2',.226);
     line(g,[[0,-r],[-1.79,-12],[-7.2,-6.3],[0,-r]],.13,'#ffa755',.29);
     g.restore();
   }
 }
 for(let i=0;i<12;i++){
    const txt=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i];
    const t=i/12*TAU,r=57.6;
    g.save();g.translate(sin(t)*r,-cos(t)*r);
    F.line(g,txt,0,0,11.05,21,'Georgia,"Times New Roman",serif',cream,.026);
    g.restore();
 }
 circle(g,12.8,'#ffbd6977',.23);circle(g,11.9,'#ffbd698c',.41);
 return face
}
function hand(g,phase,reach,base,col){
 g.save();g.rotate(phase*TAU);
 const h=base;
 g.shadowColor='#06051f';g.shadowBlur=4;g.shadowOffsetY=1.24;
 g.beginPath();g.moveTo(0,10*h);g.lineTo(-2*h,6*h);g.lineTo(-1.17*h,-reach*.56);
 g.lineTo(-2.63*h,-reach*.711);g.lineTo(0,-reach);
 g.lineTo(2.63*h,-reach*.711);g.lineTo(1.17*h,-reach*.56);g.lineTo(2*h,6*h);
 g.closePath();g.fillStyle=col;g.fill();g.shadowColor='transparent';
 g.fillStyle='#965725';g.beginPath();g.moveTo(0,-reach);g.lineTo(1.95*h,-reach*.71);g.lineTo(0,-reach*.59);g.fill();
 line(g,[[0,2],[0,-reach*.77]],.55,cream,.734);
 gleam(g,0,-reach*.756,1.6*h,cream,.89);
 g.restore()
}
// The moving beads change depth as they pass behind the rim, then in front.
function ephemeris(g,t,power,front,lite,tint){
 const phases=lite?1:2;
 for(let j=0;j<phases;j++){
    const count=lite?53:113,rot=j?-.509:-.374,yr=j?37:32,xr=j?119:128;
    g.save();g.rotate(rot);
    const arc=[];
    for(let i=0;i<=count;i++){
      const a=(front?0:PI)+PI*i/count;arc.push([cos(a)*xr,sin(a)*yr])
    }
    line(g,arc,j?.13:.23,j?aqua:gold,power*(j?.38:.71));
    for(let i=0;i<count;i++){
       const ph=cycle(TAU*(i/count+t*(j?.038:.064))+.055*sin(i*57),TAU);
       if((ph<PI)!==front)continue;
       const [e,b,z,,c]=seeds[i+421];
       const glow=power*(.56+.44*sin(3*t+9*z)**2);
       const x=cos(ph)*xr+(e-.5)*3.1,y=sin(ph)*yr+3.5*(b-.5);
       if(i%33===0)gleam(g,x,y,1.3+2.13*c,j?aqua:cream,glow,-rot);
       else spark(g,x,y,.11+.52*e**2,j?aqua:gold,glow)
    }
    const ph=t*(j?.367:.546)+j*2.67;
    if((sin(ph)>0)===front){
       const x=xr*cos(ph),y=yr*sin(ph);
       dot(g,x,y,21,tint,.72*power);gleam(g,x,y,6.3,cream,power,-rot)
    }
    g.restore()
 }
}
function clockwork(a,g,t,c,p,fade){
 const {f,opts:o}=a,{x,y,r}=dial(f);
 a.dialVisible=fade>.22;
 if(fade<.002||!L.on(f,x,1.62*r))return;
 const img=dialFace(a),ink=L.tint(o);
 const at=p.at,beat=p.active&&at<0?pow(1-cycle(at,1),3):0;
 const sec=p.active?at:cycle(-c.delta,43200);
 alpha(g,fade,()=>{
    g.translate(x,y);g.scale(r/100,r/100);
    light(g,()=>{
       dot(g,0,0,176,ink,.271+.277*beat);
       dot(g,0,-3,150,aqua,.382);
       if(o.dream)ephemeris(g,t,1,false,a.lite,ink);
       for(let i=0;i<96;i++){
          const th=TAU*i/96+.036*t,z=sin(i*1.376+t*1.64)**2;
          spark(g,100.38*cos(th),100.38*sin(th),i%4?.283:.719,cream,.55+.42*z)
       }
    });
    if(img)g.drawImage(img,-100,-100,200,200);
    else {circle(g,94,gold,.9);circle(g,78,cream,.7)}
    if(o.numeral&&a.look===0){
      const horizon=g.createLinearGradient(0,17,0,39);
      horizon.addColorStop(0,'#fff4cb');horizon.addColorStop(1,'#ffd283');
      F.line(g,String(c.year),0,28,13.4,46,'Georgia,Classic,serif',horizon,.084);
      line(g,[[-13,37],[-1.9,37]],.21,gold,.91);
      line(g,[[1.9,37],[13,37]],.21,gold,.91);gleam(g,0,37,1.9,gold,.9)
    }
    if(o.dream){
      light(g,()=>{
        for(let i=0;i<(a.lite?34:91);i++){
           const [u,v,d,e,q]=seeds[1187+i],th=TAU*v+t*.048,r=11+u*37;
           const x=r*cos(th),y=r*sin(th),energy=.12+.75*sin(t*(1+d)+q*21)**4;
           if(i%10) spark(g,x,y,.11+e*.22,cream,energy);
           else gleam(g,x,y,1.1+1.7*q,cream,energy)
        }
      })
    }
    hand(g,cycle(sec,43200)/43200,38,1.44,'#ffd074');
    hand(g,cycle(sec,3600)/3600,53,.919,'#fff0c5');
    const tick=(floor(sec)+s(.0,.206,cycle(sec,1)))/60;
    g.save();g.rotate(tick*TAU);
    line(g,[[0,15],[0,-69.2]],.46,'#fbab5b');gleam(g,0,-66.1,3.6,cream,1);g.restore();
    spark(g,0,0,3.98,gold,1);spark(g,0,0,2.94,'#126771',1);gleam(g,0,0,2.58,cream,1);
    if(o.lights)light(g,()=>{
       for(let i=0;i<20;i++){
          const th=i*PI/10,r=i%5===0?85:88;
          const tw=.21+.63*sin(t*1.55+i*42)**6+.23*beat;
          gleam(g,r*cos(th),r*sin(th),i%5?1.96:5.87,i%3?cream:blue,tw);
       }
       if(o.dream)ephemeris(g,t,.91,true,a.lite,ink);
       if(p.active&&at<0)circle(g,100.79,'#ffeeab',.84+.64*beat,-PI*.5,-PI*.5+TAU*s(10,0,-at))
    })
 });
 if(o.lights)light(g,()=>L.mirror(g,f,x,L.fit(a).water,r*.822,t,ink,fade*.83,121,a.lite?22:63))
}
// Ten notches answer the timepiece on the other side. As the last
// second expires the two comets meet at the bridge and light both banks.
function bells(a,g,u){
 const {f}=a,{W:w,H:h,portrait:m}=f;
 const x=w*(m?.5:.251),y=h*(m?.215:.333),unit=m?min(w,.513*h):min(h,.597*w);
 const r=unit*.224;
 const life=s(.566,-.013,u);
 light(g,()=>{
    for(let j=0;j<10;j++){
       const b=j<5?-1:1,i=b===1?9-j:j;
       const th=(i-2)*.378;
       const xx=x+b*cos(th)*r,yy=y+sin(th)*r*1.097;
       const power=s(j+.042,j+.34,-u),hit=s(.339,0,abs(-u-j)),amp=life*(.164+.826*power);
       gleam(g,xx,yy,unit*(.009+.012*power+.02*hit),j%2?cream:gold,amp);
       dot(g,xx,yy,unit*(.019+.038*hit),gold,amp*(.351+.64*hit))
    }
 });
}
function scatter(a,g,t,u,amount,reverse=false){
 if(u<0||u>=1||amount<=.01)return;
 const {f,opts:o,lite}=a,{x,y,r}=dial(f),ink=L.tint(o);
 light(g,()=>{
   for(let i=0;i<(lite?283:883);i++){
      const [b,c,d,e,q,z]=seeds[i+718],phase=q*TAU;
      const v=reverse?1-u:u,go=s(.0+.195*z,1,v),fade=s(1,.56+.42*q,v)*s(.0,.168,v);
      const rr=r*(.762+.22*c+go*(.21+d*1.39));
      const th=phase+go*(b-.5)*1.57;
      const xx=x+rr*cos(th),yy=y+rr*sin(th)+r*go*go*(reverse?-1.4:1.16)+.079*r*go*cos(t+3*d);
      if(!L.on(f,xx))continue;
      const k=r/241,amp=amount*fade*(.69+.31*sin(t*6+e*7)**2);
      if(i%29===0)gleam(g,xx,yy,k*(4+z*8),cream,amp);
      else if(i%4===0)dot(g,xx,yy,k*(5+12*e),b>.38?ink:aqua,amp);
      else spark(g,xx,yy,k*(.44+1.54*z),i%3?cream:ink,amp)
   }
 })
}
L.midnight=(a,g,front,t,c,p)=>{
 const {f,lite,opts:o}=a,{W:w,H:h,portrait:m}=f,{x,y,r}=dial(f),{water,X,Y}=L.fit(a);
 const k=L.unit(f),ink=L.tint(o),active=p.active;
 const wall=f.dual?t:t-(a.afterStart??t);
 const progress=cycle(wall+1.1,32);
 // Each ordinary performance begins with the actual clock. The midpoint is
 // a 16 second sequence. Only an explicit cue simulates the ten seconds.
 const u=active?p.at:progress-8;
 const end=active?c.take?.span===18?10.18:c.take?.span===36?22.32:31.85:16.84;
 const fade=!p.run?1:max(s(.572,-.22,u),s(end,end+1.85,u));
 if(o.font>=2){p.title=active?s(1.449,2.911,u):1;p.verseAlpha=active?s(2.63,3.734,u):1}
 if(active&&u<.566&&u>=-10&&o.lights)bells(a,g,u);
 if(p.run){
   const sky=(xx,yy,rad,age,seed,shade=o.color,amp=.83,style='silk',launch=true)=>{
     if(age< -1.15||age>5.2)return;
     A.bloom(g,f,xx,yy,water,rad,age,seed,shade,amp,lite,style,launch)
   };
   const start=active?(c.take?.span===18?-5:-10):-8;
   if(active&&u-start<2.5&&o.dream){
     const {x:xx,y:yy}=L.landmark(a);
     const wake=q=>[mix(xx,x-r*.99,q),mix(yy,y,q)+h*.12*sin(PI*q)-h*.174*sin(TAU*q)];
     trail(g,f,wake,(u-start)/1.754,.268,gold,.87,lite,268)
   }
   if(active&&u>-.057&&u<9.38){
      alpha(g,1-.57*s(1.7,2.91,u),()=>W.Encore.midnight(a,g,front,max(u,0),[ink,gold,cream],{Y:()=>water}))
   }
   for(const [dt,dx,dy,rad,id] of [[1,.62,.251,.52,82],[3.93,.91,.363,.47,36],[6.82,.531,.237,.477,28]]){
     const xx=m?w*(dx>.8?.884:.124):w*dx;
     sky(xx,h*(m?.501:dy),rad*r,u-start-dt,id,id===36?1:o.color,.599,'gold',true);
   }
   if(u> -2.64&&u<1.41){
     for(let j=0;j<3;j++){
       const at=z=>[mix(X(374+j*82),x,z),mix(Y(418+j*48),y,z)-h*(.429-.068*j)*sin(PI*z)];
       trail(front,f,at,(u+2.51-j*.46)/(2.51-j*.46),.202,j===1?aqua:gold,.93,lite,314)
     }
   }
   if(u>-.35&&u<end+4.9){
     const gap=active?8:5.64;
     const frame={sw:m?w*2.05:w,sh:h,X:z=>x+(z-1645)/2172*w*(m?2:1),Y:z=>y+(z-232)/406*(water-y)};
     for(let j=0;j<=floor(end/gap);j++){
       const start=j*gap,age=u-start;
       if(age< -1.18||age>gap+4.94)continue;
       const style=o.display||j%3+1;
       const show=(dx,dy,R,time,id,col,amt,what,rocket=true)=>{
         if(time+start>end+.03||time>gap-.11)return;
         sky(x+r*dx,y+r*dy,r*R,age-time,id,col,amt,what,rocket)
       };
       if(style===1){
          show(0,.0,1.42,0,40,o.color,.94,'gold',false);
          show(-.96,.14,.548,.54,18,1,.76,'silk');
          show(.915,.247,.591,1.12,45,2,.83,'silk');
          show(-.57,.48,.71,3.67,21,o.color,.9,'gold');
          show(.49,-.191,.807,4.23,29,1,.93,'ring');
          show(.565,.07,1.13,5.86,98,o.color,.86,'gold');
          show(-1.34,-.47,.48,6.77,29,2,.92,'silk')
       }else if(style===2){
          show(-.58,-.11,.66,.138,25,o.color,.98,'heart');
          show(.625,-.18,.676,.459,11,2,1,'heart');
          show(-1.21,.545,.515,1.4,84,1,.64,'silk');
          show(.063,-.08,1.081,3.414,94,2,.98,'heart');
          show(.063,-.08,.79,3.583,28,o.color,.84,'heart',false);
          show(.84,.427,.443,5.84,55,0,.89,'ring');
          show(-.44,.303,.497,6.46,76,1,.86,'silk')
       }else{
          show(-1.176,.31,.44,.216,37,1,.89,'silk');
          show(1.119,.372,.43,.68,21,0,.88,'silk');
          show(-.45,-.553,.481,4.49,49,0,.637,'ring')
       }
       if(style===3||j===0&&active&&!o.display||j===0&&o.drone){
         const duration=min(gap,end-start+.32);
         if(duration>2.4)A.winterFleet(a,front,(age-.03)*9.66/duration,c,k,frame)
       }
       if(!m&&(!active||j>0)){
          const left=[[.074,.229,.465,.117,33],[.411,.186,.45,.718,27],[.291,.719,.304,3.36,48],[.063,.492,.348,4.81,6],[.529,.226,.522,5.87,24]];
          for(const [dx,dy,R,dt,id] of left)if(dt+start<end&&dt<gap)sky(w*dx,h*dy,R*r,age-dt,id+2*j,id%3,.596,'silk');
       }
     }
   }
   if(u>-.14&&u<1.72){
      light(g,()=>{const a1=exp(-max(0,u)*4.2)*s(-.14,.066,u);dot(g,x,y,4*r,cream,a1*.61);dot(g,x,y,3*w,gold,a1*.688,.034)});
   }
   if(o.dream){scatter(a,g,t,(u+.23)/3.2,1);scatter(a,g,t,(u-end+1.44)/3.19,.88,true)}
 }
 clockwork(a,g,t,c,p,fade);
 if(o.dream&&p.run){
    const q=active?p.at+10:progress;
    if(!m){
       for(let j=0;j<2;j++){
          const curve=v=>[w*(.019+.896*v),h*(.831-.599*v+.153*sin(v*TAU-.4+j*.18))];
          trail(g,f,curve,cycle(q-j*.27,15.91)/4.31,.251,j?blue:gold,(j?.443:.784)*(u>-1&&u<2?.2:1),lite,286);
       }
    }
 }
};
})(window.Winter);

