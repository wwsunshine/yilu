
/* A small celesta & felt-keys arrangement. Its notes and reverberation are synthesized locally. */
(function(W){
 'use strict';
 const score={
 x:[
 [50,57,61,66, [78,76,74,0,69,0]],[47,54,57,62,[71,74,76,78,0,0]],
 [43,50,59,62,[79,0,78,76,74,71]],[45,52,57,64,[73,0,0,0,0,69]],
 [50,57,61,66,[74,0,74,76,74,73]],[43,50,59,62,[71,0,71,0,71,0]],
 [45,52,57,61,[76,0,76,78,76,74]],[50,57,62,66,[73,0,69,0,69,0]],
 [47,54,57,62,[78,0,78,79,78,76]],[43,50,59,62,[74,0,71,0,69,69]],
 [45,52,57,61,[71,0,76,0,73,0]],[50,57,61,66,[74,0,0,0,0,0]],
 [43,50,59,62,[71,74,78,0,0,76]],[47,54,57,62,[74,0,69,0,0,66]],
 [45,52,59,61,[64,0,69,73,0,0]],[50,57,61,66,[74,0,0,0,0,0]]],
 n:[
 [48,55,60,64,[67,0,72,0,76,0,74,72]],[45,52,55,60,[69,0,0,72,76,0,0,0]],
 [41,48,57,60,[77,0,76,0,72,0,69,0]],[43,50,55,59,[74,0,0,0,0,0,67,0]],
 [48,55,60,64,[79,0,76,0,74,72,0,0]],[40,47,55,59,[71,0,0,67,71,0,74,0]],
 [41,48,57,60,[76,0,72,0,69,0,72,0]],[43,50,55,59,[74,0,0,0,0,0,0,0]],
 [45,52,55,60,[72,0,76,0,79,0,83,0]],[43,50,55,59,[81,0,79,76,74,0,0,0]],
 [41,48,57,60,[72,0,0,69,65,0,67,0]],[48,55,60,64,[72,0,0,0,0,0,0,0]]]
 };
 score.c=[
 [45,52,57,61,[73,76,0,81,0,0,80,76]],[40,47,56,59,[71,0,76,0,80,0,0,0]],
 [42,49,57,61,[69,0,73,76,78,0,76,0]],[38,45,54,57,[74,0,73,0,69,0,0,0]],
 [45,52,57,61,[73,76,0,81,0,85,83,0]],[40,47,56,61,[80,0,0,76,71,0,73,0]],
 [38,45,54,57,[74,0,78,0,76,0,73,0]],[40,47,56,59,[71,0,69,0,0,0,0,0]]];
 score.b=[
 [43,50,55,59,[0,0,0,0,67,67]],[48,55,60,64,[69,0,67,0,72,0]],[43,50,55,59,[71,0,0,0,67,67]],
 [43,50,55,59,[69,0,67,0,74,0]],[48,55,60,64,[72,0,0,0,67,67]],[48,55,60,64,[79,0,76,0,72,0]],
 [41,48,53,57,[71,0,69,0,77,77]],[48,55,60,64,[76,0,72,0,74,0]],[48,55,60,64,[72,0,0,0,0,0]]];
 class Chimes{
    constructor(){this.ctx=null;this.muted=true;this.scene='x'}
    async start(scene){
      const Ctx=window.AudioContext||window.webkitAudioContext;
      if(!Ctx)throw new Error('no audio');
      const c=this.ctx=new Ctx(),out=this.out=c.createGain(),delay=c.createDelay(.9),feedback=c.createGain(),wet=c.createGain(),filter=c.createBiquadFilter();
      out.gain.value=(this.volume==null?.65:this.volume)*.67;filter.type='lowpass';filter.frequency.value=2700;
      delay.delayTime.value=.35;feedback.gain.value=.27;wet.gain.value=.22;
      out.connect(c.destination);out.connect(delay);delay.connect(filter);filter.connect(wet);filter.connect(feedback);feedback.connect(delay);wet.connect(c.destination);
      await c.resume();
      if(this.ctx!==c)return false;
      if(c.state!=='running')throw new Error('audio blocked');
      this.muted=false;this.scene=scene;this.bar=0;this.next=c.currentTime+.07;
      this.schedule();return true;
    }
    play(key,when,amp,tail,kind){
      if(!key||this.muted)return;
      const c=this.ctx, f=440*Math.pow(2,(key-69)/12);
      const partials=kind==='bell'?[1,2.004,3.007,5.42]:[1,1.998,3.002];
      const attack=kind==='bell'?.014:.065;
      partials.forEach((n,j)=>{
        const osc=c.createOscillator(),env=c.createGain(),a=amp*[1,.28,.103,.039][j],len=tail/(1+j*.52);
        osc.frequency.setValueAtTime(f*n,when);env.gain.setValueAtTime(.00001,when);
        env.gain.exponentialRampToValueAtTime(a,when+attack);
        env.gain.exponentialRampToValueAtTime(.00001,when+len);
        osc.connect(env);env.connect(this.out);osc.start(when);osc.stop(when+len+.06);
      });
    }
    schedule(){
       if(this.muted)return;
       const c=this.ctx,beat=this.scene==='x'?.351:this.scene==='c'?.314:.336,rows=score[this.scene];
       if(this.next<c.currentTime)this.next=c.currentTime+.035;
       if(this.next<c.currentTime+.38){
          const row=rows[this.bar%rows.length], notes=row[4],start=this.next;
          [0,1,2,3,1].forEach((v,i)=>this.play(row[v],start+beat*[0,1,2,3.12,4.23][i],i===0?.133:.062,3.8-i*.23,'felt'));
          notes.forEach((v,i)=>this.play(v,start+i*beat+.015,.105-(i%3)*.014,2.98,'bell'));
          this.bar++;this.next+=notes.length*beat+(this.bar%rows.length===0?beat*2:0);
       }
       this.timer=setTimeout(()=>this.schedule(),220);
    }
    change(s){if(this.scene!==s){this.scene=s;this.bar=0}}
    chime(chord){
       if(this.muted)return;
       chord.forEach((n,i)=>this.play(n,this.ctx.currentTime+.025+i*.121,.083,2.1,'bell'));
    }
    stop(){
      this.muted=true;clearTimeout(this.timer);
      if(this.ctx){
         const c=this.ctx;this.ctx=null;
         this.out.gain.setTargetAtTime(.00001,c.currentTime,.03);
         setTimeout(()=>c.close().catch(()=>{}),180);
      }
    }
 }
 W.Chimes=Chimes;
})(window.Winter);

