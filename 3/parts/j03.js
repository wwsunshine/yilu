
(function(W){
'use strict';
W.Wish.varyings=`
 attribute vec4 aHeart;
 attribute vec4 aWind;
 uniform vec4 screen;
 uniform vec4 space;
 uniform vec4 event;
 uniform vec4 spin;
 uniform vec4 warmth;
`;
// All arithmetic here is in units of fir height. Fireflies leave their
// individual branches, take up a position inside the beating volume,
// then fan out in perspective and curve back along the reverse spiral.
W.Wish.morph=`
    vec2 point=vec2(x*lens,v);
    float age=event.x;
    if(age>-.59){
      float seed=aWind.w;
      float rnd=aWind.z;
      float h=aPoint.y;
      float p=smoothstep(0.,1.27,age-h*.48-seed*.22);
      float k=smoothstep(0.,1.68,age-4.98-h*.37-.27*seed);
      float b=smoothstep(0.,2.06,age-9.35-h*.48-.4*seed);
      float open=p*(1.-b);
      
      
      float spark=fract(aLight.w*5.462);
      float fire=fract(aLight.w*33.516);
      float phase=6.2831853*seed;
      
      vec3 a=aHeart.xyz;
      float sc=spin.x;
      float sn=spin.y;
      float hx=sc*a.x-sn*a.z;
      float hz=sn*a.x+sc*a.z;
      float hy=a.y+hz*spin.z;
      vec2 heart=vec2(hx,hy)*event.z/(1.-hz*.37);
      heart+=vec2(.004*sin(phase+time*.76),spin.w+.004*cos(time*1.22+phase));
      float swell=4.*p*(1.-p);
      float wide=4.*k*(1.-k);
      float tail=4.*b*(1.-b);
      vec2 ripple=vec2(cos(phase),sin(phase));
      float zoom=.78+.64*rnd*rnd+.061*sin(phase+time*.58)+.4*smoothstep(6.4,10.45,age)*rnd;
      vec2 plane=vec2(.5)+(aWind.xy-.5)*zoom;
      vec2 sky=plane*space.xy-space.zw;
      float layer=rnd*rnd;
      sky+=vec2(.049+.108*layer,.039+.13*layer)*vec2(cos(.49*time+phase),sin(.64*time+phase));
      // Give foreground points an arced return path without forcing all
      // of the far left particles through a narrow column at the seam.
      float swing=(1.-p)*1.3*seed+wide*(seed-.5)*1.7;
      vec2 turn=vec2(cos(swing)*heart.x-sin(swing)*heart.y,sin(swing)*heart.x+cos(swing)*heart.y);
      vec2 next=mix(point,turn,p)+swell*(.034+.28*rnd)*ripple;
      next=mix(next,sky,k)+wide*.18*ripple;
      point=mix(next,point,b)+tail*(.029+seed*.324)*vec2(cos(phase+b*2.37),sin(phase+b*2.37));
      float pulse2=pow(max(0.,sin(phase+time*(1.27+2.96*spark))),12.);
      float rim=aHeart.w;
      float edge=smoothstep(.60,.95,rim);
      // The inner chamber is translucent, with a thin polished rim.
      vec3 candle=mix(pal[3],pal[4],smoothstep(-.19,.18,-a.y+hz*.22));
      vec3 emerald=mix(pal[1],pal[2],.47+.49*rim);
      vec3 gild=mix(candle,emerald,1.-smoothstep(.08,.31,seed+.14*hz));
      gild=mix(gild,pal[6],smoothstep(.75,.97,spark)*.92+edge*.18);
      vec3 frost=mix(pal[2],pal[6],.36+.63*fire);
      vec3 celestial=seed>.63?candle:frost;
      color=mix(color,mix(gild,celestial,k),open);
      float lit=.68+.32*sin(phase+time*(1.+fire))+.49*pulse2;
      float nearLight=clamp(.54+1.64*hz,.17,1.);
      float power=(.155+.54*nearLight+.105*edge)*(.41+.67*fire)*lit;
      float count=warmth.x;
      float size=(.72+.97*fire+1.52*pow(spark,6.))*(1.+.55*hz+.29*pulse2);
      float fog=.22+.75*pow(rnd,3.);
      float starSize=(.69+2.55*pow(rnd,5.)+1.54*pow(fire,7.))*(.86+.48*pulse2);
      float intensity=mix(power*(1.+event.w*.26),(.19+.72*fire)*fog*lit,k);
      float dd=mix(size,starSize,k);
      if(spark>.989){
        dd*=4.7+3.1*pulse2;
        intensity*=1.+pulse2*.5;
      }
      // Taper the density during the opening instead of a white flash.
      float moveDim=1.-.24*swell-.15*tail;
      float crest=pow(max(0.,cos(9.*a.y+time*3.8+a.x*3.5)),10.);
      float polish=.32*crest+.26*edge;
      dd*=mix(1.35+polish,1.34,k);
      intensity*=mix(1.81+polish,1.78,k);
      if(spark>.9975&&k<.9){dd*=1.45;intensity*=1.2;}
      color=mix(color,pal[3],.33*open*(1.-k)*(1.-edge));
      color=mix(color,pal[3]*vec3(1.,.86,.73),.39*open*(1.-k)*(1.-edge)*smoothstep(-.26,.1,a.y));
      color=mix(color,pal[1],.54*open*(1.-k)*smoothstep(.58,.93,fire)*smoothstep(.15,.42,abs(a.x)));
      intensity*=1.-.39*open*(1.-k)*smoothstep(.398,.456,a.y);
      gain=mix(gain,intensity*count,open)*moveDim;
      if(open>.16)kind=spark>.989?(spark>.998?4.:2.):.0;
      float s2=clamp(dd*dims.y,1.26,88.);
      gain*=mix(1.,min(1.,.25+dd*dims.y*.75),open);
      gl_PointSize=mix(gl_PointSize,s2,open);
    }
    gl_Position=vec4(screen.xy+point*screen.zw,0.,1.);
`;
})(window.Winter);

