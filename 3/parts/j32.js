
/* A dashboard's two browsers may have separate profiles. The automatic show
   is a pure function of civil time, independent of tab creation and FPS.
   No timer, shared storage, peer handshake or server is required to join. */
(function(W){
  'use strict';
  const span=36,cycleMs=span*1000;
  function mark(ms,seconds=span){
    const size=seconds*1000;
    const elapsed=((Math.floor(ms)%size)+size)%size;
    return {at:Math.floor(ms)-elapsed,span:seconds,ms:elapsed,q:elapsed/1000};
  }
  // A clock face for the real year always wins over a simulated countdown.
  function realYear(o,wall){
    return o.scene==='n' && (o.clock||!o.sky||(wall.delta<=60&&wall.delta>-60))
  }
  function frame(o,ms){
    const tick=mark(ms),wall=W.timeAt(ms);
    const liveNewYear=realYear(o,wall);
    const guided=!(liveNewYear||o.scene==='x'&&o.particles===3&&o.shape!==0||
                   o.scene==='b'&&o.holdCake);
    const out=guided?W.Cinema.frame(o,{at:tick.at,span,bare:o.look===2},ms):wall;
    const duet=guided?out.take:{span,q:tick.q,elapsed:tick.q,bare:false,pre:false};
    delete out.take;
    Object.assign(duet,tick,{guided,liveNewYear,auto:true});
    // Auto-play has no opening slate. The inscription is already there
    // when a new Christmas or birthday cycle starts.
    if(guided&&(o.scene==='x'||o.scene==='b')&&tick.q<2)duet.opacity=1;
    out.duet=duet;out.preview=false;
    if(!guided){out.preview=false;out.premiere=null}
    // Retain real calendar data on Christmas, delivery and birthday screens.
    if(guided&&o.scene!=='n')Object.assign(out,{year:wall.year,seconds:wall.seconds,parts:wall.parts,mark:wall.mark,delta:wall.delta,midnight:wall.midnight,arrived:wall.arrived});
    return out
  }
  // The rendering score is shared with the film, but does not put the UI
  // into recording mode. The owner can still touch, edit, pause and save.
  function forArt(clock){
    return clock.duet?.guided?{...clock,take:clock.duet}:clock
  }
  function chapter(o,tick){
    if(tick.liveNewYear)return '实时时钟';
    if(!tick.guided)return o.scene==='b'?'等待许愿':['星愿','树形','爱心','星海'][o.shape]||'星愿';
    const cues=W.Cinema.sheet(o,span).cues;
    let name=cues[0][1];
    for(const [start,text] of cues)if(tick.q>=start)name=text;
    return name
  }
  // Fold non-personal display switches only. The short label helps the owner
  // compare screens by sight and never identifies a device or a person.
  function style(o){
    const names=['color','logo','hat','look','dream','lights','sky','font'].concat({
       x:['particles','shape','period','turn'],n:['display','numeral','clock'],
       c:['model','starry','angle','period','turn','ribbon'],b:['cake','starry','holdCake']
    }[o.scene]);
    const data={scene:o.scene};
    for(const k of names)data[k]=o[k];
    return data
  }
  function code(o){
    const value=JSON.stringify(style(o));
    let n=0;
    for(let i=0;i<value.length;i++)n=(n*31+value.charCodeAt(i))%10000;
    return String(n).padStart(4,'0')
  }
  W.Duet={span,cycleMs,mark,frame,realYear,forArt,chapter,style,code};
})(window.Winter);

