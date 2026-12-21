
/* The owner can let the reveal stay on-screen, or use a 36 second show. */
(function(W){
'use strict';
const A=W.After,F=W.fete,{s,cycle}=A,{max}=Math;
A.birthdayTime=(a,t,c)=>{
 const o=a.opts,playing=c.premiere!=null;
 let age=playing?c.premiere:o.loopWish?cycle(t-6-(a.f.dual?0:a.afterStart??0),36):-1;
 if(!o.loopWish&&!playing&&a.rewind!=null){
    const elapsed=t-a.rewind;
    if(elapsed<1.53&&!a.letterPreview){
      const back=s(0,1.53,elapsed);
      a.greetingVisible=false;
      return {age:13,sea:1,whale:1,returning:back,reveal:back<.55,
        title:back<.55?s(.46,.03,back):s(.62,1,back),rest:true,swim:0}
    }
    a.rewind=null
 }
 if(a.letterPreview)age=12;
 let sea=s(.29,1.77,age),whale=s(6.055,7.52,age),returning=c.duet?.guided?s(23.72,26.04,age):o.loopWish&&!c.take?s(21.6,24.1,age):0;
 const reveal=age>5.85&&returning<.73;
 const title=(reveal?s(6.75,8.48,age)*s(.62,.04,returning):max(s(1.17,.05,age),s(.75,1,returning)))*(c.take?c.take.opacity:1);
 a.greetingVisible=!a.letterPreview&&age>7&&returning<.5;
 return {age,sea,whale,returning,reveal,title,rest:o.loopWish&&!playing,swim:s(1.15,2.46,age)*s(6.026,4.997,age)}
};
F.hitCake=(a,x,y)=>W.North.hitWish(a,x+a.f.D,y,a.greetingVisible);
})(window.Winter);

