
/* Optional same-device controls. Automatic playback never reads this channel.
   No clock server, message relay, account, tracking or remote network call. */
(function(W){
'use strict';
W.screenLink=function(){
 const viewer=window.parent!==window&&['cinema-left','cinema-right'].includes(window.name);
 const separate=viewer&&new URLSearchParams(location.search).get('separate')==='1';
 const pipe={onmessage:null,transport:'clock',separate,words:false};
 const key='yilu3.duet.1:'+location.pathname.replace(/index\.html$/,'')+(viewer?'@viewer':'');
 const home=location.origin,seqs=new Map();
 let seq=0,bc=null;
 function receive(d,via){
   if(!d||typeof d!=='object'||d.room!==key||typeof d.token!=='string'||!Number.isSafeInteger(d.seq))return;
   if(d.seq<=(seqs.get(d.token)||0))return;
   if(seqs.size>32)seqs.clear();
   seqs.set(d.token,d.seq);
   pipe.transport=via;
   if(pipe.onmessage)pipe.onmessage({data:d})
 }
 // The independent viewer does not even register a receiver.
 if(separate){pipe.postMessage=()=>{};return pipe}
 if(viewer){
   pipe.words=true;
   window.addEventListener('message',e=>{
     if(e.source===window.parent&&e.origin===home&&e.data?.bus==='yilu.preview')receive(e.data.packet,'本地双屏')
   })
 }else{
   try{
     if(window.BroadcastChannel){
       bc=new BroadcastChannel(key);bc.onmessage=e=>receive(e.data,'本机窗口');pipe.words=true
     }
   }catch(_){}
   if(!bc)window.addEventListener('storage',e=>{
     if(e.key===key&&e.newValue)try{receive(JSON.parse(e.newValue),'本机窗口')}catch(_){}
   })
 }
 pipe.postMessage=d=>{
    const packet={...d,seq:++seq,room:key};
    if(viewer)window.parent.postMessage({bus:'yilu.preview',packet},home);
    else if(bc){try{bc.postMessage(packet)}catch(_){}}
    else if(d.action!=='words')try{
      localStorage.setItem(key,JSON.stringify(packet));localStorage.removeItem(key)
    }catch(_){}
 };
 window.addEventListener('pagehide',e=>{if(!e.persisted&&bc)bc.close()});
 return pipe
};
})(window.Winter);

