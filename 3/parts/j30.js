
/* Local-only transport. Audio Files and object URLs never leave the page. */
(function(W){
 'use strict';
 const $=id=>document.getElementById(id);
 const names={x:'雪落冬夜',n:'零点的约定',c:'初见的风',b:'生日快乐 · 八音盒'};
 const time=n=>{n=Number.isFinite(n)?Math.max(0,Math.floor(n)):0;return Math.floor(n/60)+':'+W.digits(n%60)};
 class Jukebox{
  constructor(note){
    this.note=note;this.melody=new W.Chimes();this.scene='x';this.source='theme';
    this.files=[];this.index=0;this.loop=true;this.volume=.65;this.melody.volume=this.volume;
    this.rev=0;this.media=new Audio();this.media.preload='metadata';this.media.volume=this.volume;
    this.src='';this.warning='';this.playing=false;
    this.media.ontimeupdate=this.media.onloadedmetadata=this.media.ondurationchange=()=>this.seekUI();
    this.media.onerror=()=>{if(this.src&&this.source==='local'&&this.media.getAttribute('src')===this.src)this.fail('这首歌无法播放，请换一首 MP3 或 WAV。')};
    this.media.onended=()=>{if(this.source==='local'&&!this.loop&&this.files.length)this.select((this.index+1)%this.files.length)};
    this.media.onpause=()=>{if(this.source==='local'&&!this.media.ended&&this.media.paused){this.playing=false;this.ui()}};
    this.media.onplaying=()=>{if(this.source==='local'&&!this.media.paused){this.playing=true;this.warning='';this.ui()}};
    $('pick').onclick=()=>$('filePick').click();
    $('filePick').onchange=()=>{
      const files=Array.from($('filePick').files||[]).filter(f=>f.size&&(/^audio\//i.test(f.type)||/\.(mp3|aac|flac|wav|m4a|ogg|opus)$/i.test(f.name)));
      $('filePick').value='';
      if(!files.length){this.note('请选择可播放的音频文件');return}
      this.forget();this.files=files;this.select(0);
    };
    $('cycle').onclick=()=>{this.loop=!this.loop;this.media.loop=this.loop;this.ui()};
    $('removeSong').onclick=()=>this.forget();
    $('ambient').onclick=()=>{if(this.source==='theme')return;this.stop();this.source='theme';this.warning='';this.ui()};
    $('mine').onclick=()=>{if(!this.files.length){$('filePick').click();return}if(this.source!=='local'){this.stop();this.source='local';this.ui()}};
    $('transport').onchange=()=>{if($('transport').checked)this.start(this.scene);else this.stop()};
    $('playHead').oninput=()=>{if(Number.isFinite(this.media.duration))this.media.currentTime=this.media.duration*Number($('playHead').value)/1000;this.seekUI()};
    $('volume').oninput=()=>{
      const v=this.volume=+$('volume').value/100;$('level').textContent=Math.round(v*100)+'%';
      this.melody.volume=v;
      if(this.melody.ctx)this.melody.out.gain.setTargetAtTime(v*.67,this.melody.ctx.currentTime,.025);
      try{this.media.volume=v;if(Math.abs(this.media.volume-v)>.01)throw Error('fixed')}catch(e){if(this.source==='local')this.note('浏览器已接管音量，请使用设备音量键。')}
    };
  }
  get muted(){return !this.playing}
  change(s){this.scene=s;this.melody.change(s);this.ui()}
  chime(keys){if(this.source==='theme')this.melody.chime(keys)}
  seekUI(){
    if(this.source!=='local')return;
    const m=this.media,ok=Number.isFinite(m.duration)&&m.duration>0;
    $('elapsed').textContent=time(m.currentTime);$('lengthTime').textContent=time(m.duration);
    $('playHead').disabled=!ok;$('playHead').value=ok?Math.round(1000*m.currentTime/m.duration):0;
  }
  ui(){
    const local=this.source==='local',active=this.playing;
    $('audioBtn').setAttribute('aria-pressed',String(active));
    $('ambient').setAttribute('aria-pressed',String(!local));$('mine').setAttribute('aria-pressed',String(local));
    $('trackName').textContent=local&&this.files[this.index]?this.files[this.index].name:names[this.scene];
    $('trackStatus').textContent=this.warning||(active?'正在播放':'声音已关闭')+(local?'  ·  本地音乐':'  ·  主题旋律');
    $('nowPlaying').querySelector('.record').classList.toggle('playing',active);
    $('transport').checked=active;$('pick').textContent=this.files.length?'更换本地音乐':'选择本地音乐';
    $('cycle').textContent=this.loop?'单曲循环':'列表循环';
    $('playlistBox').hidden=!local;$('trackSeek').hidden=!local;
    const list=$('playlist');
    if(list.children.length!==this.files.length){
      list.textContent='';
      this.files.forEach((f,i)=>{const b=document.createElement('button');b.textContent=(i+1)+'   '+f.name;b.onclick=()=>this.select(i);list.appendChild(b)});
    }
    Array.from(list.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===this.index)));
    this.seekUI();
  }
  release(){
    if(this.src){this.media.pause();this.media.removeAttribute('src');this.media.load();URL.revokeObjectURL(this.src);this.src=''}
  }
  forget(){this.stop();this.source='theme';this.warning='';this.release();this.files=[];this.index=0;this.ui()}
  select(i){
    this.stop();this.release();this.index=i;this.source='local';this.warning='';
    this.src=URL.createObjectURL(this.files[i]);this.media.src=this.src;this.media.loop=this.loop;
    this.ui();this.start(this.scene);
  }
  stop(){++this.rev;this.playing=false;this.media.pause();this.melody.stop();this.ui()}
  fail(s){this.stop();this.warning=s;this.ui()}
  toggle(){return this.playing?this.stop():this.start(this.scene)}
  async start(scene){
    this.scene=scene;const token=++this.rev;this.warning='';
    try{
      if(this.source==='local'){
        if(!this.src){this.fail('请先选择本地音乐。');return false}
        this.media.loop=this.loop;await this.media.play();
      }else if(!await this.melody.start(scene)){if(token===this.rev)this.fail('当前环境未开启声音，画面不受影响。');return false}
      if(token!==this.rev)return false;
      this.playing=true;this.ui();return true;
    }catch(e){
      if(token===this.rev)this.fail(this.source==='local'?'播放失败，请选择可用的音频文件。':'浏览器未开启声音，画面不受影响。');
      return false;
    }
  }
 }
 W.Jukebox=Jukebox;
})(window.Winter);

