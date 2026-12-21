
(function(W){
 'use strict';
 const {min,max,sin,cos,pow,PI,exp}=Math,tau=PI*2;
 const {halo,dot,light,faded,clamp,random}=W;
 const {star}=W.inlay;
 const smooth=(v,a=0,b=1)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
 const loop=(v,d)=>((v%d)+d)%d;
 const swatches=[
  {pale:'#fff7fc',gold:'#f4bcf5',hot:'#fe86ab',cool:'#84caff',warm:'#ffdef3',rich:'#fa5661'},
  {pale:'#f0fbff',gold:'#adf3ff',hot:'#758eff',cool:'#bae4ff',warm:'#cceeff',rich:'#9797fb'},
  {pale:'#fff4e8',gold:'#ffbe9e',hot:'#ff668e',cool:'#dfa3ff',warm:'#ffddd2',rich:'#fd6296'}];
 const urls={car0:W.views[0][0][0],car1:W.views[1][0][0],car2:W.views[2][0][0],bow:'./assets/bow.webp'};
 const lamps=new Map();
 function bulb(col,kind=1){let k=col+kind;if(!lamps.has(k))lamps.set(k,light(col,kind));return lamps.get(k)}
 function sparks(g,x,y,rad,c,a,twist=0){
   if(a<.005||rad<.2)return;
   dot(g,bulb(c),x,y,rad*2.55,a);
   g.save();g.translate(x,y);g.rotate(twist);g.scale(.74,1);
   star(g,0,0,rad,'#fffef8',a);g.rotate(PI/4);star(g,0,0,.55*rad,c,.8*a);g.restore();
 }
 function space(g,cx,cy,r,flat,color,strength){
    g.globalAlpha=1;halo(g,cx,cy,r,flat,color,strength);
 }
 W.fete={swatches,bulb,sparks,space,smooth,loop,url:key=>urls[key]};
})(window.Winter);

