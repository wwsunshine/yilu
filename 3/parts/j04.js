
/* The tree is built out of boughs, suspended lights, and two separate coils of gold dust.
   Project the same generated coordinates in WebGL and in the Canvas fallback. */
(function(W){
  'use strict';
  const PI=Math.PI, tau=2*PI,{sin,cos,pow,sqrt}=Math;
  const palettes=[
    ['#11725a','#20ca8d','#95e7b2','#ffac43','#ffe6a0','#ff4d28','#fff8e3'],
    ['#1953ac','#329deb','#79f7ff','#75c7ff','#c7faff','#b688ff','#fafcff'],
    ['#9c2450','#ff5380','#ffacaf','#ff985e','#ffd39b','#ff2f72','#fff2e5']
  ];
  const VERT=`
  precision highp float;
  attribute vec4 aPoint;
  attribute vec4 aLight;
  ${W.Wish.varyings}
  uniform vec3 pal[7];
  uniform vec2 rot;
  uniform vec2 dims;
  uniform float time;
  uniform float wave;
  varying vec3 color;
  varying float gain;
  varying float kind;
  void main(){
    float t=aPoint.y;
    float x=aPoint.x*rot.x-aPoint.z*rot.y;
    float z=aPoint.x*rot.y+aPoint.z*rot.x;
    float lens=1.0/(1.0-z*0.24);
    float v=((t-.5)*lens+z*.111);
    float side=clamp(z/(.025+t*.39),-1.0,1.0);
    float pulse=sin(aLight.w*3.0+time*(.74+1.84*fract(aLight.w*7.24)));
    float glisten=pow(max(0.,pulse),14.);
    kind=aLight.x;
    float d=aPoint.w*lens;
    float illuminated=exp(-pow(abs(t-wave)*11.,2.0));
    float a=aLight.z*(.23+.77*smoothstep(-.71,.64,side));
    if(kind>7.5){
      float front=smoothstep(-.48,.48,side);
      a=aLight.z*(.104+.922*front)*(.62+.27*pulse+.34*glisten);
      d*=.96+.23*glisten;
      float shimmer=.0025*sin(aLight.w+time*1.24);
      x*=1.+shimmer+.032*illuminated;
      v+=shimmer+.009*illuminated*side;
    }
    else if(kind>4.5){
      float pearly=pow(max(0.,pulse),4.);
      float halo=kind>5.5 ? smoothstep(-.99,-.1,side) : 1.;
      float rim=smoothstep(.30,.72,abs(x)/(.025+t*.43));
      a=aLight.z*(.20+.80*max(halo,rim))*(.33+.34*(pulse+1.)+.5*pearly);
      if(kind<5.5)a*=.43+.5*smoothstep(-.45,.79,side);
      d*=.87+.26*pearly+.40*glisten;
      if(kind>5.5){
        float rad=.012*sin(aLight.w*6.+time*1.31)+.072*illuminated;
        x*=1.+rad;
        v+=.005*sin(aLight.w+time*.8)+.017*illuminated*side;
      }
    }
    else if(kind<.5){a*=.83+.16*pulse;d*=1.+.09*pulse;}
    else if(kind<1.5){a*=.72+.28*pulse;}
    else {
      a*=.81+.18*pulse+.27*glisten;
      if(kind>3.5)d*=.58+.67*glisten;
      if(kind>2.5)a*=smoothstep(-.86,-.06,side);
    }
    color=pal[int(aLight.y+.1)];
    color=mix(color,vec3(1.,.91,.75),illuminated*.24);
    d*=1.+.26*illuminated;
    float sz=d*dims.y;
    gl_PointSize=clamp(sz,1.2,92.0);
    gain=a*min(1.,sz*.81)*(1.+1.09*illuminated);
    ${W.Wish.morph}
  }`;
  const FRAG=`
  precision mediump float;
  varying vec3 color;
  varying float gain;
  varying float kind;
  void main(){
    vec2 p=(gl_PointCoord-.5)*2.;
    float d=length(p);
    if(d>1.)discard;
    float l=0.;
    vec3 c=color;
    if(kind>4.5){
      if(kind<6.5||kind>7.5){
        l=1.-smoothstep(.14,.97,d);
        c=mix(c,vec3(1.,.98,.91),.22*(1.-d));
      }else{
        l=.98*(1.-smoothstep(.065,.235,d))+.54*exp(-d*4.4);
        c=mix(c,vec3(1.,.98,.93),.64*(1.-smoothstep(.02,.18,d)));
      }
    }
    else if(kind<.5) l=1.-smoothstep(.09,1.,d);
    else if(kind<1.5) l=(1.-smoothstep(.21,.79,d))*.78+max(0.,1.-d)*.22;
    else if(kind<2.5) {
      l=.78*exp(-d*6.)+.7*(1.-smoothstep(.05,.20,d))+.11*pow(1.-d,2.);
      c=mix(c,vec3(1.,.94,.83),1.-smoothstep(.0,.13,d));
    } else if(kind<3.5){
      float q=length(p-vec2(-.107,-.112));
      float ball=(1.-smoothstep(.32,.38,d));
      l=ball*(.62+.41*smoothstep(.05,.41,d))+.24*(1.-d);
      c+=vec3(.75,.9,1.)*(1.-smoothstep(.01,.118,q));
    } else {
      vec2 t=abs(p);
      float spark=exp(-min(t.x,t.y)*56.)*pow(max(0.,1.-d),2.);
      l=exp(-d*6.)+.76*(1.-smoothstep(.015,.115,d))+.84*spark;
      c=mix(c,vec3(1.,.95,.79),1.-smoothstep(.0,.09,d));
    }
    vec3 col=c*l*gain;
    gl_FragColor=vec4(col,max(col.r,max(col.g,col.b)));
  }`;
  function coordinates(){
    const rng=W.random(761216),p=[];
    function add(t,az,r,d,k,color,a){
      if(t<.004||t>1.017)return;
      p.push(r*cos(az),t,r*sin(az),d,k,color,a,rng()*tau);
    }
    const noise=()=>(rng()+rng()+rng()-1.5);
    // Twelve separate layers of branches, with an upturned tip and a fringe of needles.
    for(let tier=0;tier<14;tier++){
      let h=(tier+1)/14,N=13+Math.floor(25*h),radius=.02+pow(h,1.18)*.367;
      for(let twig=0;twig<N;twig++){
        let a=(twig+rng()*.69)*tau/N+tier*2.4;
        const bend=(rng()-.5)*.32,len=radius*(.84+.19*rng()),dy=(rng()-.5)*.032;
        for(let j=0;j<70;j++){
          const q=sqrt(rng()),az=a+bend*q+noise()*(.38-.238*q),r=len*(.135+.865*q);
          const t=h+dy-(1.-q)*(.09+.22*h)-pow(q,3)*.018+noise()*.034;
          const choose=rng(),shade=choose>.963?3:choose>.865?2:choose>.345?1:0;
          add(t,az,r,(1.18+rng()*2.56)*(.64+.36*q),0,shade,(shade===0?.46:.61)*(.55+.55*q));
        }
      }
    }
    for(let j=0;j<3950;j++){
      const t=pow(rng(),.78)*.972+.004;
      add(t,tau*rng(),(.018+.365*pow(t,1.13))*(.71+.32*rng()),1.1+rng()*2,1,j%6?4:1,.41+.5*rng());
    }
    // Champagne-gold sweep with a denser filament and surrounding floating flecks.
    for(let j=0;j<9850;j++){
      let t=pow(rng(),.78),a=t*tau*4.08+.29+.24*sin(t*10);
      let r=.008+.404*pow(t,1.12);
      let offset=j%4===0?(.019+.012*sin(t*27))*(.22+.78*t):0;
      let e=noise()*(j%4===0?.005:j%4===1?.032:.014)*(.48+.52*t);
      add(t+offset+e,a,r+noise()*.008,1+rng()*2.08,1,j%4?3:4,.59+rng()*.3);
      if(j%25===0)add(t+offset+e,a,r,9+rng()*16,j%125===0?4:2,j%3?4:3,.76);
    }
    const goldenAngle=PI*(3-sqrt(5));
    for(let j=0;j<720;j++){
      let t=.012+pow((j+rng())/721,.79)*.963,az=j*goldenAngle,r=(.011+.367*pow(t,1.12))*(.89+.15*rng());
      let roll=rng(),color=roll<.22?3:roll<.74?4:roll<.9?6:2;
      add(t,az,r,(9+pow(rng(),1.85)*30)*(.63+.44*t),j%7?2:4,color,.82+.36*rng());
    }
    for(let j=0;j<126;j++){
      const t=.028+sqrt((j+.2)/126)*.928,az=j*goldenAngle+.2,r=.01+.368*pow(t,1.13);
      const k=j%4?5:3,d=(12+15*rng())*(.7+.3*t);
      add(t,az,r,d,3,k,1.18);add(t,az,r,d*2.7,2,k,.40);
    }
    return new Float32Array(p);
  }
  // Points sampled on the tips of irregular curved boughs. Each pass covers
  // the entire tree, so lower detail levels keep the same silhouette.
  function frost(){
    const rng=W.random(12071612), out=[],n=21600;
    const noise=()=>rng()+rng()+rng()-1.5;
    for(let i=0;i<n*2;i++){
      const index=i%30,dense=i>=n;
      let h,a,r,scale,gain,color,kind;
      if(index<6){
        // Icicles gather in cusps under the scalloped rims of the branches.
        const j=Math.floor(8*Math.sqrt(rng())),v=(j+1)/8;
        a=tau*rng();
        const tip=Math.pow(.5+.5*cos(a*(5+j)+j*2.37),1.4);
        const spread=.48+.52*v;
        h=v-.060+(.043*tip+.012*sin(a*3+j)+noise()*.022)*spread;
        r=.013+.373*pow(v,1.17)+(.018*tip+.018*noise())*spread;
        gain=(.33+.51*rng())*(.72+.28*tip);
        color=rng()<.09?4:rng()<.66?2:1;
        scale=(1.45+2.41*rng())*spread;
        kind=5;
      }else if(index<11){
        // A distant arc of champagne and ice, with a luminous spine and
        // quieter windblown grains along its edges.
        const v=.02+.945*pow(rng(),.77),spread=.34+.66*v;
        const plume=rng()<.38;
        a=v*tau*2.22+2.17+.18*sin(v*9.2)+noise()*(plume?.15:.036);
        r=.032+.452*pow(v,1.08)+spread*(noise()*(plume?.052:.017));
        h=v+noise()*(plume?.056:.012)*spread;
        scale=1.44+2.43*rng();
        color=rng()<.12?2:rng()<.5?3:rng()<.8?4:6;
        gain=(plume?.36:.54)+.34*rng();
        kind=6;
      }else if(index===11){
        h=.042+.899*pow(rng(),.78);
        a=tau*rng();r=.023+.41*pow(h,1.14)+pow(rng(),2)*(.067+.071*h);
        gain=.43+.40*rng();color=rng()<.38?2:rng()<.66?4:6;
        scale=3.5+10.3*pow(rng(),2);kind=7;
      }else{
        // The same four turns as the existing gold wire. A broken core of
        // champagne light is wrapped in a translucent layer of frost.
        const v=.015+.934*pow(rng(),.732),z=.48+.52*v;
        const bright=index%3===0;
        const flare=.5+.5*cos(49.8*v-1.75);
        const w=(.77+.29*flare)*z;
        const cross=rng()*tau+v*58.8;
        const d=(bright?.006:.012+.026*rng())*w;
        a=v*tau*4.08+.29+.24*sin(v*10)+.016*noise();
        r=.014+.410*pow(v,1.12)+d*cos(cross)+.010*noise()*w;
        h=v+sin(cross)*d*.92+noise()*.012*w+.006*sin(47*v);
        scale=(1.29+2.01*rng())*(.70+.30*z);
        gain=(bright?.55:.38)+.42*rng();
        color=bright?(rng()<.74?4:6):rng()<.4?2:rng()<.32?4:6;
        kind=8;
      }
      r=Math.max(.003,Math.min(.53,r));
      h=Math.min(.96,Math.max(.017,h));
      out.push(r*cos(a),h,r*sin(a),scale,kind,color,gain*(dense?.69:1),rng()*tau);
    }
    return new Float32Array(out);
  }

  const countFor=(n,lite,style)=>n+(!style?0:style===2?(lite?10800:43200):(lite?6000:21600));
  function build(canvas,data,baseCount,paths){
    let gl;
    try{
      gl=canvas.getContext('webgl',{antialias:false,alpha:true,premultipliedAlpha:true,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
      if(!gl)return null;
      const program=gl.createProgram();
      for(let i=0;i<2;i++){
        const s=gl.createShader(i===0?gl.VERTEX_SHADER:gl.FRAGMENT_SHADER);
        gl.shaderSource(s,i===0?VERT:FRAG);gl.compileShader(s);
        if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(program,s);gl.deleteShader(s);
      }
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
      ['aPoint','aLight'].forEach((name,i)=>{ const id=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,4,gl.FLOAT,false,32,i*16) });
      const attr=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,attr);gl.bufferData(gl.ARRAY_BUFFER,paths,gl.STATIC_DRAW);
      ['aHeart','aWind'].forEach((name,i)=>{const id=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,4,gl.FLOAT,false,32,i*16)});
      const uni=n=>gl.getUniformLocation(program,n),loc={screen:uni('screen'),event:uni('event'),spin:uni('spin'),space:uni('space'),warmth:uni('warmth'),rot:uni('rot'),dims:uni('dims'),time:uni('time'),wave:uni('wave'),pal:uni('pal[0]')};
      gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.clearColor(0,0,0,0);
      let last=-1;
      return (ctx,angle,t,wave,choice,lite,style,pose)=>{
        let res=canvas.width;
        gl.viewport(0,0,res,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT);
        if(last!==choice){
          let rgb=[];
          for(let hex of palettes[choice]){
            const num=parseInt(hex.slice(1),16);rgb.push((num>>16)/255,((num>>8)&255)/255,(num&255)/255);
          }
          gl.uniform3fv(loc.pal,new Float32Array(rgb));last=choice;
        }
        gl.uniform2f(loc.rot,cos(angle),sin(angle));
        if(pose){
          const f=ctx,H=f.H,S=f.treeH,X=f.treeX,Y=f.treeY+.5*S;
          gl.uniform4f(loc.screen,2*(X-f.D)/f.w-1,1-2*Y/H,2*S/f.w,-2*S/H);
          gl.uniform4f(loc.space,f.W/S,H/S,X/S,Y/S);
          gl.uniform4f(loc.event,pose.a,pose.open,pose.scale,pose.beat);
          gl.uniform4f(loc.spin,cos(pose.yaw),sin(pose.yaw),pose.tilt,pose.rise);
          gl.uniform4f(loc.warmth,lite?1.27:1.,0,0,0);
          gl.uniform2f(loc.dims,.632,canvas.height*S/(570*H));
        }else{
          gl.uniform2f(loc.dims,.632,res/(1.264*570));
          gl.uniform4f(loc.screen,0,0,1/.632,-1/.632);gl.uniform4f(loc.event,-4,0,0,0);
        }
        gl.uniform1f(loc.time,t);gl.uniform1f(loc.wave,wave);
        gl.drawArrays(gl.POINTS,0,countFor(baseCount,lite,style));
      };
    }catch(e){console.info('启用兼容渲染',String(e));return null}
  }
  // This path does not require WebGL or an external library.
  function compatible(canvas,points,baseCount,paths){
    const g=canvas.getContext('2d');
    let palette=-1,atlas;
    return function(f,angle,t,wave,choice,lite,style,pose){
      if(palette!==choice){
        palette=choice;
        atlas=palettes[choice].map(col=>[W.light(col,0),W.light(col,0),W.light(col,1),W.light(col,3),W.light(col,2)]);
      }
      let size=canvas.width,scale=size/1.264,sa=sin(angle),ca=cos(angle);
      g.clearRect(0,0,size,canvas.height);g.globalCompositeOperation='lighter';
      if(pose){
        const scaleX=canvas.width/f.w,scaleY=canvas.height/f.H;
        scale=f.treeH*scaleY;
        const cx=(f.treeX-f.D)*scaleX,cy=(f.treeY+.5*f.treeH)*scaleY;
        if(pose.a>.08&&pose.a<12.29){
           W.Wish.software(g,points,paths,countFor(baseCount,lite,style),pose,angle,lite,f,{cx,cy,actual:scale,user:f.treeH,wave},atlas);g.globalAlpha=1;return;
        }
        g.save();g.translate(cx-size*.5,cy-size*.5);
      }
      const end=countFor(baseCount,lite,style)*8;
      for(let j=0;j<end;j+=8){
        let k=points[j+4];
        if(k<2&&j%(lite?56:24))continue;
        if(k>=5&&(j/8)%(lite?11:7))continue;
        let x=points[j]*ca-points[j+2]*sa,z=points[j]*sa+points[j+2]*ca,h=points[j+1];
        let depth=1/(1-.24*z),side=z/(.025+h*.39);
        if(k>=5){
          if(side<-.47&&Math.abs(x)<.02+.35*h)continue;
          const q=.54+.46*sin(t*1.52+points[j+7]*3.7);
          const v=Math.max(0,1-Math.abs(h-wave)*10);
          const d=Math.max(1.1,points[j+3]*scale/570*depth*(1.23+.61*q+.5*v));
          g.globalAlpha=Math.min(1,points[j+6]*(.31+.62*q)*(k===5?.72:1.02)*(1+.63*v));
          g.drawImage(atlas[points[j+5]][k===7?2:0],size*.5+scale*x*depth*(1+.072*v)-d/2,size*.5+scale*((h-.5)*depth+.111*z)-d/2,d,d);
          continue;
        }
        if(side<-.56 && k>=2)continue;
        const pulse=.8+.19*sin(t*1.67+points[j+7]*3.7);
        const strength=1+.56*Math.max(0,1-Math.abs(h-wave)*8);
        let d=Math.max(1,points[j+3]*scale/570*depth*(k<2?(lite?2.12:1.54):.94)*(k===4?pulse:1)*strength);
        let a=points[j+6]*W.clamp(.68+.75*side,.28,1)*pulse*strength;
        g.globalAlpha=Math.min(1,a*(k===1?1.24:1));
        g.drawImage(atlas[points[j+5]][k],size*.5+scale*x*depth-d/2,size*.5+scale*((h-.5)*depth+.111*z)-d/2,d,d);
      }
      if(pose)g.restore();g.globalAlpha=1;
    };
  }
  class Fir {
    constructor(parent){
      this.holder=parent;
      const pine=coordinates(),extra=frost();
      this.baseCount=pine.length/8;
      this.data=new Float32Array(pine.length+extra.length);
      this.data.set(pine);this.data.set(extra,pine.length);
      this.paths=W.Wish.targets(this.data.length/8);this.setRenderer(false);
    }
    setRenderer(forceCPU){
      this.el=document.createElement('canvas');
      const gpu=!forceCPU&&build(this.el,this.data,this.baseCount,this.paths);
      // Once WebGL has claimed a canvas, a failed shader cannot hand its context to 2D.
      if(!gpu&&!forceCPU)this.el=document.createElement('canvas');
      this.gpu=!!gpu;
      if(gpu)this.el.addEventListener('webglcontextlost',e=>{e.preventDefault();this.setRenderer(true);if(this.f)this.fit(this.f,this.ratio,this.lite,this.full)});
      this.draw=gpu||compatible(this.el,this.data,this.baseCount,this.paths);
      this.holder.textContent='';this.holder.appendChild(this.el);
    }
    fit(f,ratio,lite,full=false){
      this.f=f;this.ratio=ratio;this.lite=lite;
      this.full=full;
      if(full){
        this.holder.hidden=false;
        const d=Math.min(ratio,Math.sqrt((lite?1190000:this.gpu?3300000:1850000)/(f.w*f.H)),4096/f.w,2560/f.H);
        this.el.width=Math.round(f.w*d);this.el.height=Math.round(f.H*d);
        Object.assign(this.el.style,{width:f.w+'px',height:f.H+'px',left:'0px',top:'0px'});
        return;
      }
      this.holder.hidden=!f.drawTree;
      if(!f.drawTree)return;
      let length=f.treeH*1.264;
      const res=Math.max(96,Math.min(Math.round(length*ratio),lite?870:this.gpu?1920:1380));
      this.el.width=this.el.height=res;
      Object.assign(this.el.style,{width:length+'px',height:length+'px',left:(f.treeX-f.D-length*.5)+'px',top:(f.treeY+f.treeH/2-length*.5)+'px'});
    }
  }
  W.Fir=Fir;W.firPointCount=countFor; W.palettes=palettes;
})(window.Winter);

