
/* All scene cues derive from the same start instant. No per-window timers for motion. */
(function(W){
'use strict';
const {min,max,floor}=Math,{s,mix}=W.After;
const names={x:'圣诞夜',n:'跨年烟花',c:'新车初见',b:'生日快乐'};
const index={x:'christmas',n:'newyear',c:'newcar',b:'birthday'};
const routes={
 x:['星愿成真',['星鹿','爱心','星海','点亮'],[0,6,10,15],[0,12,18,27]],
 pine:['极光雪夜',['星鹿','树顶','流星','雪夜'],[0,5,10,15],[0,9,20,30]],
 n:['新年的第一秒',['倒数','绽放','编队','祝福'],[0,5,8,13],[0,10,14,20]],
 b:['星鲸送信',['烛光','许愿','星鲸','揭晓'],[0,3,6,11],[0,6,10,16]],
 c:['奔赴山海',['亮灯','启程','环绕','定格'],[0,3,6,14],[0,4,9,30]]
};
function sheet(o,length){
 const row=routes[o.scene==='x'&&o.particles!==3?'pine':o.scene];
 let text=row[1].slice();
 if(o.scene==='c'&&!o.turn)text[2]='选定角度';
 if(o.scene==='x'&&!o.dream)text[0]='初雪';
 if(o.scene==='b'&&!o.dream)text[2]='星光';
 if(o.scene==='n'&&!o.drone&&!o.numeral)text[2]='星雨';
 return {name:row[0],cues:text.map((txt,i)=>[row[length===36?3:2][i],txt])}
}
function keyframe(pos,beats){
 for(let i=1;i<beats.length;i++){
    const [a,b]=beats[i-1],[x,y]=beats[i];
    if(pos<x)return mix(b,y,max(0,(pos-a)/(x-a)));
 }
 return beats[beats.length-1][1]
}
const flight18=[[0,0],[4.25,8.57],[4.95,8.9],[6.45,10.96],[8.82,13.96],[10.38,15.96],[12.51,18.29],[15,21.5],[18,24.5]];
const flight36=[[0,0],[8.56,8.56],[10.2,8.9],[12.26,10.98],[16.16,13.92],[18.42,15.98],[23.2,18.31],[26.86,21.65],[36,30.79]];
const birthday18=[[0,-1],[2.95,0],[6.48,3.5],[8.91,6.05],[11.32,8.48],[18,15.16]];
const birthday36=[[0,-1],[6,0],[9.88,2.93],[14,6.16],[16.74,8.54],[36,27.8]];
function frame(o,take,ms){
 // Reduce in integer milliseconds before converting to seconds. Joining
 // many loops later yields identical inputs even at a section boundary.
 const delta=ms-take.at,elapsed=delta/1000,span=take.span,long=span===36;
 const loop=floor(max(0,delta)/(span*1000)),q=(max(0,delta)%(span*1000))/1000;
 const clock=W.timeAt(take.follow?ms:take.at);
 const film=clock.take={span,q,loop,bare:take.bare,pre:elapsed<0,remaining:span-q,elapsed};
 // Movement gets a small local epoch, avoiding precision loss in particle shaders.
 film.t=108+q;
 film.opacity=s(.4,1.66,q);
 film.out=s(span-.24,span,q);
 clock.preview=false;clock.premiere=null;clock.last=false;clock.finale=false;
 if(o.scene==='x'){
    film.deer=keyframe(q,long?flight36:flight18);
    film.star=film.deer-8.85;
    if(o.particles===3)film.opacity*=1-s(4.75,6.13,film.star)*s(12.1,10.65,film.star);
 }else if(o.scene==='b'){
    clock.premiere=keyframe(q,long?birthday36:birthday18);
    film.age=clock.premiere;
 }else if(o.scene==='c'){
    clock.premiere=q;
    film.age=q;
 }else{
    // Keep a real second between numbers even in the condensed cut.
    const at=q-(long?10:5);
    const calendar=W.timeAt(clock.midnight+Math.round(at*1000));
    Object.assign(clock,calendar,{preview:true});
    film.at=at;film.opacity=1;
 }
 return clock;
}
function valid(t,ms){
 return !!(t&&[18,36].includes(t.span)&&typeof t.bare==='boolean'&&typeof t.repeat==='boolean'&&
   Number.isSafeInteger(t.at)&&t.at-ms<=39000&&ms-t.at<(t.repeat?86400000:t.span*1000+1000))
}
W.Cinema={names,index,sheet,frame,valid};
})(window.Winter);

