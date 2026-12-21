
// 36 photographed positions. Each sector has a midpoint map of photographed edges, details and occlusions.
// Only the three textures around the current angle are needed by the renderer.
(function(W){
'use strict';
const wrap=i=>((i%36)+36)%36;
const vs='attribute vec2 p; varying vec2 uv; void main(){uv=p*vec2(.5,-.5)+.5;gl_Position=vec4(p,0.,1.);}';
const fs=`
precision highp float;
varying vec2 uv;
uniform sampler2D poseA,poseB,path;
uniform float u;
vec3 shift(vec2 p){
 vec3 raw=texture2D(path,p).rgb;
 return vec3((raw.xy*255.-128.)/vec2(1164.8,2304.),raw.b);
}
void main(){
 vec2 q=uv;
 for(int k=0;k<5;k++)q=uv+(.5-u)*shift(q).xy;
 vec3 d=shift(q);
 vec4 x=texture2D(poseA,uv-u*d.xy),y=texture2D(poseB,uv+(1.-u)*d.xy);
 // Preserve fine lines near genuine occlusion boundaries.
 float score=clamp(d.b*.65+abs(x.a-y.a),0.,1.);
 float m=mix(u,smoothstep(.18,.82,u),score*.76);
 gl_FragColor=mix(x,y,m);
}
`;
class Renderer{
 constructor(){
   this.el=document.createElement('canvas');
   const gl=this.gl=this.el.getContext('webgl',{antialias:false,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,depth:false,stencil:false});
   if(!gl)return;
   const program=gl.createProgram();
   for(const [src,type] of [[vs,gl.VERTEX_SHADER],[fs,gl.FRAGMENT_SHADER]]){
     const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
     if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
     gl.attachShader(program,s);gl.deleteShader(s);
   }
   gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Orbit shader unavailable');
   gl.useProgram(program);
   const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   const pos=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
   this.u=gl.getUniformLocation(program,'u');
   this.bindings=[];
   for(const [i,name] of ['poseA','poseB','path'].entries()){
     gl.uniform1i(gl.getUniformLocation(program,name),i);
     const tex=gl.createTexture();this.bindings.push({tex,img:null});
     gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex);
     for(const v of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,v,gl.LINEAR);
     for(const v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,v,gl.CLAMP_TO_EDGE);
   }
   gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
   gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
   this.el.addEventListener('webglcontextlost',()=>{this.gl=null});
 }
 interpolate(a,b,path,u){
   const gl=this.gl;
   if(!gl||gl.isContextLost())return u<.5?a:b;
   if(this.el.width!==a.width||this.el.height!==a.height){
     this.el.width=a.width;this.el.height=a.height;gl.viewport(0,0,a.width,a.height);
   }
   const tex=this.bindings;
   if(tex[1].img===a||tex[0].img===b)[tex[0],tex[1]]=[tex[1],tex[0]];
   const imgs=[a,b,path];
   for(let i=0;i<3;i++){
     gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[i].tex);
     if(imgs[i]!==tex[i].img){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,imgs[i]);tex[i].img=imgs[i]}
   }
   gl.uniform1f(this.u,u);gl.drawArrays(gl.TRIANGLES,0,3);return this.el;
 }
}
class Orbit{
 constructor(){
   this.model=-1;this.cache=new Map();this.current=0;this.drag=null;this.offset=0;
   this.manual=null;this.gpu=null;this.progress=false;this.last=null;
 }
 select(m){
   if(m===this.model)return;
   this.model=m;this.keepAll=false;this.last=null;this.cache.clear();this.drag=null;this.current=0;this.manual=null;this.offset=0;
 }
 load(id){
   id=wrap(id);
   if(!this.cache.has(id)){
     const entry={src:null,flow:null};this.cache.set(id,entry);
     const [photo,flow]=W.views[this.model][id];
     const load=(url,key)=>new Promise(done=>{
       const request=attempt=>{
         if(this.cache.get(id)!==entry){done(false);return}
         const img=new Image();img.decoding='async';
         img.onload=()=>{entry[key]=img;done(true)};
         img.onerror=()=>{
           if(attempt>=2||this.cache.get(id)!==entry){done(false);return}
           setTimeout(()=>request(attempt+1),[290,910][attempt]+(id%6)*47);
         };
         img.src=url;
       };
       request(0);
     });
     entry.ready=Promise.all([load(photo,'src'),load(flow,'flow')]);
   }
   return this.cache.get(id);
 }
 prep(k){
    const b=Math.floor(wrap(k));
    for(const i of [0,1,2,-1,3,-2])this.load(b+i);
    if(this.cache.size>11){
      for(const i of this.cache.keys())if(Math.min(wrap(i-b),wrap(b-i))>4)this.cache.delete(i);
    }
 }
 async preload(){
   await Promise.all(Array.from({length:36},(_,i)=>this.load(i).ready));this.keepAll=true;
 }
 angle(t,o,clock){
   if(this.drag!==null)return wrap(this.drag);
   if(!o.turn)return o.angle||0;
   const a=clock.premiere;
   if(a!==null&&a!==undefined&&a>=0){
     // Clear three-quarter view first, then a full turn, returning to the regular pace.
     const n=Math.max(0,a-1.05);
     return wrap((o.angle||0)+n*36/o.period);
   }
   if(this.start===undefined)this.start=t;
   return wrap((o.angle||0)+(t-this.start)*36/o.period+this.offset);
 }
 restart(t){this.start=t;this.offset=0;this.drag=null;}
 sample(m,k,lite){
   this.select(m);
   k=wrap(k);this.current=k;
   const i=Math.floor(k),u=k-i;
   if(!this.keepAll)this.prep(k);
   const A=this.load(i),B=this.load(i+1);
   if(!A.src&&!B.src)return this.last;
   let image=u<.5?(A.src||B.src):(B.src||A.src);
   if((!lite||this.gpu)&&u>.003&&u<.997&&A.src&&B.src&&A.flow){
      if(this.gpu===null){try{this.gpu=new Renderer()}catch(e){this.gpu=false}}
      if(this.gpu&&this.gpu.gl){try{image=this.gpu.interpolate(A.src,B.src,A.flow,u)}catch(e){this.gpu=false}}
   }
   this.last=image;this.progress=!!(this.gpu&&this.gpu.gl&&image===this.gpu.el);
   return image;
 }
}
W.Orbit=Orbit;
})(window.Winter);

