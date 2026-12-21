
/* A curtain is sampled along a folded, moving bottom edge. Each atmospheric
   column starts there, leans out in perspective and disperses into violet.
   All sampling is done in the same world space on either side of the bezel. */
(function(W){
  'use strict';
  const {sin,cos,exp,min,max,floor,PI,pow}=Math, tau=2*PI;
  const {clamp,random,halo}=W;
  const saturate=n=>clamp(n,0,1);
  const ease=n=>(n=saturate(n),n*n*(3-2*n));
  const bell=x=>exp(-x*x);
  const palettes=[
    [[36,241,191],[40,154,251],[180,98,255]],
    [[56,209,255],[78,127,255],[226,128,250]],
    [[255,129,156],[163,84,219],[97,129,248]],
    [[245,136,107],[178,86,209],[92,119,255]]
  ];
  const masks=[0,1,2,3].map(i=>{
    const [rim,mid,veil]=palettes[i];
    const out=new Float32Array(512*3);
    for(let k=0;k<512;k++){
      const z=k/336-.21;
      const a=(.98*bell((z-.054)/.122)+.64*bell((z-.155)/.212))*ease((z+.106)*9.6);
      const b=bell((z-.32)/.28)*.93;
      const c=bell((z-.634)/.342)*.78;
      const fr=ease((1.23-z)*3.9)*ease((z+.207)*6.7);
      for(let j=0;j<3;j++)out[k*3+j]=(rim[j]*a+mid[j]*b+veil[j]*c)*fr;
    }
    return out;
  });
  // Hash noise for the diffuse galactic clouds. It is only evaluated at resize.
  const lattice=(()=>{
    const r=random(9917),v=new Float32Array(65536);
    for(let i=0;i<v.length;i++)v[i]=r();
    return v;
  })();
  function noise(x,y){
    const i=floor(x),j=floor(y);
    const f=ease(x-i),g=ease(y-j);
    let k=(i&255)+((j&255)<<8);
    let a=lattice[k],b=lattice[(k+1)&65535],c=lattice[(k+256)&65535],d=lattice[(k+257)&65535];
    return (a+(b-a)*f)*(1-g)+(c+(d-c)*f)*g;
  }
  function mist(x,y){
    let a=.512,v=0;
    for(let i=0;i<6;i++){
      v+=a*noise(x,y);
      let n=x*1.692-y*1.275+.93;
      y=x*1.275+y*1.692+.313;x=n;a*=.505;
    }
    return v;
  }
  function galaxy(g,f,o,p){
    const {W:w,H:h,portrait,split}=f;
    const s=document.createElement('canvas'),cw=s.width=clamp(Math.round(f.aspect*248),206,1152),ch=s.height=192;
    const c=s.getContext('2d'),a=c.createImageData(cw,ch);
    const rgb=a.data, stars=random(300121);
    const ny=o.scene==='n', pal=ny&&o.color===0?3:o.color;
    const cl=pal===0?[92,115,214]:palettes[pal][2];
    for(let y=0;y<ch;y++){
      const v=y/ch*.72;
      for(let x=0;x<cw;x++){
        const u=x/cw,k=(x+y*cw)*4;
        let xx=u*f.aspect*2.58,yy=v*2.58;
        const warp=mist(xx+72,yy+3),cloud=mist(xx*2.8+warp*1.65,yy*2.8+warp*2.75);
        const line=portrait?.875-1.08*u:split?.86-u*1.03:1.04-u*1.29;
        let d=(v-line)+.24*(warp-.53)+.078*(cloud-.55);
        const atten=(.59+.5*warp)*ease((.702-v)*6.2);
        const source=(.48*bell(d/.057)+.38*bell(d/.166)+.24*bell(d/.32))*atten;
        const fog=source*max(0,(cloud-.28)*2.1)*(.74+.42*stars());
        const lum=source*max(0,cloud-.56)*1.9;

        rgb[k]=cl[0]+lum*128;rgb[k+1]=cl[1]+lum*115;rgb[k+2]=cl[2]+lum*66;
        rgb[k+3]=(ny?40:72)*fog+lum*57;
      }
    }
    c.putImageData(a,0,0);
    g.save();g.globalCompositeOperation='screen';g.drawImage(s,0,0,w,h*.72);
    const spots=clamp(Math.round(f.aspect*2600),1700,11200);
    for(let i=0;i<spots;i++){
      const u=stars(),line=portrait?.875-1.08*u:split?.86-u*1.03:1.04-u*1.29;
      const v=line+.17*(stars()+stars()+stars()-1.5);
      if(v<0||v>.614)continue;
      const x=u*w,y=v*h;
      let rad=h*(.00038+.00109*pow(stars(),5));
      g.fillStyle=i%6?'#b4d8fa':'#ffe2be';
      g.globalAlpha=(.14+stars()*.63)*min(1,(.614-v)*7);
      g.fillRect(x,y,rad,rad);
    }
    g.globalAlpha=1;
    const ic=pal===0?'#3dbdc6':pal===1?'#5986f4':'#bd6caf';
    halo(g,w*.587,h*(portrait?.55:.53),.6*h,.44,ic,ny?.073:.13);
    halo(g,w*.98,h*.21,.56*h,.69,'#8848dd',.118);
    halo(g,w*.04,h*.14,.59*h,.96,ic,ny?.06:.088);
    g.restore();
  }
  class Aurora{
    constructor(){
      this.el=document.createElement('canvas');this.c=this.el.getContext('2d');
      this.key='';this.tick=-1;
    }
    update(f,o,sec,lite){
      const pal=o.scene==='n'&&o.color===0?3:o.color;
      const key=[f.W,f.H,f.portrait,pal,lite].join('/');
      if(this.key!==key){
        this.key=key;this.tick=-1;
        const tall=f.portrait,ht=lite?116:tall?273:216;
        this.h=ht;this.w=clamp(Math.round(f.aspect*ht*1.45),176,lite?584:1232);
        this.el.width=this.w;this.el.height=this.h;
        this.pixels=this.c.createImageData(this.w,this.h);
        this.buf=new Float32Array(this.w*this.h*3);
        this.horz=new Float32Array(this.w*this.h*3);
      }
      const frame=floor(sec*(lite?7:15));
      if(this.tick===frame)return;
      this.tick=frame;
      const w=this.w,h=this.h,buf=this.buf,horz=this.horz,color=masks[pal],out=this.pixels.data;
      const t=(frame/(lite?7:15)%240)*tau/240;
      const portrait=f.portrait,asy=portrait?.87:.697;
      buf.fill(0);
      const bands=lite?2:3;
      for(let j=0;j<bands;j++){
        const n=w*2,phase=j*2.174;
        const time=t*(j===0?3:j===1?-4:2)+phase;
        for(let i=-Math.round(n*.12);i<n*1.12;i++){
          let u=i/n;
          const wave=sin(14.5*u+time+.9*sin(u*8+2*t));
          const A=sin(26*u+.94*wave+t*4+phase);
          const B=sin(53*u-5*t+phase+wave*1.91+A*.75);
          const fold=sin(77*u+phase+4*t+A*1.7+B*.81);
          const x=u+.024*wave+.012*A+.0074*B+.0035*fold;
          let line;
          if(portrait){
            line=.42+.15*sin(u*5.2+.3*sin(3*t))+.057*wave;
          }else{
            line=.52-.26*bell((u-.642-.044*sin(3*t))/.14)-.215*bell((u-.995)/.119)
              -.154*bell((u-.032)/.11)+.056*sin(13.12*u+time)+.043*wave;
          }
          line+=.026*A+.016*B+.005*fold;
          if(j===1)line=portrait?.36+.56*(line-.39):.565+.49*(line-.46)+.02*wave;
          if(j===2)line=(portrait?.25:.265)+.75*(line-.465)-.059*wave;
          const visible=portrait?.83-.60*bell((u-.49)/.23):(.98-.94*bell((u-.259)/.166)-.59*bell((u-.741)/.092))*(1-.84*ease((line-.388)*5.6)*(1-ease((u-.30)*6)));
          const ribbon=(.42+.33*wave+.32*A+.18*B+.11*fold);
          const filaments=.69+.165*sin(u*192+t*8+A*2.1)+.141*sin(u*551-13*t+B*3)+.111*cos(1694*u+t*15);
          const opacity=(.57+.42*ribbon)*filaments*visible*(j===0?.43:j===1?.276:.206)
            *(.73+.27*sin(19*u+time));
          const height=(portrait?.295:.39)*(.75+.165*wave+.21*B+.041*fold+.107*sin(171*u+time));
          const len=height*h/asy,base=line*h/asy;
          const lean=(x-.51)*.52+.045*A+.027*B;
          const dx=w/h*lean*(portrait?.52:.38);
          const top=max(0,Math.floor(base-len*1.26)),last=min(h-1,Math.ceil(base+len*.209));
          let su=x*w+(base-top)*dx;
          const norm=336/len;
          for(let y=top;y<=last;y++,su-=dx){
            const ix=floor(su);if(ix<0||ix>=w-1)continue;
            const id=((base-y)*norm+70.56)|0;
            if(id<0||id>511)continue;
            const k=3*(ix+w*y),q=su-ix,l=opacity*(1-q),r=opacity*q,z=id*3;
            buf[k]+=l*color[z];buf[k+1]+=l*color[z+1];buf[k+2]+=l*color[z+2];
            buf[k+3]+=r*color[z];buf[k+4]+=r*color[z+1];buf[k+5]+=r*color[z+2];
          }
        }
      }
      // Preserve narrow rays, diffuse energy horizontally, then compress the
      // brightest folds smoothly to avoid hard white bands.
      const stride=w*3;
      for(let row=0;row<h;row++){
        const x0=stride*row,x1=x0+stride;
        for(let i=x0+6;i<x1-6;i++){
          horz[i]=buf[i]*.38+(buf[i-3]+buf[i+3])*.21+(buf[i-6]+buf[i+6])*.10;
        }
        for(let c=0;c<6;c++){
          horz[x0+c]=horz[x0+6+c%3];horz[x1-6+c]=horz[x1-9+c%3];
        }
      }
      for(let row=0;row<h;row++){
        const high=1-ease((row/h-.821)*5.68);
        for(let col=0;col<w;col++){
          let m=col+row*w,i=m*3,q=m*4;
          const r=horz[i],g=horz[i+1],b=horz[i+2];
          const peak=max(r,g,b);
          if(peak<.55){out[q+3]=0;continue}
          const inv=225/max(peak,1);
          out[q]=r*inv;out[q+1]=g*inv;out[q+2]=b*inv;
          out[q+3]=high*peak/(1+peak*.0058);
        }
      }
      this.c.putImageData(this.pixels,0,0);
    }
    paint(g,f,o,sec,lite,power){
      this.update(f,o,sec,lite);
      const {W:w,H:h,portrait}=f,ny=o.scene==='n';
      g.save();
      g.globalCompositeOperation='lighter';
      g.globalAlpha=min(1,(ny?.46:.93)+.20*power);
      g.drawImage(this.el,0,0,w,(portrait?.87:.697)*h);
      if(!lite){
        g.globalAlpha=ny?.115:.146;
        g.drawImage(this.el,-w*.02,0,w*1.04,(portrait?.78:.613)*h);
      }
      const water=ny?.779:portrait?.825:f.split?.842:.797;
      g.globalAlpha=(ny?.16:.20)+power*.08;
      // Broken reflections keep the ice and village beneath the sky legible.
      const ph=(sec%12)*tau/12;
      for(let i=0;i<(lite?13:37);i++){
        const a=i/(lite?13:37),dy=h*(1-water)/(lite?13:37);
        let y=h*water+i*dy;
        let dx=h*(.006+.026*a)*sin(i*71.23+ph*(i%5+2));
        g.drawImage(this.el,0,(.71-.55*a)*this.h,this.w,this.h*.079,dx,y,w,dy+1);
      }
      g.restore();
    }
  }
  W.Aurora=Aurora;W.galaxy=galaxy;
})(window.Winter);

