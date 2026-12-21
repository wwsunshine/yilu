
/* The crystal ornaments ride on the tree. Dust rises from the lake and
   wraps around them at a different speed. Coordinates are in tree heights,
   positive z towards the viewer, as in fir.js. */
(function(W){
  'use strict';
  const {sin,cos,pow,min,max,PI,abs,sqrt}=Math, tau=2*PI;
  const {clamp,dot}=W;
  const sat=x=>clamp(x,0,1), fract=x=>x-Math.floor(x);
  const schemes=[
    ['#ffd586','#fff3cb','#66ffdb','#ffb76b','#b5fff7','#ffa262'],
    ['#8ee6ff','#eaffff','#b5abff','#78afff','#99fff7','#8b9dff'],
    ['#ffab9a','#ffefcf','#ffc0dd','#ff6585','#ffe9fc','#fd7a78']
  ];
  function gem(g,x,y,r,col,phase,alpha){
    const yaw=.58+.42*abs(cos(phase)),tilt=.18*sin(phase*2);
    g.save();g.translate(x,y);g.rotate(tilt);g.scale(yaw,1);
    g.globalCompositeOperation='source-over';
    const face=['#fffde9',col[0],col[5],col[1],col[0]];
    for(let i=0;i<10;i++){
      const a=i*PI/5,b=a+PI/5,d=r*(i%2?.45:1),e=r*(i%2?1:.45);
      g.beginPath();g.moveTo(.08*r*sin(phase),-.07*r);
      g.lineTo(d*sin(a),-d*cos(a));g.lineTo(e*sin(b),-e*cos(b));g.closePath();
      g.fillStyle=face[(i*3)%5];
      g.globalAlpha=alpha*(.8+.2*sin(phase+a));g.fill();
    }
    g.restore();
  }
  // A tilted spiral over the lake. These grains are in a different plane
  // from the boughs and drift at the lake's own, slower angular velocity.
  function galaxy(){
    const rnd=W.random(202612071),data=new Float32Array(12800*8);
    const fuzz=()=>rnd()+rnd()+rnd()-1.5;
    for(let j=0;j<data.length;j+=8){
      const i=j/8,k=i%10,arm=Math.floor(rnd()*4);
      const r=.075+.925*pow(rnd(),.628);
      const angle=arm*PI*.5-5.77*r+.30*sin(r*6)+fuzz()*(k<5?.118:k<8?.53:3.1);
      data[j]=r*cos(angle);data[j+1]=r*sin(angle);
      data[j+2]=r;data[j+3]=fuzz()*(k<5?.023:k<8?.102:.234)*(.75+.45*r);
      data[j+4]=i%9===1?2:i%7===0?4:i%4===0?3:i%2?0:1;
      data[j+5]=.0018+.0034*pow(rnd(),2.3);
      data[j+6]=tau*rnd();data[j+7]=(.39+.85*rnd())*(1-.46*pow(r,3))*(k<5?1:.68);
    }
    return data;
  }
  // Accumulate the fine points in one small, transparent texture. A grain
  // shares its light between four texels, so subpixel motion stays smooth.
  function addGrain(buf,j,rgb,power){
    const prev=buf[j+3];
    if(power>prev*.52){buf[j]=rgb[0];buf[j+1]=rgb[1];buf[j+2]=rgb[2]}
    buf[j+3]=prev+power;
  }
  function grainLayer(f,s,extent,state,lite){
    const scale=min(1,(lite?312:544)/s);
    const x0=max(f.D,f.treeX-extent*s*1.12),x1=min(f.D+f.w,f.treeX+extent*s*1.12);
    const y0=f.treeY+s*.405;
    const width=max(4,Math.ceil((x1-x0)*scale)+3),height=max(4,Math.ceil((f.H-y0)*scale)+3);
    const canvas=state.canvas;
    if(canvas.width!==width||canvas.height!==height||!state.pixels){
      canvas.width=width;canvas.height=height;
      state.ctx=canvas.getContext('2d');
      state.pixels=state.ctx.createImageData(width,height);
    }
    const data=state.pixels.data;
    data.fill(0);
    return {data,width,height,x0,y0,scale};
  }
  function onIce(g,f,p,blots,t,wave,lite,rich,state,quiet){
    const s=f.treeH,ax=f.treeX,ay=f.treeY;
    const half=f.split?min(1.64,(ax-f.W*.5)/s*.929):f.portrait?.86:min(1.42,.64*f.W/s);
    const extent=half*(rich?1:.87),n=lite?(rich?2880:1740):(rich?12800:7700);
    const time=t%144,angle=time*tau/36,step=1.03+.062*cos(tau*time/18);
    const kick=sat(1-abs(wave-1)*3.6);
    const lift=kick*kick,swell=1+.053*lift;
    const {data,width,height,x0,y0,scale}=grainLayer(f,s,extent,state,lite);
    g.save();g.globalCompositeOperation='lighter';
    for(let layer=0;layer<2;layer++){
      const az=layer?angle:time*tau/48;
      const sa=sin(az),ca=cos(az);
      for(let i=layer;i<n;i+=2){
        const j=i*8,r=p[j+2],dx=p[j]*ca-p[j+1]*sa,dz=p[j+1]*ca+p[j]*sa;
        const lens=1/(1-dz*.178);
        const x=extent*dx*lens*swell,X=ax+x*s;
        if(X<f.D-32||X>f.D+f.w+32)continue;
        const h=.945+.221*dz*lens-.018*x+p[j+3]*step-.042*lift*(1-r);
        const Y=ay+h*s;
        if(Y>f.H+15)continue;
        const edge=sat((1-r)*6.5)*sat((1.225-h)*10);
        const spark=.5+.5*sin(p[j+6]+time*tau/36*(7+i%9));
        const hot=spark*spark*spark;
        const fg=dz>0,behind=fg?1:.50+.44*sat((abs(x)-.17)*2.9);
        const a=quiet*p[j+7]*behind*edge*(.35+.88*hot)*(.95+.54*lift);
        if(a<.035)continue;
        const k=p[j+4],d=max(1.24,s*p[j+5]*lens*(.94+.51*hot)*(lite?1.81:rich?1.46:1.34));
        if(i%61===0&&hot>.32){
          dot(g,blots[k][2],X,Y,d*(6.2+6*hot),a*1.46);
          dot(g,blots[k][1],X,Y,d*18,a*.4);
        }else if(i%8===2)dot(g,blots[k][1],X,Y,d*3.87,a*1.24);
        else {
          const xx=(X-x0)*scale+1,yy=(Y-y0)*scale+1;
          const ix=xx|0,iy=yy|0;
          if(ix<0||iy<0||ix>=width-1||iy>=height-1)continue;
          const u=xx-ix,v=yy-iy,idx=(iy*width+ix)*4,j2=idx+width*4;
          const radius=max(.87,d*.555*scale);
          const energy=min(495,242*a*radius*radius),rgb=state.rgb[k];
          addGrain(data,idx,rgb,energy*(1-u)*(1-v));
          addGrain(data,idx+4,rgb,energy*u*(1-v));
          addGrain(data,j2,rgb,energy*(1-u)*v);
          addGrain(data,j2+4,rgb,energy*u*v);
        }
      }
    }
    state.ctx.putImageData(state.pixels,0,0);
    g.globalAlpha=1;
    g.drawImage(state.canvas,x0-1.5/scale,y0-1.5/scale,width/scale,height/scale);
    g.restore();
  }
  class Stardust{
    constructor(){
      const rnd=W.random(20121216);
      this.seeds=Array.from({length:2112},()=>Array.from({length:8},()=>rnd()));
      this.rows=new Float32Array(8*3168);
      this.color=-1;this.ice=galaxy();this.field={canvas:document.createElement('canvas')};
    }
    add(f,h,az,r,size,a,type,k,phase){
      if(a<.015)return;
      const x=r*cos(az),z=r*sin(az),lens=1/(1-.24*z);
      const X=f.treeX+f.treeH*x*lens,Y=f.treeY+f.treeH*(.5+(h-.5)*lens+.111*z);
      if(X<f.D-70||X>f.D+f.w+70||Y>f.H+20||Y< -20)return;
      const near=z>=0,edge=sat((abs(x)-.345*h-.007)/.055);
      // Disappear gradually through the dark side of the pine cone.
      a*=near?.67+.33*sat(z*4.9):(.26+.35*edge)*edge;
      const left=(f.treeX-X)/f.treeH;
      if(!f.split&&!f.portrait&&left>.29&&h<.74)a*=1-.82*sat((left-.29)/.21);
      if(a<.012)return;
      const p=this.rows,n=this.count++*8;
      p[n]=X;p[n+1]=Y;p[n+2]=size*f.treeH*lens;p[n+3]=min(1,a);
      p[n+4]=near?1:0;p[n+5]=type;p[n+6]=k;p[n+7]=phase;
    }
    update(f,c,t,az,wave,lite,style){
      if(this.color!==c){
        this.color=c;this.col=schemes[c];
        this.field.rgb=this.col.map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
        this.blot=this.col.map(hex=>[W.light(hex,0),W.light(hex,1),W.light(hex,2)]);
      }
      const q=(t%36)/36,rich=style===2,n=lite?(rich?468:338):(rich?1960:1190);
      this.count=0;this.stage=f;this.time=t;this.lite=lite;this.wave=wave;this.rich=rich;
      // As the wave passes a particle it lifts from its bough and then settles.
      for(let i=0;i<n;i++){
        const v=this.seeds[i],a=v[0],b=v[1],seed=v[2],depth=v[3],size=v[4],u=v[5],y=v[6],l=v[7];
        const k=i%8===1?4:i%6===2?2:i%3===0?1:0;
        const glow=.5+.5*cos(tau*(q*(14+Math.floor(u*15))+seed));
        const twinkle=glow*glow*glow;
        let height,phi,R,power,diam,kind;
        if(i%10<6){
          // Slow air currents carry flecks up along the outline.
          const life=fract(a+q*(2+Math.floor(y*4)));
          height=1.004-life*.994;
          phi=tau*(b+life*(.62+.13*seed))+.23*sin(tau*(seed+2*q))+az;
          R=.021+.393*pow(height,1.11)+(.027+.216*pow(depth,2.5))*(.28+.72*height);
          power=sin(PI*life)*(.23+.74*twinkle)*(.61+.47*size);
          kind=i%21===0?2:i%4?0:1;
          diam=(.0023+.0061*size*size)*(kind===2?4.75:kind===1?3.6:1);
        }else{
          // A gauzy ribbon, wider and slower than the attached string of lights.
          const v1=fract(a+q*2);
          const strand=(seed+u+y-1.5);
          height=1.004-.988*v1+strand*.035;
          phi=tau*(height*2.22+.026*sin(q*tau*2+v1*11))+2.17+az+.22*(b-.5);
          R=.032+.452*pow(max(0,height),1.08)+(.38+height*.62)*(.025+.067*strand);
          power=sin(PI*sqrt(v1))*(.28+.81*twinkle);
          kind=i%19===0?2:i%3===1?1:0;
          diam=(.0026+.0051*l)*(kind===2?6.8:kind===1?3.7:1);
        }
        const pulse=max(0,1-abs(height-wave)*5.1);
        R+=pulse*pulse*(.022+.103*seed);
        power*=1+.72*pulse;
        diam*=1+.27*pulse;
        this.add(f,height,phi,R,diam,power,kind,k,0);
      }
      // Hand-cut, warm metal stars provide unmistakable cues for rotation.
      for(let i=0;i<(rich?32:23);i++){
        const s=this.seeds[2031+i],h=.115+.811*pow((i+.33)/(rich?32:23),.797);
        const radius=.025+.393*pow(h,1.07);
        const angle=az+2.39996323*i+.26*sin(i*7);
        const z=sin(angle);if(z<-.1)continue;
        const hot=sat(1-abs(h-wave)*6);
        const tw=.5+.5*cos(q*tau*17+s[2]*22);
        const r=(.0114+.0115*s[1]+(i%6===0?.0075:0))*(.68+h*.45);
        this.add(f,h,angle,radius+.021*hot,r*(1+.19*hot),sat((z+.1)*3)*(.83+.17*tw),3,1,angle+s[4]*tau+tw*.38);
      }
      // A leading star climbs a loose helix. Older grains drift further away
      // from its path, so it reads as a wake instead of a second solid ribbon.
      const rays=rich?2:1,length=lite?84:224;
      for(let ray=0;ray<rays;ray++){
        const cycle=fract(q*3+.10+ray*.5);
        for(let j=0;j<length;j++){
          const u=j/length,v=this.seeds[330+j+ray*251];
          const life=fract(cycle-u*.204),h=.987-.953*life;
          const fade=sat(13*min(life,1-life)),width=(.003+u*.037)*(.41+.64*h);
          const angle=az+tau*(.86+1.36*life+.41*ray)+.16*sin(tau*life*2);
          const lift=sat(1-abs(wave-h)*4);
          const R=.027+(.554+.04*ray)*pow(h,.86)+.012*sin(life*19)+.027*lift;
          const dust=(v[2]+v[3]+v[4]-1.5)*width;
          const head=j===0,body=j%4===1,kind=head?2:j%23===0?2:j%11===0?1:0;
          const width0=head?.102:kind===2?.032:kind===1?.028:(body?.0054:.0029+.0049*v[6]);
          const gain=fade*pow(1-u,1.41)*(head?1.35:body?.96:.42+.52*v[5])*(1+.5*lift);
          const m=body||head?0:1;
          this.add(f,h+m*dust,angle+(v[0]-.5)*m*.065*u,R+(v[1]-.5)*width*m,width0,gain,kind,ray?4:head||v[7]<.5?1:0,life*5);
          if(j%4===1)this.add(f,h,angle,R,.035-.016*u,gain*.19,1,ray?2:0,0);
        }
      }
      // Ripples release crystals under the crown, then dissolve in mid-air.
      if(wave>-.1&&wave<1.33){
        const phase=(wave+.10)/1.43;
        for(let j=0;j<(lite?68:244);j++){
          const v=this.seeds[1120+j],age=sat(phase*1.38-.38*v[2]);
          const u=1-(1-age)*(1-age),h=.037+age*(.115+.56*v[5])+.26*age*age-.082*sin(age*PI);
          const phi=tau*v[1]+az+u*(.44+.72*v[0]);
          const r=.015+u*(.137+.291*v[0]);
          this.add(f,h,phi,r,j%21===0?.036:.0034+.005*v[4],sin(PI*age)*(.48+.52*v[3]),j%21===0?2:0,j%2?1:4,age*3.5);
        }
      }
      // Tiny glints travel in packets. Both ends soften as the packet passes
      // behind a bough; no discontinuity at the back of a revolution.
      const steps=lite?30:67;
      for(let j=0;j<(rich?4:3);j++){
        const cycle=fract(j/(rich?4:3)+q*3);
        for(let i=0;i<steps;i++){
          const v=this.seeds[80+i+j*81],u=i/steps;
          const tr=fract(cycle-u*.134),h=.996-.958*tr;
          const phi=h*tau*2.22+2.17+az;
          const r=.032+.452*pow(h,1.08);
          const light=sat(8*min(tr,1-tr))*(1-u)*(1-u);
          this.add(f,h+u*.021*(v[2]-.5),phi,r+.018*(v[4]-.5)*u,i===0?.094:.0032+.0056*v[3],light*(i<=3?1:.91),i===0?2:0,j%2?4:1,j);
        }
      }
    }
    paint(g,front,quiet=1){
      if(!front)onIce(g,this.stage,this.ice,this.blot,this.time,this.wave,this.lite,this.rich,this.field,quiet);
      const p=this.rows,brush=this.blot,pal=this.col;
      g.save();g.globalCompositeOperation='lighter';
      const near=front?1:0;
      for(let i=0;i<this.count*8;i+=8){
        if(p[i+4]!==near)continue;
        const x=p[i],y=p[i+1],d=p[i+2],power=p[i+3]*quiet,k=p[i+6],kind=p[i+5];
        if(kind===3){
          dot(g,brush[0][1],x,y,d*5.4,power*.52);
          gem(g,x,y,d,pal,p[i+7],power);
          dot(g,brush[1][1],x-d*.09,y-d*.13,d*2.38,power*.68);
        }else{
          dot(g,brush[k][kind],x,y,max(kind===0?1.22:2.2,d),power);
          if(kind===2&&power>.27){
            W.sparkle(g,x,y,d*.397,pal[1],p[i+7]+.19,power*.82);
            dot(g,brush[k][1],x,y,d*1.66,power*.54);
          }
        }
      }
      g.restore();
    }
  }
  // An occasional six-armed ice crystal passes close to the window. The
  // orbit is shared by the two displays. Leave the lettering and stag clear.
  function iceFlakes(g,f,sprites,seeds,t,lite,style){
    const s=f.treeH,w=f.W,h=f.H,rich=style===2;
    const n=(f.split?17:f.portrait?8:12)+(rich?6:0);
    const ticks=(t%144)/144;
    g.save();g.globalCompositeOperation='lighter';
    for(let i=0;i<(lite?Math.ceil(n*.58):n);i++){
      const a=seeds[51+i],u=fract(a[1]+ticks*(5+i%4)),z=a[2];
      const wind=tau*(ticks*(6+i%5)+a[0]),X=w*fract(a[0]+.062*u+.012*sin(wind)),Y=h*(1.14*u-.07);
      if(X<f.D-s*.083||X>f.D+f.w+s*.083)continue;
      const fade=sat(min(u,1-u)*6);
      const typeMask=max(abs(X-f.headingX)/(f.headingW*.56),abs(Y-.312*h)/(.322*h));
      const silhouette=sat((abs(X-f.treeX)/s-.42*(Y-f.treeY)/s-.014)*8);
      const alpha=fade*(.11+.28*z)*(.18+.82*sat((typeMask-.89)*3))*(.25+.75*silhouette);
      if(alpha<.028)continue;
      const r=s*(.011+.019*z),yaw=wind+i,fall=.5+.5*cos(tau*ticks*13+a[3]*tau);
      dot(g,sprites[0],X,Y,r*2.48,alpha*.29);
      g.save();g.translate(X,Y);g.rotate(yaw);g.scale(.51+.49*fall,1);
      g.strokeStyle='#dcfaff';g.globalAlpha=alpha;g.lineCap='round';
      g.lineWidth=max(.63,r*.075);g.beginPath();
      for(let k=0;k<6;k++){
        g.moveTo(0,0);g.lineTo(0,r);
        for(let j=0;j<2;j++){
           const h0=(.37+j*.285)*r,b=(.258-j*.087)*r;
           g.moveTo(-b,h0+b);g.lineTo(0,h0);g.lineTo(b,h0+b);
        }
        g.moveTo(0,.207*r);g.lineTo(.179*r,.104*r);g.rotate(PI/3);
      }
      g.stroke();g.restore();
      dot(g,sprites[0],X,Y,r*.54,alpha*1.35);
    }
    for(let i=0;i<(lite?14:rich?48:31);i++){
      const a=seeds[116+i],u=fract(a[0]+ticks*(4+i%8)),X=w*fract(a[2]+u*.084+.019*cos(u*tau+a[4]*12));
      if(X<f.D-s*.08||X>f.D+f.w+s*.08)continue;
      const Y=h*(u*1.2-.1),blur=pow(a[1],3.1);
      const proximity=sat((abs(X-f.headingX)/f.headingW-.38)*4+abs(Y/h-.34)-.014);
      const power=sin(PI*u)*(.20+.57*proximity)*(.83-.56*blur);
      const d=s*(.0031+.023*blur);
      dot(g,sprites[i%5?5:0],X,Y,d,power);
      dot(g,sprites[i%5?3:1],X,Y,d*4.6,power*.72);
    }
    g.restore();
  }
  W.iceFlakes=iceFlakes;W.Stardust=Stardust;
})(window.Winter);

