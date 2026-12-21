
(function(W){
  'use strict';
  const $=id=>document.getElementById(id), views=['a','s','w','l','r','p'];
  const show=(id,visible=true)=>$(id).hidden=!visible, set=(id,on)=>$(id).setAttribute('aria-pressed',String(on));
  const reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const roleCopy=['随窗口大小调整，超宽窗口自动切换全景。','一块屏就有完整的标题、风景和主角。','为一整块大连屏构图。若窗口不够宽，可先用浏览器自带的全屏。','中控显示左半幅。副驾打开同一个网址，选「双屏」里的「副驾 · 右」。','副驾显示右半幅。中控打开同一个网址，选「双屏」里的「中控 · 左」。','一块屏里模拟中控和副驾的拼接效果。切换为自动适配可恢复铺满。'];
  const storageKey='winter-yilu.bloom.1.';
  const read=(name,defaultValue)=>{try{const n=localStorage.getItem(storageKey+name);return n===null?defaultValue:JSON.parse(n)}catch(e){return defaultValue}};
  const save=(key,val)=>{try{localStorage.setItem(storageKey+key,JSON.stringify(val));return true}catch(e){return false}};
  let rehearsalHint=null;
  function showExit(){
    clearTimeout(rehearsalHint);
    $('endTest').classList.remove('faded');
    if(rehearsal!==null)rehearsalHint=setTimeout(()=>{if(rehearsal!==null)$('endTest').classList.add('faded')},2470)
  }
  let awayTimer,noticeTimer,panel='',draft=null,opening=null,drag=null,skipTap=false;
  let rehearsal=null,goal=null,premiere=null,paused=false,eco=read('eco',false)===true;
  let low=false,lag=0,duration=0,previous=0,realAt=0,pausedAt=null,angleSpeed=0;
  const peerWords=new Set(), C=W.Cinema, D=W.Duet;
  const choseStyle=new Set();
  let manualEnd=0,liveTick=null,lockedSlot=null,lastSoloScene='',lastVisual='';
  const duoRole=role=>role==='l'||role==='r';
  const freshVisual=scene=>D.style(W.empty(scene));
  // A new pair starts from the same visual choices, even in isolated profiles
  // with different old preferences. Keep personal copy and explicit choices.
  function standardise(){
     if(!duoRole(o.view)||tempFromLink||choseStyle.has(o.scene))return;
     const prev=history.state?.winterDuet;
     const view=prev?.view===o.view&&prev?.scene===o.scene?D.style(W.clean(prev)):freshVisual(o.scene);
     o=sceneData[o.scene]=W.clean({...o,...view,loopWish:view.holdCake?false:o.loopWish});
     if(lastSoloScene)o.hat=hat;
     if(prev&&prev.scene===o.scene&&prev.view===o.view)choseStyle.add(o.scene);
  }
  function rememberVisual(){
     if(!duoRole(o.view)||tempFromLink||draft)return;
     const visual={...D.style(o),view:o.view,loopWish:o.loopWish},k=JSON.stringify(visual);
     if(k===lastVisual)return;
     try{
        history.replaceState({...history.state,winterDuet:visual},'',location.pathname+location.search+'#'+o.scene+o.view);
        lastVisual=k
     }catch(_){}
  }
  let take=null,filmStart=null,prevRound=-1,previousPause=false,dualOpen=false,releaseHandle=0;
  let takeSpan=read('takeSpan',18)===36?36:18, repeat=read('repeat',true)!==false, bare=false;
  let joinedAt=0,partnerBusy=false,wasPaired=false;
  // Use the same label even when the WebViews expose different time zones.
  const timeTag=ms=>{const d=new Date(ms+28800000);return [d.getUTCHours(),d.getUTCMinutes(),d.getUTCSeconds()].map(W.digits).join(':')};
  let sceneData={},o,linkScene='',brightness=W.clamp(Number(read('brightness',100))||100,40,100),tempFromLink=false;
  const audio=new W.Jukebox(notify);
  const art=new W.Art(name=>notify('背景暂未载入，已切换为星夜。联网后可重新打开。'));
  const friend=art.friend=new W.Companion();
  let hat=0,awaitingBuddy=false;
  function saved(scene){
    const base=W.empty(scene),x=read(scene,null);
    // A fresh birthday entrance runs the whole reveal. Keep explicit
    // surprise settings and previously shared postcards intact.
    if(scene==='b')base.loopWish=true;
    if(!x||x.scene!==scene)return base;
    if(scene==='b'&&x.holdCake===false)x.loopWish=true;
    // Pre-cinema preferences include the former defaults even when no type was chosen.
    if(scene!=='x'&&!Object.prototype.hasOwnProperty.call(x,'look')){
      if(x.font===(scene==='c'?1:0))x.font=base.font;
      if(scene==='b'&&x.title==='生日快乐')x.title=base.title;
    }
    return W.clean(x);
  }
  function current(){
     peerWords.clear();choseStyle.clear();lastSoloScene=lastVisual='';manualEnd=0;liveTick=null;const inbound=W.decode(location.hash);
     sceneData.x=saved('x');sceneData.n=saved('n');sceneData.c=saved('c');sceneData.b=saved('b');
     linkScene=inbound&&location.hash.includes('.')?inbound.scene:'';
     tempFromLink=!!linkScene;
     if(inbound){
       const prev=sceneData[inbound.scene];
       o=tempFromLink?inbound:Object.assign(prev,{view:inbound.view});
     }else{
       o=sceneData[W.homeScene];o.view='a';
     }
     // A normal entrance starts with the automatic wish show. Keep custom
     // words, palette and other preferences, and honor explicit shared cards.
     if(!duoRole(o.view)&&!tempFromLink&&o.scene===W.homeScene){
       const initial=W.empty(W.homeScene);
       if(o.particles!==initial.particles&&o.period===[68,18,12][o.particles])o.period=initial.period;
       o.particles=initial.particles;
       o.shape=initial.shape;
     }
     sceneData[o.scene]=o;
     standardise();
     friend.reset();awaitingBuddy=false;
     hat=(tempFromLink||duoRole(o.view)?o.hat:read('hat',0))===1?1:0;
     if(duoRole(o.view))lastSoloScene=o.scene;
     for(const data of Object.values(sceneData))data.hat=hat
  }
  function persist(){
    choseStyle.add(o.scene);
    rememberVisual();
    if(tempFromLink){route();return}
    const written={...o,view:'a'};
    if(peerWords.has(o.scene)){
       const baseline=saved(o.scene);
       for(const k of ['title','verse','sign','sub','plate','date','who','drone'])written[k]=baseline[k];
    }
    save(o.scene,written);
  }
  function route(){
    // Reloading a dual screen keeps its theme + side. Never silently add
    // private text to a regular URL, or remove the marker on a clean card.
    lastVisual='';
    if(duoRole(o.view)&&!tempFromLink){rememberVisual();return}
    let h=tempFromLink?W.encode(o):(o.view==='a'?'':'#'+o.view);
    if(tempFromLink&&!h.includes('.'))h+='.e30';
    try{history.replaceState(null,'',location.pathname+location.search+h)}catch(e){}
  }
  function notify(s,ms=2800){
    clearTimeout(noticeTimer);$('toast').textContent=s;show('toast');noticeTimer=setTimeout(()=>show('toast',false),ms);
  }
  function actionIcon(id,icon){
    $(id).querySelector('use').setAttribute('href','#i-'+icon);
  }
  function conceal(){
     if(panel)return;
     clearTimeout(awayTimer);$('menu').classList.add('away');
     if($('menu').contains(document.activeElement))document.activeElement.blur();
  }
  function wake(delay=5000){
     clearTimeout(awayTimer);if(panel||rehearsal!==null||queue||take)return;
     $('menu').classList.remove('away');awayTimer=setTimeout(conceal,delay);
  }
  function menuSpacing(){
    $('hint').hidden=true;
    $('gesture').textContent=$('hintText').textContent;
  }
  const wishing=()=>o.scene==='x'&&o.particles===3;
  // The same control advances a performance without cutting back to its first frame.
  function wishButton(){
     if(!wishing())return;
     const at=art.pose?art.pose.a:-4;
     const label=paired()&&!mate()?'双屏点播':paused?'变爱心':at>=1.98&&at<5?'放星海':at>=7.5&&at<9.45?'聚成树':at>=.02&&at<12.35?'星愿中':'变爱心';
     const node=$('call').querySelector('span');
     if(node.textContent!==label){
        node.textContent=label;$('call').setAttribute('aria-label',label);
        if(!$('menu').classList.contains('away'))menuSpacing();
     }
  }
  // Share one chooser between instant settings and the cancellable greeting editor.
  const holidayButtons=Array.from(document.querySelectorAll('button[data-holiday-font]'));
  let sampleColor=-1;
  function holidayPicker(){
    const picker=$('holidayType'),visible=o.scene==='x'&&(panel==='controls'||panel==='postcard'||panel==='custom'&&o.look===0);
    picker.hidden=!visible;
    if(!visible)return;
    const slot=$(panel==='postcard'?'noteTypeSlot':panel==='custom'?'quickTypeSlot':'treeTypeSlot');
    if(picker.parentNode!==slot)slot.appendChild(picker);
    for(const btn of holidayButtons){
      const font=Number(btn.dataset.holidayFont);
      btn.setAttribute('aria-pressed',String(font===o.font));
      if(sampleColor!==o.color)W.fete.holidaySample(btn.querySelector('canvas'),o.color,font);
    }
    sampleColor=o.color;
  }
  // The controls sit over the original title on a single screen. Move only the
  // display layer into free space while picking. The saved canvas stays full size.
  function frameHolidayPicker(){
    const ink=$('ink');
    ink.style.transform='';ink.style.visibility='';
    if($('holidayType').hidden)return;
    const world=$('world').getBoundingClientRect(),p=$('panel').getBoundingClientRect();
    const f=W.frame(world.width,world.height,o.view);
    if(!f.lead||f.portrait)return;
    const left=p.left+p.right<innerWidth;
    const start=left?Math.max(p.right-world.left+12,0):12;
    const end=left?Math.min(world.width,f.treeX-.35*f.treeH):Math.min(world.width,p.left-world.left-12);
    const cx=f.headingX,span=f.headingW*1.09;
    if(cx-span*.5>=start&&cx+span*.5<=end)return;
    const size=Math.min(1,(end-start)/span);
    if(size<.37){ink.style.visibility='hidden';return}
    const x=W.clamp(cx,start+span*size*.5,end-span*size*.5);
    ink.style.transformOrigin='0 0';
    ink.style.transform='translate('+(x-cx*size)+'px,'+(f.H*.36*(1-size))+'px) scale('+size+')';
  }
  function buddyUI(){
    const busy=mate()&&partnerBusy;
    $('buddyPlay').disabled=!!busy;
    document.querySelectorAll('[data-hat]').forEach(btn=>btn.setAttribute('aria-pressed',String(+btn.dataset.hat===o.hat)));
    if(friend.style!==o.hat)friend.load(o.hat);
    const gifts=o.particles===3&&o.shape===0;
    const hint={x:gifts?'陪礼盒一起飞进星海':'轻点公仔，送星星到树顶',n:'一起倒数，迎接第一秒',b:'点一次飞过去，再点飞回来',c:'点亮车灯，飞过车顶'};
    $('friendHint').textContent=busy?'另一屏正在写祝福':paired()&&!mate()?'两屏选同一场次':hint[o.scene];
    $('buddyPlay').textContent=({x:gifts?'礼盒起飞':'送星星',n:'一起倒数',b:'传递心愿',c:'飞越新车'})[o.scene];
    $('buddyPlay').setAttribute('aria-label','理想同学 · '+$('buddyPlay').textContent);
  }
  function setHat(variant,local){
    hat=variant===1?1:0;
    for(const data of Object.values(sceneData))data.hat=hat;
    o.hat=hat;if(draft)draft.hat=hat;
    friend.load(hat);
    if(local){
       if(!save('hat',hat))notify('本次可用，浏览器未保留帽色偏好。');
       choseStyle.add(o.scene);if(tempFromLink)route();else rememberVisual();
       sendPair('companion');
    }
    buddyUI();report();render();
  }
  function styles(){
    buddyUI();
    const x=o.scene==='x',birth=o.scene==='b',car=o.scene==='c',ny=o.scene==='n',pair=innerWidth/innerHeight>=1.11&&['l','r'].includes(o.view);
    const magic=wishing();
    show('call',magic||x&&o.dream&&(!pair||mate()));
    if(magic)wishButton();
    else{
      $('call').querySelector('span').textContent='唤星鹿';
      $('call').setAttribute('aria-label','唤星鹿');
    }
    show('wishBox',magic);show('deer',magic&&(!pair||mate())&&o.dream&&o.shape<=1);
    if(magic){
      document.querySelectorAll('[data-shape]').forEach(n=>n.setAttribute('aria-pressed',String(+n.dataset.shape===o.shape)));
      $('wishNote').textContent=[
        '每 36 秒一轮。点树变爱心，再点散成星海。',
        '保留旋转的圣诞树。点树播放一次，结束后回到树形。',
        '让爱心一直跳动。轻点爱心散成星海，最后回到树形。',
        '让礼盒和星光一直漂浮。点「聚成树」回到树形。'
      ][o.shape];
      if(pair)$('wishNote').textContent=mate()?'两屏已经连接，在任意一屏选择形态即可同步。':'选「自动」按设备时间联动。临时点播时，两边都点「双屏点播」，确认开始时间相同。';
    }
    set('newyear',ny);set('newcar',car);set('birthday',birth);
    document.body.dataset.theme=o.scene;
    const cakes=$('birthday').style;
    cakes.setProperty('--cover',cakes.getPropertyValue(sceneData.b?.cake?'--berry':'--moon'));
    document.body.dataset.night=String(!!o.starry);
    show('starryBox',car);show('cakeBox',birth);show('cinemaType',!x);show('displayBox',ny);
    show('formationRow',ny);show('colorHeading',!birth);show('colors',!birth);
    $('loopWish').checked=pair?!o.holdCake:!!o.loopWish;
    $('surprise').checked=!$('loopWish').checked;
    $('themeName').textContent=C.names[o.scene];
    $('themeBtn').setAttribute('aria-label','选择主题，当前'+C.names[o.scene]);
    $('noteBtnValue').textContent=birth&&!art.greetingVisible?'许愿后揭晓':o.verse||'添加一句话';
    show('quickFete',!x&&o.look!==2);
    for(const b of document.querySelectorAll('[data-quick-face]'))b.setAttribute('aria-pressed',String(+b.dataset.quickFace===o.font));
    $('carBtnValue').textContent=['理想 i6','理想 L9','理想 MEGA'][o.model]||'';
    $('styleBtnValue').textContent=x?['原版','星尘','星河','星愿'][o.particles]:car?['灯塔海岸','极光旷野','樱花公路','银河远山'][o.color]:birth?['月光','莓果'][o.cake]:['轮播','金色瀑布','双星之约','星光编队'][o.display];
    $('audioBtnValue').textContent=audio.playing?'声音已开':audio.source==='local'?'本地歌单':'主题旋律';
    $('quickPause').querySelector('span').textContent=paused?'恢复动态':'暂停动态';
    actionIcon('quickPause',paused?'wish':'pause');
    document.querySelectorAll('[data-look]').forEach(n=>n.setAttribute('aria-pressed',String(+n.dataset.look===o.look)));
    $('shade').dataset.side=(panel==='custom'&&o.view==='r'&&!car||['screens','themes','studio','motor','jukebox'].includes(panel)||birth&&(panel==='postcard'||art.greetingVisible&&['custom','controls'].includes(panel)))?'left':'right';
    if(o.view==='l'&&panel==='postcard')$('shade').dataset.side='right';
    if(o.view==='r'&&panel==='postcard'&&birth)$('shade').dataset.side='left';
    const wishOnRight=birth&&(panel==='postcard'||art.greetingVisible);
    $('world').classList.toggle('restInk',!!panel&&innerWidth/innerHeight>=1.11&&!['l','r'].includes(o.view)&&
       ($('shade').dataset.side==='left')!==wishOnRight&&innerWidth<innerHeight*2.76);
    $('backBtn').hidden=!['postcard','motor','controls','jukebox'].includes(panel);
    $('dualBtn').setAttribute('aria-pressed',String(dualOpen));
    show('duo',dualOpen);show('layoutInfo',!dualOpen);show('screenHint',!dualOpen);
    $('birthdayHint').textContent=o.loopWish?'许愿、星鲸与贺卡会自动循环，关闭后可自行控制。':'轻点蛋糕许愿。祝福会留在画面上，再点鲸鱼回到蛋糕。';
    $('tryMoment').textContent=birth?'许个愿':car?'点亮车灯':'预演倒数';
    $('editMessage').textContent=car?'写纪念词':'写祝福';
    for(const [key,field] of [['cake','cake'],['display','display'],['typeface','font']])document.querySelectorAll('button[data-'+key+']').forEach(n=>n.setAttribute('aria-pressed',String(+n.dataset[key]===o[field])));
    document.querySelectorAll('[data-typeface="2"],[data-font="2"],[data-quick-face="2"]').forEach(n=>n.textContent=ny?'鎏金序曲':'星愿体');
    $('headline').placeholder=car?(o.font>=2?'留空显示车型，或写下自己的第一站':'留空跟随目的地，或写下自己的第一站'):ny?(o.font>=2?'留空显示 Happy New Year':'可留空，显示在年份下方'):(o.font>=2?'留空显示 Happy Birthday':'许愿后显示的主标题');
    $('verse').placeholder=birth?'许愿后显示的祝福，最多 32 字':'最多 32 字，留空只显示标题';
    $('interaction').setAttribute('data-cue',birth?'生日':ny?'跨年':car?'初见':'圣诞');
    $('shade').classList.toggle('birthdayEdit',birth&&panel==='postcard');
    document.body.dataset.cakeTone=String(o.cake||0);
    $('styleWords').textContent=birth?'蛋糕和字体':ny?'烟花和字体':car?'字体和氛围':'树形和字体';
    $('styleBtn').title=$('styleWords').textContent+' · 氛围设置';
    holidayPicker();
    if(!x)$('interaction').setAttribute('aria-label',birth?'点公仔往返送心愿，点蛋糕许愿，点星鲸回到蛋糕':car?'点公仔飞过车顶，点车身亮灯，拖动换角度':'点公仔或星钟一起倒数，轻触夜空放烟花或唤回菜单');
    if(birth)$('makeWish').querySelector('span').textContent=art.greetingVisible&&!o.loopWish?'回到蛋糕':'许个愿';
    $('nightStyle').checked=$('nightGarage').checked=!!o.starry;
    const landscapes=['灯塔海岸','极光旷野','樱花公路','银河远山'];
    document.querySelectorAll('[data-land]').forEach(n=>n.textContent=landscapes[Number(n.dataset.land)]);
    document.body.dataset.color=o.color;
    show('makeWish',birth);show('recipientRow',birth);
    show('plateBox',car);show('plateField',car);
    $('dateCaption').textContent=birth?'生日 · 可选':'提车纪念日';
    $('colorHeading').textContent=car?'出发地':'灯光配色';
    if(car){
      $('orbitOn').checked=o.turn;
      $('orbitTime').value=W.rotations.indexOf(o.period);$('orbitTime').disabled=!o.turn;
      $('orbitRate').textContent=o.turn?o.period+' 秒/圈':'已停住';
      document.querySelectorAll('[data-pose]').forEach(n=>n.setAttribute('aria-pressed',String(!o.turn&&Number(n.dataset.pose)===o.angle)));
      document.querySelectorAll('[data-land]').forEach(n=>n.setAttribute('aria-pressed',String(+n.dataset.land===o.color)));
    }
    show('carBtn',car);show('unveil',car);show('numberLine',ny);
    show('feteWords',!x);show('subtitleRow',car||birth);show('memorial',car||birth);
    $('noteBtn').querySelector('span').textContent=car?'写纪念词':'写祝福';
    $('noteBtn').setAttribute('aria-label',car?'写纪念词':'写祝福');
    if(x)$('interaction').setAttribute('aria-label','轻触夜空放烟花或唤回菜单，拖动树身旋转圣诞树');
    document.querySelectorAll('[data-model]').forEach(n=>n.setAttribute('aria-pressed',String(+n.dataset.model===o.model)));
    document.querySelectorAll('[data-font]').forEach(n=>n.setAttribute('aria-pressed',String(+n.dataset.font===o.font)));
    $('ribbon').checked=!!o.ribbon;$('numeral').checked=!!o.numeral;
    $('autoLabel').textContent=car?'沿途微光':birth?'生日烟花':'自动烟花';set('christmas',x);set('audioBtn',!audio.muted);
    show('turnLine',x);show('treeOptions',x);
    $('shade').classList.toggle('adjusting',x&&panel==='controls'&&o.view!=='l');
    frameHolidayPicker();
    document.querySelectorAll('[data-particles]').forEach(n=>n.setAttribute('aria-pressed',String(+n.dataset.particles===o.particles)));
    $('spinSpeed').value=String(W.rotations.indexOf(o.period));
    $('spinSpeed').disabled=!o.turn;
    $('speedLine').setAttribute('aria-disabled',String(!o.turn));
    $('period').textContent=o.turn?o.period+' 秒/圈':'已关闭';
    $('spinSpeed').setAttribute('aria-valuetext',o.period+' 秒一圈');
    show('clockLine',ny);show('rehearse',ny);
    $('lightsLabel').textContent=x?'飘雪':o.starry?'流动星光':car?'光斑':'星光';
    $('hintText').textContent=x?'点树点亮灯带，轻触夜空放烟花':'北京时间倒数，轻触夜空放烟花';
    if(innerWidth<590)$('hintText').textContent=x?'点树亮灯，点夜空放烟花':'北京时间倒数';
    if(o.dream){
       $('hintText').textContent=x?(pair?'星鹿每 36 秒穿过双屏':innerWidth<650?'拖动转树，点树唤星鹿':'拖动转树，点树唤星鹿，划过夜空写星光'):(innerWidth<650?'轻触放烟花':'轻触放烟花，划过夜空写星光');
    }
    if(paused)$('hintText').textContent='已暂停动态';
    else if(innerWidth>=641&&innerWidth<=1529)$('hintText').textContent=pair?'星鹿每 36 秒穿过双屏':x&&o.dream?'拖动转树，点树唤星鹿':o.dream?'划过夜空写星光':'轻触夜空放烟花';
    $('world').setAttribute('aria-label',(x?'雪夜圣诞树':car?'新车初见':birth?'生日快乐':'跨年烟花')+' '+o.verse+' '+o.sign);
    $('world').setAttribute('data-scene',o.scene);
    $('dim').style.opacity=String(1-brightness/100);
    document.querySelectorAll('[data-view]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.view===o.view)));
    document.querySelectorAll('#colors button[data-color]').forEach(n=>{
      n.hidden=Number(n.dataset.color)===3&&!car;
      n.setAttribute('aria-pressed',String(Number(n.dataset.color)===o.color));
      n.querySelector('span').textContent=(x?['松金','冰蓝','玫瑰']:car?landscapes:birth?['莓果','冰糖','蜜桃']:['琥珀金','月光蓝','烟霞粉'])[Number(n.dataset.color)];
    });
    $('layoutInfo').textContent=innerWidth/innerHeight<1.11&&['w','l','r'].includes(o.view)?'竖屏显示完整预览，转为横屏后应用所选布局。':roleCopy[views.indexOf(o.view)];
    $('dreamLabel').textContent=x?'极光星鹿':car?'跨屏光路':birth?'星鲸巡游':'跨屏引线';
    if(!x&&!paused){
      $('hintText').textContent=car?(o.color===0?'点灯塔或车身亮灯，拖动车身换角度':'点车身亮灯，拖动换角度'):birth?'点公仔送心愿，点蛋糕许愿，点星鲸返回':'点公仔或星钟倒数，点夜空放烟花'
    }else if(!x)$('hintText').textContent='动态已暂停';
    if(magic&&!paused){
       $('hintText').textContent=pair?(o.shape===0?'两屏都选星愿 · 自动':'双屏采用相同的星愿形态'):o.shape===2?'点爱心，散成星海':o.shape===3?'轻点星海中心，唤回树形':'轻点树变爱心，拖动可旋转';
       $('interaction').setAttribute('aria-label','轻点树变爱心，轻点爱心散成星海，拖动旋转');
    }
    const check={dream:o.dream,turn:o.turn,logo:o.logo,lights:o.lights,countdown:o.clock,autoFire:o.sky,eco};
    Object.keys(check).forEach(k=>$(k).checked=check[k]);
    $('glow').value=brightness;$('brightness').textContent=brightness+'%';
    pairingLine();menuSpacing();$('pauseBtn').querySelector('span').textContent=paused?'恢复动态':'暂停动态';
    actionIcon('pauseBtn',paused?'wish':'pause');set('pauseBtn',paused);
  }
  function fillCars(){
    document.querySelectorAll('[data-model]').forEach(b=>{
      const i=+b.dataset.model;art.fetch('car'+i);
      if(art.images['car'+i])W.fete.garage(b.querySelector('canvas'),i,art.images['car'+i]);
    });
  }
  function refresh(){
     styles();art.fit(o,eco||low||reduced);render();hydrateType();previous=0;lag=duration=0;
  }
  function change(scene){
    if(scene===o.scene){conceal();return}friend.reset();awaitingBuddy=false;premiere=null;art.greetingVisible=false;art.afterStart=Date.now()/1000;art.fire.clear();art.car.restart(Date.now()/1000);
    const v=o.view;angleSpeed=0;drag=null;art.dragging=false;art.dream.reset();art.wish.reset();
    o=sceneData[scene];o.view=v;tempFromLink=linkScene===scene;manualEnd=0;liveTick=null;
    standardise();audio.change(scene);endPreview();route();refresh();sendPair('set');conceal();
  }
  function openPanel(id){
     if(take)return;
     if(panel)dismiss(false,true);
     if(id==='screens')dualOpen=['l','r'].includes(o.view);
     if(id==='studio'){
        bare=o.look===2;lockedSlot=null;
        if(paired()&&!mate()&&read('takeSpan',null)===null)takeSpan=D.span
     }
     if(rehearsal!==null||queue)endPreview();
     opening=document.activeElement;clearTimeout(awayTimer);
     $('menu').classList.add('away');$('menu').hidden=true;
     panel=id;art.letterPreview=id==='postcard';
     if(id==='postcard'){render();sendPair('hi',0,{playing:false})}
     ['postcard','screens','controls','jukebox','motor','custom','studio','themes'].forEach(k=>show(k,k===panel));
     $('panel').scrollTop=0;
     $('panelTitle').textContent={custom:'定制画面',studio:'拍同款',themes:'选择主题',postcard:o.scene==='c'?'新车纪念词':o.scene==='b'?'生日贺卡':'写一句祝福',screens:'屏幕布局',controls:'氛围设置',jukebox:'音乐',motor:'选择车型'}[id];
     show('manual',false);
     $('shade').classList.toggle('motorView',id==='motor');if(id==='motor')fillCars();
    if(id==='jukebox')audio.ui();
    if(id==='postcard'){
       draft=Object.assign({},o);
       show('sendWordsRow',!!(mate()&&bridge?.words));$('sendWords').checked=false;
       show('personalHint',paired());
       if(paired())$('personalHint').textContent=o.scene==='b'?'祝福会在副驾揭晓。私人文字默认不同步。':o.scene!=='c'?'祝福显示在中控。私人文字默认不同步。':mate()?'标题和祝福在中控，提车铭牌在副驾。可勾选下方选项，只把这次题字传给已连接的另一屏。':'标题和祝福请在中控编辑，提车铭牌请在副驾编辑。';
       $('subline').placeholder=o.scene==='b'?'如  Happy Birthday':'如  Our first ride';
       $('formationText').value=o.drone||'';
       $('who').value=o.who||'';$('verse').value=o.verse;$('signature').value=o.sign;
       $('headline').value=o.title||'';$('subline').value=o.sub||'';$('dateField').value=o.date||'';$('plateField').value=o.plate||'';
       $('titleLength').textContent=Array.from(o.title||'').length+' / 22';
       const titles=o.scene==='n'?['Happy New Year','新年快乐','岁岁欢喜','烟火人间']:o.scene==='b'?['生日快乐','许个愿吧','快乐万岁','又一岁啦']:['去看海','我们有车啦','一起出发','初次见面','山海之间','自由出发','喜提新车'];
       $('titleChoices').textContent='';
       titles.forEach(v=>{
         const n=document.createElement('button');n.type='button';n.textContent=v;
         n.onclick=()=>{$('headline').value=v;edit()};$('titleChoices').appendChild(n);
       });
       $('length').textContent=Array.from(o.verse).length+' / 32';
       $('suggestions').textContent='';
       W.presets[o.scene].forEach(v=>{
         const n=document.createElement('button');n.type='button';n.textContent=v;
         n.onclick=()=>{$('verse').value=v;edit()};$('suggestions').appendChild(n);
       });
     }
     show('shade');styles();$(id).scrollTop=0;$('closeBtn').focus({preventScroll:true});
  }
  function dismiss(commit,quiet){
    if(!panel)return;
    const wasWriting=panel==='postcard';
    if(draft){
      if(!commit){o=draft;sceneData[o.scene]=o;art.opts=o;art.lastInk=''}
      else{
        peerWords.delete(o.scene);o=W.clean(o);art.opts=o;sceneData[o.scene]=o;
        if(!save(o.scene,Object.assign({},o,{view:'a'})))notify('本次可用。浏览器没有保留设置。');
        if(tempFromLink)linkScene='';tempFromLink=false;choseStyle.add(o.scene);route();
        if(o.scene!=='x'||draft.font!==o.font||draft.look!==o.look)sendPair('set');
        if($('sendWords').checked&&mate()&&bridge?.words)sendPair('words');
      }
    }
    art.letterPreview=false;draft=null;panel='';show('shade',false);show('menu');styles();render();
    if(wasWriting)sendPair('hi',0,{playing:false});
    if(quiet)conceal();else wake(3100);
    if(!quiet&&opening&&opening.tagName==='BUTTON'&&document.activeElement!==document.body)opening.focus({preventScroll:true});
  }
  function edit(){
    if(o.scene!=='x'){
       const field=(key,id,len)=>{
         const input=$(id);o[key]=W.safeText(input.value,len);
         if(Array.from(input.value).length>len)input.value=o[key];
       };
       if(o.scene==='n')field('drone','formationText',6);
       field('title','headline',22);$('titleLength').textContent=Array.from(o.title).length+' / 22';
       if(o.scene==='c'||o.scene==='b'){if(o.scene==='b')field('who','who',10);else field('plate','plateField',10);field('sub','subline',24);o.date=$('dateField').value}
    }
    o.verse=W.safeText($('verse').value,32);o.sign=W.safeText($('signature').value,12);
    hydrateType();
    $('length').textContent=Array.from(o.verse).length+' / 32';
    if(Array.from($('verse').value).length>32)$('verse').value=o.verse;
    if(Array.from($('signature').value).length>12)$('signature').value=o.sign;
    show('manual',false);art.lastInk='';render();
  }
  function shareUrl(role){
    let base=location.origin+location.pathname.replace(/(?:index|reel)\.html$/,'');
    const hash=W.encode({...o,view:role||o.view});
    return base+hash+(role&&!hash.includes('.')?'.e30':'');
  }
  async function copyLink(role){
    if(draft)edit();
    const url=shareUrl(role);
    try{
      if(!navigator.clipboard||!navigator.clipboard.writeText)throw new Error('manual');
      await navigator.clipboard.writeText(url);
      notify(({l:'中控',r:'副驾'})[role]?(({l:'中控',r:'副驾'})[role]+'链接已复制'):'祝福链接已复制');
      show('manual',false);
    }catch(e){
      show('manual');$('fallback').value=url;$('fallback').select();$('fallback').scrollIntoView({block:'nearest'});
    }
  }
  // Device clocks handle the continuous show. A local broadcast is optional for paired tabs.
  const paired=()=>o&&['l','r'].includes(o.view)&&innerWidth/innerHeight>=1.11;
  let bridge=null,seen=-1e9,queue=null,receiving=false,nextPing=0,pairedRole='';
  const token=Math.random().toString(36).slice(2);
  function resetInteraction(){
    manualEnd=0;liveTick=null;friend.reset();awaitingBuddy=false;queue=premiere=rehearsal=goal=null;
    art.wish.reset();art.dream.reset();art.rewind=null;art.greetingVisible=false;art.fire.clear();
    angleSpeed=0;art.shift=.01;art.spin=new W.TreeSpin();art.car.drag=null;art.dragging=false;
    show('endTest',false);art.lastInk='';lastCue=-1
  }
  function override(at,length){
    if(paired()&&Number.isFinite(at))manualEnd=Math.round(at+length*1000);
  }
  function manualLength(){
    return o.scene==='b'?o.holdCake?86400:29:o.scene==='n'?38.8:o.scene==='c'?Math.max(20,o.period+8):19.5
  }
  function automaticAt(ms){
    if(take||!paired())return false;
    if(manualEnd){
       if(ms<manualEnd)return false;
       resetInteraction()
    }
    return rehearsal===null
  }
  let sameSide=-1e9,returning=false;
  const mate=()=>paired()&&pairedRole!==o.view&&Date.now()-seen>=0&&Date.now()-seen<6800;
  const localState=()=>({scene:o.scene,look:o.look,hat:o.hat,starry:o.starry,color:o.color,model:o.model,cake:o.cake,font:o.font,loopWish:o.loopWish,holdCake:o.holdCake,display:o.display,ribbon:o.ribbon,dream:o.dream,lights:o.lights,logo:o.logo,sky:o.sky,turn:o.turn,clock:o.clock,particles:o.particles,shape:o.shape,period:o.period,angle:o.angle,numeral:o.numeral});
  function sendPair(action,at=0,extra={}){
    if(!bridge||!paired()||receiving||bridge.separate)return;
    const packet={token,from:o.view,action,at,visual:localState(),busy:panel==='postcard',...extra};
    if(action==='hi'||action==='ok'){
      packet.interaction=playingStar();
      if(take)packet.shot=take.at
    }
    if(action==='words')packet.words={title:o.title,verse:o.verse,sign:o.sign,sub:o.sub,plate:o.plate,date:o.date,who:o.who,drone:o.drone};
    try{bridge.postMessage(packet)}catch(e){}
  }
  function slot(now){return Math.ceil((now+4900)/30000)*30000}
  function filmControls(){
    const q=C.sheet(o,takeSpan),remote=paired()&&!mate();
    // The printed slot is a promise: keep it until the user leaves, a
    // connection changes, or it expires. Never recalculate it on a click.
    if(!remote)lockedSlot=null;
    else if(lockedSlot==null)lockedSlot=slot(Date.now());
    $('takeTheme').textContent=C.names[o.scene];$('takeName').textContent=q.name;
    const el=$(C.index[o.scene]),artCard=el.style.getPropertyValue('--cover');
    document.querySelector('.takeCover').style.setProperty('--cover',artCard);
    $('score').textContent='';
    q.cues.forEach(([sec,title],i)=>{
      if(i)$('score').appendChild(document.createElement('i'));
      const cell=document.createElement('span'),num=document.createElement('b');
      num.textContent='00:'+W.digits(sec);
      cell.append(num,document.createTextNode(title));$('score').appendChild(cell)
    });
    document.querySelectorAll('[data-span]').forEach(n=>n.setAttribute('aria-pressed',String(+n.dataset.span===takeSpan)));
    $('loopTake').checked=repeat;$('bareTake').checked=bare;$('bareTake').disabled=o.look===2;
    const expired=remote&&lockedSlot<=Date.now();
    show('joinTake',remote);
    $('joinTake').textContent='直接跟拍 · '+takeSpan+' 秒当前进度';
    $('startTake').querySelector('span').textContent=remote?(expired?'场次已过 · 查看下一场':'预约同一场 · '+timeTag(lockedSlot)):mate()?'两屏一起开始 · 倒数 3 秒':'开始倒数 · 3 秒';
    $('takeHint').textContent=remote?'两屏同主题、同时长，分别点「直接跟拍」，晚开也能跟上。要从头拍，请两边预约同一场。':
      mate()&&partnerBusy?'另一屏正在编辑，请等待对方保存或关闭。':'请先用手机开始录像。倒数后隐藏全部菜单，轻点画面可结束。';
    $('startTake').disabled=mate()&&partnerBusy
  }
  // Only a reload of this particular isolated tab can resume its take.
  // No link parameters, identity, text, filenames or cross-tab storage.
  function bookmarkFilm(t){
    if(!paired()||t&&mate())return;
    try{
       const state={...history.state};
       if(t)state.winterFilm={scene:o.scene,view:o.view,at:t.at,span:t.span,repeat:t.repeat,bare:t.bare,follow:t.follow===true};
       else delete state.winterFilm;
       history.replaceState(state,'',location.href)
    }catch(_){}
  }
  function resumeFilm(){
    if(!paired()||twin||tourStart!==null)return;
    const t=history.state?.winterFilm;
    if(!t)return;
    const reload=performance.getEntriesByType?.('navigation')?.[0]?.type==='reload';
    if(reload&&o.scene===t.scene&&o.view===t.view&&C.valid(t,Date.now())){
       beginFilm({at:t.at,span:t.span,bare:t.bare,repeat:t.repeat,follow:t.follow===true})
    }else bookmarkFilm(null)
  }
  function clearFilmUi(){
    clearTimeout(releaseHandle);show('reelBar',false);show('finishTake',false);show('slate',false);document.body.classList.remove('rolling');
    $('world').style.opacity='';$('ink').style.opacity='';$('interaction').removeAttribute('aria-live');
  }
  function stopFilm(tell=true,quiet=false){
    if(!take)return;
    bookmarkFilm(null);take=null;tourStart=null;clearFilmUi();prevRound=-1;manualEnd=0;report();
    if(tell)sendPair('stopFilm');
    paused=previousPause;pausedAt=null;premiere=null;art.rewind=null;art.greetingVisible=false;
    art.spin=new W.TreeSpin();art.car.restart(Date.now()/1000);art.afterStart=Date.now()/1000;
    art.wish.reset();art.dream.reset();art.fire.clear();art.lastInk='';art._labelKey=null;art.pose=null;
    if(filmStart!==null){art.shift=filmStart;filmStart=null}
    styles();render();if(quiet)conceal();else wake(4500)
  }
  function beginFilm(t){
    if(!C.valid(t,Date.now())||panel==='postcard')return;
    if(panel)dismiss(false,true);
    if(take)stopFilm(false,true);
    friend.reset();awaitingBuddy=false;manualEnd=0;liveTick=null;previousPause=paused;take=t;bookmarkFilm(t);filmStart=art.shift;
    clearTimeout(awayTimer);clearTimeout(noticeTimer);show('toast',false);show('endTest',false);
    queue=rehearsal=premiere=pausedAt=null;paused=false;prevRound=-1;angleSpeed=0;drag=null;
    art.rewind=null;art.greetingVisible=false;art.lastInk='';art.dragging=false;art.car.drag=null;art.fire.clear();
    art.dream.reset();art.wish.reset();art.shift=.01;previous=0;wishCue=0;
    $('interaction').setAttribute('aria-label','正在拍同款，轻触显示结束按钮，按 Esc 退出');
    document.body.classList.add('rolling');conceal();report();
    render()
  }
  function slate(q){
    if(!q.pre){show('slate',false);return}
    show('slate');const left=Math.ceil(-q.elapsed),waiting=left>3;
    const digit=waiting?timeTag(take.at):String(left);
    if($('slateTime').textContent!==digit||$('slateLabel').textContent==='准备拍摄'||$('slateLabel').dataset.theme!==o.scene+q.span){
       $('slateLabel').dataset.theme=o.scene+q.span;
       $('slateTime').textContent=digit;$('slateTime').style.fontSize=waiting?'min(12vw,15vh)':'';
       $('slateLabel').textContent=waiting?'同一场次 · 请核对两屏时间':C.names[o.scene]+'  ·  '+q.span+' 秒';
       $('slateNote').textContent=waiting?'最后 3 秒倒数，点取消可重新选择':'请用手机录像';
    }
  }
  function startFilm(){
    if(take||mate()&&partnerBusy)return;
    const ms=Date.now(),remote=paired()&&!mate();
    if(remote&&(lockedSlot==null||lockedSlot<=ms)){
       lockedSlot=slot(ms);filmControls();notify('上场已开始，请核对新时间，或直接跟拍。');return
    }
    const at=remote?lockedSlot:ms+3000;
    const data={at,span:takeSpan,repeat,bare:bare||o.look===2};
    save('takeSpan',takeSpan);save('repeat',repeat);
    beginFilm(data);sendPair('film',at,{take:data})
  }
  function promptStop(){
    const control=tourStart===null?'finishTake':'reelBar';
    show(control);clearTimeout(releaseHandle);
    releaseHandle=setTimeout(()=>show(control,false),control==='reelBar'?5400:3600)
  }
  function showProgress(){
    const on=paired();
    show('duetMeter',on);
    if(!on)return;
    const cue=paused?'已暂停':liveTick?D.chapter(o,liveTick):'互动中';
    const time=liveTick?W.digits(Math.floor(liveTick.q))+' / 36 秒':'结束后自动跟上';
    const name=C.names[o.scene]+' · '+cue;
    if($('duetCue').textContent!==name)$('duetCue').textContent=name;
    if($('duetTime').textContent!==time)$('duetTime').textContent=time;
    $('duetFill').style.transform='scaleX('+(liveTick?liveTick.q/36:0)+')';
  }
  function pairingLine(){
    if(!o)return;
    buddyUI();report();
    if(panel==='studio')filmControls();
    if(panel==='postcard')show('sendWordsRow',!!(mate()&&bridge?.words));
    const on=mate(),side=o.view==='l'?'副驾':'中控',active=paired();
    const status=!active?'choose':on?'connected':Date.now()-sameSide<6800?'duplicate':wasPaired?'offline':Date.now()-joinedAt<4800?'waiting':'clock';
    $('pairSignal').dataset.status=status;
    $('pairState').textContent={
      choose:duoRole(o.view)?'竖屏预览 · 请把设备转为横屏':'选择本屏位置',
      duplicate:'位置重复 · 请把另一屏设为'+side,
      connected:'已连接'+side+' · '+(partnerBusy?'对方正在编辑':bridge?.transport||'本机窗口'),
      offline:'已切回时钟同步 · 两屏独立播放',
      waiting:'时钟同步 · 正在寻找'+side,
      clock:'时钟同步 · 两屏独立播放'
    }[status];
    const note=active&&o.scene==='n'&&!o.clock&&o.sky?' 循环倒数为演示，跨年时按北京时间。':'';
    $('duetCode').textContent='样式码  '+D.code(o);
    showProgress();
    $('pairInfo').textContent=(on?'任一屏可以换主题、点公仔或拍同款。题字默认不发送。':active?
      '在'+side+'选同一主题，核对样式码和系统时间。晚开会自动跟上，单边触摸不会传到另一屏。':
      '中控选左，副驾选右。选好位置即自动同步，音乐只开一边。')+note;
    $('defaultPair').disabled=!!partnerBusy&&on;
  }
  function playingStar(){
    if(take)return 0;
    if(paired()&&manualEnd&&Date.now()<manualEnd){
       const anchor=friend.pass?.at??friend.at??premiere??rehearsal??(art.wish.start!=null?Math.round(art.wish.start*1000-240):0);
       if(anchor)return Math.min(anchor,Date.now())
    }
    if(o.scene==='b'){
       const since=friend.pass?.at||friend.at||premiere;
       if(since)return Math.min(since,Date.now())
    }
    if(friend.at==null)return 0;
    const age=Date.now()-friend.at;
    return age>=-350&&age<19500?friend.at:0
  }
  function validLeg(r){
    return !!r&&[0,1].includes(r.to)&&Number.isFinite(r.from)&&r.from>=0&&r.from<=1&&
       Number.isSafeInteger(r.at)&&r.at<=Date.now()+950&&r.at>0
  }
  function receiveBirthday(d){
    if(d.action==='pass'&&(!validLeg(d.leg)||!Number.isSafeInteger(d.at)||Math.abs(d.at-Date.now())>8000))return;
    const at=d.action==='pass'?d.showAt:d.at;
    if(at!=null&&(!Number.isSafeInteger(at)||at>Date.now()+2580||at<1))return;
    if(d.action==='pass'&&friend.pass&&(d.leg.at<friend.pass.at||d.leg.at===friend.pass.at&&d.from==='r'))return;
    if(d.action==='pass'&&paused)pauseMotion(false);
    if(at||d.leg)override(Math.max(at||0,d.leg?.at||0),manualLength());
    premiere=at;friend.at=Number.isSafeInteger(at)&&d.companionAt===at-1850?d.companionAt:null;
    friend.pass=validLeg(d.leg)?{at:d.leg.at,from:d.leg.from,to:d.leg.to}:null;
    if(d.paused&&Number.isSafeInteger(d.still))pausedAt=d.still;
    queue=null;awaitingBuddy=false;art.rewind=null;clearTimeout(awayTimer);
    show('endTest',false);conceal();render()
  }
  function leadsPair(d){
    if(take&&d.playing){
       if(take.at!==d.shot&&Number.isSafeInteger(d.shot))return take.at>d.shot;
       return o.view==='l'
    }
    if(take)return true;
    if(d.playing)return false;
    const other=Number.isSafeInteger(d.interaction)&&Math.abs(Date.now()-d.interaction)<(d.visual.scene==='b'?86400000:80000)?d.interaction:0;
    const mine=playingStar();
    if(mine!==other)return mine>other;
    return o.view==='l'
  }
  function sendWelcome(){
     if(panel==='postcard'||!mate())return;
     const cue=take?null:rehearsal??premiere??(wishing()&&art.wish.start!=null?Math.round((art.wish.start-.24)*1000):null);
     sendPair('welcome',cue,{take,paused,still:pausedAt,bias:friend.bias,angle:art.shift,companionAt:friend.at,leg:friend.pass,arc:friend.arc})
  }
  function ping(){
     if(!paired()||document.hidden)return;
     const now=Date.now();
     if(now>=nextPing){
        sendPair('hi',0,{request:!mate()||returning,playing:!!take});returning=false;nextPing=now+1550;pairingLine()
     }
  }
  try{
     bridge=W.screenLink();
     bridge.onmessage=e=>{
       const d=e.data;
       if(!paired()||!d||d.token===token||!d.visual||!['x','n','c','b'].includes(d.visual.scene))return;
       if(d.from===o.view){
          if(d.action==='hi'&&!mate()){
             const fresh=Date.now()-sameSide>6800;sameSide=Date.now();
             if(fresh&&panel==='screens')pairingLine()
          }
          return
       }
       if(d.from!==(o.view==='l'?'r':'l'))return;
       if(d.action==='bye'){seen=-1e9;partnerBusy=false;pairingLine();return}
       const fresh=!mate(),busyChanged=partnerBusy!==!!d.busy;
       seen=Date.now();pairedRole=d.from;partnerBusy=!!d.busy;wasPaired=true;
       if(fresh||busyChanged)pairingLine();
       if(d.action==='hi'){
         sendPair('ok',0,{playing:!!take});
         const disagree=d.visual.scene!==o.scene||JSON.stringify(D.style(d.visual))!==JSON.stringify(D.style(o))||take&&d.playing&&d.shot!==take.at;
         if(!partnerBusy&&((fresh||d.request||disagree)&&leadsPair(d)||take&&!d.playing))sendWelcome();
         return
       }
       if(d.action==='ok'){
         if(fresh&&leadsPair(d)&&!partnerBusy)sendWelcome();
         return
       }
       if(d.action==='companion'&&[0,1].includes(d.visual.hat)){
          setHat(d.visual.hat,false);rememberVisual();return
       }
       if(panel==='postcard'||!['sendStar','pass','set','cue','cancel','pause','resume','words','welcome','film','stopFilm','shift','deer','torch','restart'].includes(d.action))return;
       receiving=true;
       try{
         if(d.action==='stopFilm'){stopFilm(false);return}
         if(d.action==='welcome'&&take&&take.at===d.take?.at&&take.span===d.take.span&&o.scene===d.visual.scene&&take.bare===d.take.bare&&take.repeat===d.take.repeat&&!!take.follow===!!d.take.follow)return;
         if((d.action==='film'||d.action==='welcome'&&d.take)&&!C.valid(d.take,Date.now()))return;
         if(take&&d.action!=='film'){
            if(d.action==='welcome'&&!d.take)return;
            if(d.action!=='set'&&d.action!=='restart'&&!(d.action==='welcome'&&d.take))return;
            stopFilm(false,true)
         }
         if(d.action==='pass'){
           if(o.scene==='b'&&d.visual.scene==='b')receiveBirthday(d);
           return
         }
         if(d.action==='shift'){
           if(Number.isFinite(d.angle)&&o.scene==='x'){art.shift=d.angle;angleSpeed=0;render()}
           return
         }
         if(d.action==='deer'){override(d.at,22);art.dream.cue(d.at/1000);art.dream.pairedCue=d.at/1000;render();return}
         if(d.action==='torch'){
           if(Number.isFinite(d.x)&&Number.isFinite(d.y)&&Math.abs(Date.now()-d.at)<2500){
              art.fire.touch(art.f.W*d.x-art.f.D,art.f.H*d.y,d.at/1000,art.f)
           }
           return
         }
         if(d.action==='cancel'){
           friend.reset();endPreview();friend.glide(d.arc);
           if(o.scene==='b')override(d.at||Date.now(),o.holdCake?86400:6);
           if(o.scene==='b'&&art.greetingVisible)art.rewind=(d.at||Date.now())/1000;
           premiere=null;art.greetingVisible=false;render();styles();conceal();return
         }
         if(d.action==='words'){
           if(o.scene!==d.visual.scene||!d.words||typeof d.words!=='object')return;
           peerWords.add(o.scene);const next={...o};
           for(const k of ['title','verse','sign','sub','plate','date','who','drone'])if(k in d.words)next[k]=d.words[k];
           o=sceneData[o.scene]=W.clean(next);art.opts=o;art.lastInk='';hydrateType();render();
           notify('已接收另一屏的题字。');return;
         }
         if(d.action==='pause'||d.action==='resume'){pauseMotion(d.action==='pause',d.at);return}
         if(o.scene!==d.visual.scene){if(panel)dismiss(false,true);change(d.visual.scene)}
         const v=localState();
         Object.keys(v).forEach(k=>{if(Object.hasOwnProperty.call(d.visual,k))v[k]=d.visual[k]});
         const next=W.clean({...o,...v});
         if(o.shape!==next.shape||o.particles!==next.particles)art.wish.reset();
         if(next.cake!==o.cake||next.holdCake!==o.holdCake||next.loopWish!==o.loopWish||next.model!==o.model||next.angle!==o.angle||next.turn!==o.turn||next.color!==o.color){
           premiere=null;art.greetingVisible=false;
           if(next.scene==='b')friend.reset();
           if(next.scene==='c')art.car.restart(Date.now()/1000)
         }
         o=sceneData[o.scene]=next;
         if(next.hat!==hat){
           hat=next.hat;
           for(const data of Object.values(sceneData))data.hat=hat
         }
         if(Number.isFinite(d.angle))art.shift=d.angle;
         choseStyle.add(o.scene);rememberVisual();
         if(d.action==='restart'||d.action==='welcome'&&!d.take){
            manualEnd=0;friend.reset();awaitingBuddy=false;premiere=null;queue=null;rehearsal=null;art.rewind=null;art.greetingVisible=false;
            art.wish.reset();art.dream.reset();paused=!!d.paused;pausedAt=paused&&Number.isSafeInteger(d.still)?d.still:null;show('endTest',false);
            if(Number.isFinite(d.bias)&&d.bias>=0&&d.bias<86400)friend.bias=d.bias;
            if(d.action==='restart'&&panel)dismiss(false,true)
         }
         refresh();conceal();
         if(d.action==='film'||d.action==='welcome'&&d.take){
           if(!take||take.at!==d.take.at)beginFilm(d.take);return
         }
         if(d.action==='welcome'&&o.scene==='b'){receiveBirthday(d);return}
         const st=d.action==='sendStar'?d.at:d.action==='welcome'?d.companionAt:null;
         if(Number.isSafeInteger(st)&&Date.now()-st>=-800&&Date.now()-st<19500){
           playStar(st,d.arc);return
         }
         if(d.action==='welcome'&&Number.isFinite(d.at)&&Date.now()-d.at>=0&&(o.scene==='b'||Date.now()-d.at<manualLength()*1000))runShow(d.at,false,d.arc);
         if(d.action==='cue'&&Number.isFinite(d.at)&&Math.abs(Date.now()-d.at)<manualLength()*1000)runShow(d.at,false,d.arc);
       }finally{receiving=false}
     };
  }catch(e){}
  function togglePause(){
    const at=Date.now();
    pauseMotion(!paused,at);sendPair(paused?'pause':'resume',at)
  }
  function pauseMotion(still,at){
    const now=Number.isSafeInteger(at)&&Math.abs(at-Date.now())<1500?at:Date.now();
    if(still&&!paused)pausedAt=now;
    if(paused&&!still&&pausedAt!=null){
       const delta=Math.max(0,now-pausedAt);
       if(!paired()||manualEnd){friend.bias+=delta/1000;if(friend.arc)friend.arc.at+=delta}
       if(paired()&&manualEnd)manualEnd+=delta
    }
    if(paused&&!still&&pausedAt!=null&&o.scene!=='x'){
      const lag=Math.max(0,now-pausedAt);
      if(premiere!==null)premiere+=lag;
      if(friend.pass)friend.pass.at+=lag;
      if(art.rewind!=null)art.rewind+=lag/1000;
      if(art.car.start!=null)art.car.start+=lag/1000;
      if(art.afterStart!=null)art.afterStart+=lag/1000
    }
    if(paused&&!still&&pausedAt!=null&&friend.at!=null){
      const drift=Math.max(0,now-pausedAt);
      friend.at+=drift;
      if(o.scene==='x'){art.dream.origin+=drift/1000;art.dream.pairedCue=art.dream.origin}
    }
    paused=still;art.fire.clear();angleSpeed=0;styles();render()
  }
  // A tap starts a single common timeline. The star reaches the wick before
  // the cake dissolves, and reaches the tree just before it opens into a heart.
  function playStar(at,arc){
    if(take)return;
    awaitingBuddy=false;queue=null;paused=false;pausedAt=null;art.rewind=null;
    override(at,manualLength());friend.at=at;friend.pass=null;friend.glide(arc);clearTimeout(awayTimer);conceal();
    if(o.scene==='x'){
       angleSpeed=0;art.wish.reset();art.dream.reset();
       const origin=at/1000+3.76-8.85;
       art.dream.cue(origin);art.dream.pairedCue=origin;
       audio.chime([74,81,86]);styles();show('endTest',false);render();
    }else{
       if(o.scene==='b')art.greetingVisible=false;
       runShow(at+(o.scene==='b'?1850:0),true);
    }
  }
  // The first touch lights the wick. Further taps direct just the courier,
  // leaving the original star whale, greeting and reveal time untouched.
  function dispatchFriend(ms){
    if(o.scene==='b'&&(premiere!=null||friend.pass||o.loopWish&&art.phase?.age>=0&&art.phase.age<23)){
       if(paused)pauseMotion(false);
       const m=friend.stats,from=m?.progress??0;
       const to=from<.018?1:from>.982?0:m?.target?0:1;
       override(ms,manualLength());friend.arc=null;friend.pass={at:ms,from,to};
       queue=null;awaitingBuddy=false;clearTimeout(awayTimer);conceal();show('endTest',false);
       audio.chime(to?[81,86,88]:[86,83,79]);
       render();sendPair('pass',ms,{leg:friend.pass,showAt:premiere,companionAt:friend.at});return
    }
    const arc=o.scene==='b'?null:friend.leave(art,ms);
    playStar(ms,arc);sendPair('sendStar',ms,{arc})
  }
  function starTap(){
    if(take||panel==='postcard')return;
    if(mate()&&partnerBusy){notify('另一屏正在编辑祝福，稍后再试。');return}
    if(panel)dismiss(false,true);
    const ms=Date.now();
    if(queuedOrPlaying(ms))return;
    if(paired()&&!mate()){
       awaitingBuddy=true;queue=Math.ceil((ms+2500)/30000)*30000;
       clearTimeout(awayTimer);conceal();waitForStart(ms);return;
    }
    dispatchFriend(ms);
  }
  function queuedOrPlaying(ms){
     if(queue)return true;
     if(o.scene==='n'&&rehearsal!=null){showExit();return true}
     if(o.scene==='b')return !paused&&(ms-(friend.pass?.at||friend.at||0)<320);
     return friend.at!=null&&ms-friend.at<1350&&!paused;
  }
  function runShow(at,companion=false,arc){
    override(at,manualLength());
    if(!companion){friend.reset();friend.glide(arc)}
    if(wishing()&&o.shape>1){o.shape=1;persist()}
    queue=null;paused=false;pausedAt=null;styles();clearTimeout(awayTimer);conceal();
    if(wishing()){
      angleSpeed=0;art.wish.cue(at/1000);show('endTest',false);
      audio.chime([74,81,86,90]);
    }else if(o.scene==='n'){
      rehearsal=at;goal=W.timeAt(at).midnight;
      $('endTest').innerHTML='倒数预演 · 退出 <svg><use href="#i-x"/></svg>';show('endTest');showExit();report();
    }else if(o.scene==='b'){
      art.rewind=null;premiere=at;show('endTest',false);audio.chime([72,76,79,84]);
    }else if(o.scene==='c'){
      art.car.restart(at/1000);premiere=at;show('endTest',false);
      audio.chime([69,73,76,81]);
    }
    render();
  }
  function celebrate(){
    if(o.scene==='x'&&!wishing()||rehearsal!==null||queue)return;
    const ms=Date.now();
    const separate=paired()&&!mate();
    let phase=0;
    if(o.scene==='b'&&art.greetingVisible&&!o.loopWish){
       const arc=paused?null:friend.leave(art,ms);
       override(ms,o.holdCake?86400:6);friend.reset();friend.glide(arc);art.rewind=paused?null:ms/1000;premiere=null;art.greetingVisible=false;art.lastInk='';
       sendPair('cancel',ms,{arc});styles();conceal();render();return
    }
    if(wishing()&&!separate){
       const a=art.pose?art.pose.a:-4;
       if(a>=1.98&&a<5)phase=4.98+.24;
       else if(a>=7.5&&a<9.45)phase=9.37+.24;
       else if(a>=.02&&a<12.35){
         if(paused)togglePause()
         conceal();return;
       }
    }
    if(separate){
      queue=Math.ceil((ms+2500)/30000)*30000;
      waitForStart(ms);clearTimeout(awayTimer);conceal();
    }else{
       const at=ms-phase*1000,arc=o.scene==='c'?friend.leave(art,at):null;
       runShow(at,false,arc);sendPair('cue',at,{arc})
    }
  }
  function waitForStart(ms){
    if(!queue)return;
    $('endTest').classList.remove('faded');
    if(ms>=queue){
      if(awaitingBuddy){dispatchFriend(queue);return}
      const hop=wishing()?(o.shape===2?5220:o.shape===3?9610:0):0;
      const at=queue-hop;runShow(at);sendPair('cue',at);return;
    }
    const tag=timeTag(queue);
    const s='两屏都点同场 · '+tag+' 开始  ·  取消';
    if($('endTest').textContent!==s)$('endTest').textContent=s;
    show('endTest');
  }
  function preview(){
    if(o.scene!=='n'||rehearsal!==null)return;
    celebrate();
  }
  function endPreview(){
    if(rehearsal===null&&!queue)return;
    manualEnd=0;friend.reset();awaitingBuddy=false;queue=null;rehearsal=null;goal=null;show('endTest',false);art.fire.clear();report();if(twin)conceal();else wake();render();
  }
  let typeRev=0;
  const inPageGlyphs=new Set(" !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~·áéñóú–—’、。一万上下不世个中为主乐乘也了事于亮亲人今从以们伴作你倒儿先光公出初到动华去又友发只可同后吧吹和哪啦喜回圆圣在地场城士夜大天奔女好如妈始婆子安定宝客家寒小就山岁己带常平年开往得心必快念恭想意愿慢成我所提数新方旅日明星春是晚景更有朋望次欢止每永河浪海淋满漫火点烟热爱爸现球理甜生用由界白的皆相盼看真祝移站第简糕繁约纪终给美老而肩胜能自至花落蛋蝉行要见角记许诞请谢贝赴起跨路身车载边达过远追途都里长闪间限陪雪霞顺风黑！，？");
  function hydrateType(){
    if(!document.fonts||!document.fonts.load)return;
    const id=++typeRev;
    const jobs=[['Plain','ABC'],['Burst','2027'],['Pen','ABC'],['Drive','一起出发'],['Moon','生日快乐']];
    if(o.scene!=='x'){
      const text=[o.title,o.verse,o.who,o.plate,o.sub,o.drone].join('')||'星愿';
      if(o.scene==='n')jobs.push(['Quill','0123456789'],['Classic','NEW YEAR 0123456789'],['Verse','和你一起倒数']);
      const chosen=o.font%2?'Letter':'Classic';
      if(o.font<2)art.fetch(o.font?'penMark':'filmMark');
      else {
        jobs.push(['Swashes','Happy Birthday Make a Wish Hello i6 MEGA New Year'],['Verse','一路有你，平安又欢喜。'],['Burst','Happy Birthday Make a Wish Hello i6 MEGA New Year']);
        if(Array.from(text+o.sign).some(ch=>!inPageGlyphs.has(ch)))jobs.push(['ClassicAll',text+o.sign])
      }
      jobs.push([chosen,text]);
      if(o.title&& !['许个愿吧','去看海','生日快乐'].includes(o.title)||o.drone)
        jobs.push([chosen+'All',text]);
    }
    // Only request the larger fonts for custom characters missing from the built-in faces.
    const missing=s=>Array.from(s||'').some(c=>!inPageGlyphs.has(c));
    if(o.scene==='x'){
      const extra=o.verse+o.sign;
      jobs.push(['Quill','Merry Christmas'],['Verse','一路有你，平安又欢喜。']);
      if(missing(extra))jobs.push(['ClassicAll',extra]);
    }
    Promise.all(jobs.map(([name,txt])=>document.fonts.load('48px '+name,txt))).then(()=>{
      if(id===typeRev){sampleColor=-1;holidayPicker();art.lastInk='';render()}
    }).catch(()=>{});
  }
  if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',()=>{
    sampleColor=-1;holidayPicker();art.lastInk='';render()
  });
  let lastChime='',lastCue=-1,wishCue=0;
  function render(){
    if(!art.f)return;
    const ms=Date.now();
    const wall=paused&&pausedAt!=null?pausedAt:ms;
    const automatic=automaticAt(wall),test=rehearsal!==null;
    if(take&&!take.repeat&&ms>=take.at+take.span*1000){stopFilm(false,true);return}
    const clock=take?C.frame(o,take,ms):automatic?D.frame(o,wall):W.showtime(ms,rehearsal,goal);
    const follow=take?.follow&&take.span===D.span;
    if(follow){
       const natural=D.frame(o,ms);
       if(natural.duet.guided)clock.duet=natural.duet
    }
    liveTick=clock.duet||null;
    if(take){
      const q=clock.take;slate(q);
      if(prevRound!==q.loop){
        art.spin=new W.TreeSpin();art.fire.clear();art.lastInk='';prevRound=q.loop;
        lastCue=-1;lastChime='';art.dream.reset();art.wish.reset();wishCue=0;
      }
      const edge=q.pre?1:W.After.s(0,.38,q.q)*(1-W.After.s(q.span-.39,q.span,q.q));
      const curtain=follow?1:tourStart!==null?edge:q.pre?1:.27+.73*edge;
      $('world').style.opacity=String(curtain);
    }else if(!automatic){
      clock.preview=test;
      clock.premiere=(o.scene==='c'||o.scene==='b')&&premiere!=null?Math.max(o.scene==='b'?-2:0,((paused&&pausedAt!=null?pausedAt:ms)-premiere)/1000):null;
    }
    art.take=clock.take||(liveTick?.guided?liveTick:null);
    art.look=art.take&&art.take.bare?2:o.look;
    if(!test&&!o.clock&&o.scene!=='n')clock.last=false;
    const fullPause=paused&&!test;
    if(fullPause&&pausedAt===null)pausedAt=ms;
    if(!fullPause)pausedAt=null;
    const sec=take&&!follow?clock.take.t:(fullPause?pausedAt:ms)/1000;
    realAt=sec;
    if(o.scene==='c'&&clock.premiere!==null&&clock.premiere>=3.47&&clock.premiere<3.72&&lastCue!==premiere&&!fullPause){
       audio.chime([69,76,81,85,88]);lastCue=premiere;
    }
    if(o.scene==='b'&&clock.premiere!==null&&clock.premiere>=2.38&&clock.premiere<2.8&&lastCue!==premiere&&!fullPause){audio.chime([72,76,79,84,88]);lastCue=premiere}
    if(o.scene==='n'&&(clock.last||clock.finale)&&!fullPause&&!clock.take?.pre){
      let tag=clock.year+'-'+clock.seconds;
      if(lastChime!==tag){
        if(clock.last)audio.chime([69+clock.seconds%2*3]);
        if(clock.finale&&clock.delta>-1.6)audio.chime([62,69,74,78,81,86]);
        lastChime=tag;
      }
    }else lastChime='';
    art.render(sec,sec,clock,fullPause);
    friend.draw(art,sec,clock);
    if(panel==='screens')showProgress();
    if(twin)report(clock,ms);
    if(panel==='custom'&&friend.img?.loaded)friend.portrait($('buddyFace'),sec);
    if(take&&clock.take.pre)return;
    if(o.scene==='b'){
      const label=art.greetingVisible&&!o.loopWish?'回到蛋糕':'许个愿';
      const btn=$('makeWish').querySelector('span');if(btn.textContent!==label)btn.textContent=label;
      if(!take&&!automatic&&o.loopWish&&clock.premiere!==null&&clock.premiere>=35.9){
        if(!art.f.dual)art.afterStart=premiere/1000+30;
        premiere=null
      }
    }
    if(!take&&!automatic&&o.scene==='c'&&clock.premiere!==null&&clock.premiere>o.period+8){
      art.car.restart(sec);premiere=null;
    }
    if(wishing()){
      wishButton();
      const a=art.pose.a;
      const sparkle=a>=1.78&&a<2.14?1:a>=12.08&&a<12.47?2:0;
      if(sparkle&&wishCue!==sparkle&&!fullPause&&art.f.drawTree)
        audio.chime(sparkle===1?[79,83,86]:[81,85,88,93]);
      wishCue=sparkle;
    }else wishCue=0;
    if(o.scene==='x'&&o.dream&&!fullPause&&art.f.drawTree&&art.age>=8.55&&art.age<8.83){
      if(!art.dream.ringing)audio.chime([81,86,90,93]);
      art.dream.ringing=true;
    }else art.dream.ringing=false;
  }
  function animate(now){
    requestAnimationFrame(animate);
    if(document.hidden||!art.f)return;
    if(tourStart!==null)tourBeat(Date.now());ping();if(queue)waitForStart(Date.now());
    const interval=paused&&rehearsal===null?(o.scene==='x'?990:250):(eco||low||reduced?48:31);
    if(now-previous<interval)return;
    const dt=previous?Math.min((now-previous)/1000,.25):0;
    if(rehearsal!==null&&Date.now()-rehearsal>=38800)endPreview();
    if(!drag&&Math.abs(angleSpeed)>.001&&o.turn&&!paused&&o.scene==='x'){
       art.shift+=angleSpeed*dt;angleSpeed*=Math.exp(-dt*3.85);
    }
    if(dt>0&&!eco&&!low&&!paused&&!panel&&dt<.22){
      duration+=dt;if(dt>.074)lag+=dt;
      if(duration>5.2){
         if(lag>duration*.57){low=true;refresh()}
         duration=lag=0;
      }
    }
    previous=now;render();
  }
  async function fullscreen(){
    const doc=document,el=doc.documentElement;
    try{
      if(doc.fullscreenElement||doc.webkitFullscreenElement)await (doc.exitFullscreen||doc.webkitExitFullscreen).call(doc);
      else await (el.requestFullscreen||el.webkitRequestFullscreen).call(el);
      conceal();
    }catch(e){
       conceal();notify('网页菜单已隐藏。可点车机浏览器的全屏键。',3200);
    }
  }
  function labelFull(){
     const on=!!(document.fullscreenElement||document.webkitFullscreenElement);
     $('fullBtn').querySelector('span').textContent=on?'退出全屏':'全屏';$('fullBtn').setAttribute('aria-label',on?'退出全屏':'全屏');actionIcon('fullBtn',on?'exit':'full');
  }
  function capture(){
    const a=document.createElement('a');
    if(!('download'in a)||!HTMLCanvasElement.prototype.toBlob){notify('此浏览器不支持下载，可以隐藏菜单后拍照。');return}
    render();const shot=art.snapshot();
    shot.toBlob(b=>{
       if(!b){notify('未能生成图片');return}
       const url=URL.createObjectURL(b);a.href=url;a.download='Yilu-'+o.scene+'-'+o.view+'-'+Date.now()+'.jpg';
       document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),25000);
    },'image/jpeg',.972);
  }
  function carPose(pose,turn=false){
    if(o.scene!=='c')return;
    friend.reset();premiere=null;o.angle=((Math.round(pose)%36)+36)%36;o.turn=!!turn;
    art.car.restart(Date.now()/1000);persist();styles();render();sendPair('set');
  }
  function chooseColor(n){
    o.color=n;if(o.scene==='c'){premiere=null;art.car.restart(Date.now()/1000)}persist();
    if(o.scene==='c')refresh();else{art.still();styles();render()}
    sendPair('set');
  }
  function bind(){
    friend.ready=()=>{
      if(friend.img?.failed){notify('公仔素材加载失败，其他画面照常播放。');return}
      friend.portrait($('buddyFace'));if(art.f)render()
    };
    friend.load(hat);
    document.querySelectorAll('[data-hat]').forEach(btn=>btn.onclick=()=>setHat(+btn.dataset.hat,true));
    $('buddyPlay').onclick=starTap;

    $('themeBtn').onclick=()=>openPanel('themes');$('customBtn').onclick=()=>openPanel('custom');
    $('filmBtn').onclick=()=>openPanel('studio');$('backBtn').onclick=()=>openPanel('custom');
    $('quickPause').onclick=togglePause;
    $('quickSave').onclick=capture;$('hideAll').onclick=()=>dismiss(false,true);
    $('dualBtn').onclick=()=>{dualOpen=true;styles()};
    $('defaultPair').onclick=()=>{
       if(!paired()||mate()&&partnerBusy)return;
       const visual=freshVisual(o.scene);
       o=sceneData[o.scene]=W.clean({...o,...visual,loopWish:o.scene==='b'});
       choseStyle.add(o.scene);
       hat=o.hat;for(const item of Object.values(sceneData))item.hat=hat;
       resetInteraction();paused=false;pausedAt=null;route();refresh();
       sendPair('restart',Date.now(),{paused:false,angle:art.shift});dismiss(false,true);
       notify(mate()?'已统一双屏样式，保留各自题字。':'本屏已恢复标准样式，另一屏可点同一按钮。')
    };
    document.querySelectorAll('[data-look]').forEach(n=>n.onclick=()=>{
       o.look=Number(n.dataset.look);art.lastInk='';styles();render();
       if(!draft){persist();sendPair('set')}
    });
    document.querySelectorAll('[data-span]').forEach(n=>n.onclick=()=>{takeSpan=+n.dataset.span;filmControls()});
    $('loopTake').onchange=()=>{repeat=$('loopTake').checked};
    $('bareTake').onchange=()=>{bare=$('bareTake').checked};
    $('startTake').onclick=startFilm;
    $('joinTake').onclick=()=>{
       if(!paired()||mate()||take)return;
       save('takeSpan',takeSpan);save('repeat',repeat);
       const run={at:D.mark(Date.now(),takeSpan).at,span:takeSpan,repeat,bare:bare||o.look===2,follow:true};
       beginFilm(run)
    };
    $('abortTake').onclick=$('finishTake').onclick=()=>stopFilm();
    $('surprise').onchange=()=>{$('loopWish').checked=!$('surprise').checked;$('loopWish').onchange()};
    const fromTheme=fn=>()=>{if(panel)dismiss(false,true);fn()};
    const pickScene=id=>()=>{if(panel)dismiss(false,true);change(id)};
    $('tryMoment').onclick=()=>{const reset=o.scene==='b';dismiss(false,true);if(reset)art.greetingVisible=false;celebrate()};
    $('editMessage').onclick=()=>{dismiss(false,true);openPanel('postcard')};
    for(const btn of holidayButtons)btn.onclick=()=>{
      const font=Number(btn.dataset.holidayFont);
      if(o.scene!=='x'||o.font===font)return;
      o.font=font;holidayPicker();
      if(panel==='postcard'){edit();return}
      persist();hydrateType();render();sendPair('set');
    };
    document.querySelectorAll('[data-typeface], [data-quick-face]').forEach(b=>b.onclick=()=>{
      o.font=Number(b.dataset.typeface??b.dataset.quickFace);
      persist();styles();art.lastInk='';hydrateType();render();sendPair('set')
    });
    document.querySelectorAll('button[data-cake]').forEach(b=>b.onclick=()=>{friend.reset();premiere=null;art.greetingVisible=false;o.cake=+b.dataset.cake;persist();refresh();sendPair('set')});
    document.querySelectorAll('[data-display]').forEach(b=>b.onclick=()=>{o.display=+b.dataset.display;o.sky=true;art.afterStart=Date.now()/1000;persist();styles();render();sendPair('set')});
    $('loopWish').onchange=()=>{friend.reset();o.loopWish=$('loopWish').checked;o.holdCake=!o.loopWish;manualEnd=0;art.afterStart=Date.now()/1000;art.rewind=null;premiere=null;art.greetingVisible=false;persist();styles();render();sendPair('set')};
    $('birthday').onclick=pickScene('b');$('makeWish').onclick=fromTheme(celebrate);
    $('orbitOn').onchange=()=>carPose(art.car.current,$('orbitOn').checked);
    $('orbitTime').oninput=()=>{if(o.turn){o.period=W.rotations[+$('orbitTime').value];carPose(art.car.current,true)}};
    document.querySelectorAll('[data-pose]').forEach(b=>b.onclick=()=>carPose(+b.dataset.pose));
    document.querySelectorAll('[data-land]').forEach(b=>b.onclick=()=>chooseColor(+b.dataset.land));

    $('newcar').onclick=pickScene('c');$('christmas').onclick=pickScene('x');$('newyear').onclick=pickScene('n');
    $('screenBtn').onclick=()=>openPanel('screens');$('noteBtn').onclick=()=>openPanel('postcard');$('styleBtn').onclick=()=>openPanel('controls');
    $('closeBtn').onclick=()=>dismiss(false);$('shade').onclick=e=>{if(e.target===$('shade'))dismiss(false)};
    $('audioBtn').onclick=()=>openPanel('jukebox');$('carBtn').onclick=()=>openPanel('motor');$('fullBtn').onclick=()=>{dismiss(false,true);fullscreen()};
    ['fullscreenchange','webkitfullscreenchange'].forEach(n=>document.addEventListener(n,labelFull));
    for(const i of ['headline','subline','who','verse','signature','plateField','dateField','formationText']){
      $(i).oninput=e=>{if(!e.isComposing)edit()};$(i).oncompositionend=edit;
    }
    $('clearDate').onclick=()=>{$('dateField').value='';edit()};
    document.querySelectorAll('[data-font]').forEach(n=>n.onclick=()=>{o.font=+n.dataset.font;styles();edit()});
    document.querySelectorAll('[data-model]').forEach(n=>n.onclick=()=>{
      if(o.scene!=='c')return;
      premiere=null;art.car.restart(Date.now()/1000);o.angle=0;o.model=+n.dataset.model;persist();refresh();sendPair('set');
    });
    for(const name of ['nightStyle','nightGarage']){
      $(name).onchange=()=>{if(!['b','c'].includes(o.scene))return;
        o.starry=$(name).checked;persist();refresh();sendPair('set')};
    }
    $('ribbon').onchange=()=>{o.ribbon=$('ribbon').checked;persist();refresh();sendPair('set')};
    $('carEdit').onclick=()=>{dismiss(false);openPanel('postcard')};
    $('carGo').onclick=()=>{dismiss(false);celebrate()};
    $('unveil').onclick=fromTheme(celebrate);
    $('letterForm').onsubmit=e=>{e.preventDefault();edit();dismiss(true,true)};
    $('linkBtn').onclick=()=>copyLink();$('leftCopy').onclick=()=>copyLink('l');$('rightCopy').onclick=()=>copyLink('r');
    function summonDeer(){
      paused=false;styles();angleSpeed=0;art.wish.reset();
      const now=Date.now();override(now,22);art.dream.cue(now/1000);if(mate()){art.dream.pairedCue=now/1000;sendPair('deer',now)}
      audio.chime([74,81,86]);render();conceal();
    }
    $('deer').onclick=()=>{dismiss(false);summonDeer()};
    $('call').onclick=fromTheme(()=>{if(wishing())celebrate();else summonDeer()});
    $('rehearse').onclick=fromTheme(preview);$('endTest').onclick=()=>{endPreview();sendPair('cancel')};
    document.querySelectorAll('[data-view]').forEach(n=>n.onclick=()=>{
       // Choosing a position joins the current show. Only an explicit re-selection
       // during a manual scene should take a connected pair back to the clock.
       const same=paired()&&o.view===n.dataset.view;
       if(same&&mate()&&partnerBusy){dismiss(false,true);return}
       if(same&&(paused||manualEnd))sendPair('restart',Date.now(),{paused:false,angle:.01});
       if(paired()&&!same)sendPair('bye');
       o.view=n.dataset.view;
       if(!same){seen=sameSide=-1e9;joinedAt=Date.now();wasPaired=false;partnerBusy=false}
       nextPing=0;dualOpen=duoRole(o.view);
       resetInteraction();paused=false;pausedAt=null;
       if(dualOpen){standardise();lastSoloScene=o.scene;hat=o.hat}
       else lastSoloScene='';
       route();refresh();dismiss(false,true);ping();
    });
    document.querySelectorAll('#colors button[data-color]').forEach(n=>n.onclick=()=>{
       chooseColor(+n.dataset.color);
    });
    document.querySelectorAll('[data-particles]').forEach(n=>n.onclick=()=>{
      const next=Number(n.dataset.particles);
      if(next===o.particles)return;
      o.particles=next;o.period=[68,18,12,18][next];
      art.wish.reset();if(next===3)art.dream.reset();
      persist();refresh();sendPair('set');
    });
    document.querySelectorAll('[data-shape]').forEach(n=>n.onclick=()=>{
      if(!wishing())return;
      o.shape=Number(n.dataset.shape);art.wish.reset();
      if(o.shape<=1)art.dream.reset();
      persist();styles();render();sendPair('set');
    });
    $('spinSpeed').oninput=()=>{
      const next=W.rotations[Number($('spinSpeed').value)];
      if(o.period===next||!next||!o.turn)return;
      o.period=next;persist();styles();render();sendPair('set');
    };
    const checks={dream:'dream',turn:'turn',lights:'lights',logo:'logo',countdown:'clock',numeral:'numeral',autoFire:'sky'};
    Object.keys(checks).forEach(k=>$(k).onchange=()=>{o[checks[k]]=$(k).checked;if(k==='turn')angleSpeed=0;persist();if(k==='dream'){art.dream.reset();art.wish.reset();art.still()}styles();art.lastInk='';render();sendPair('set')});
    $('eco').onchange=()=>{low=false;eco=$('eco').checked;save('eco',eco);refresh()};
    $('glow').oninput=()=>{brightness=Number($('glow').value);styles()};
    $('glow').onchange=()=>save('brightness',brightness);
    $('capture').onclick=capture;
    $('pauseBtn').onclick=togglePause;
    $('reset').onclick=()=>{
      friend.reset();premiere=null;art.car.restart(Date.now()/1000);const view=o.view;peerWords.delete(o.scene);o=sceneData[o.scene]=W.empty(o.scene);o.hat=hat;o.view=view;if(tempFromLink)linkScene='';tempFromLink=false;sceneData[o.scene]=o;
      brightness=100;save('brightness',100);low=eco=false;save('eco',false);paused=false;pausedAt=null;art.shift=0;art.dream.reset();art.wish.reset();persist();route();refresh();sendPair('set');
    };
    $('menu').addEventListener('click',e=>{if(!panel&&rehearsal===null&&!['fullBtn','call','unveil','carGo','makeWish'].includes((e.target.closest('button')||{}).id))wake()});
    const touch=$('interaction');
    const point=(x,y)=>{const rect=$('world').getBoundingClientRect();return [x-rect.left,y-rect.top]};
    const downRaw=(x,y)=>{if(take){promptStop();return}angleSpeed=0;
       if(!panel&&friend.hit(x,y)){drag={buddy:true,x,y,moved:false};return}
       if(o.scene==='c'&&W.fete.hit(art,x,y)){
         drag={car:true,x,y,base:art.car.current,moved:false};
         skipTap=$('menu').classList.contains('away');return
       }
       art.dragging=o.scene==='x'&&art.hitTree(x,y);const draw=o.dream&&!paused&&!(o.scene==='x'&&art.hitTree(x,y));if(draw)art.dream.startInk(x,y,realAt);drag={x,y,draw,angle:art.shift,moved:false,ms:performance.now(),last:x};skipTap=$('menu').classList.contains('away')};
    const moveRaw=(x,y)=>{
       if(!drag)return;
       if(Math.abs(x-drag.x)+Math.abs(y-drag.y)>8)drag.moved=true;
       if(drag.buddy)return;
       if(drag.car){
         if(drag.moved){
            const span=Math.max(116,W.fete.carFrame(art.f,o.model).width*.91);
            art.car.drag=drag.base+(x-drag.x)*36/span;premiere=null;conceal();render()
         }
         return;
       }
       if(drag.moved&&drag.draw){
         art.dream.write(x,y,Date.now()/1000);
         conceal();
       }else if(drag.moved&&art.f.drawTree&&o.scene==='x'){
         const stamp=performance.now(),speed=(drag.last-x)*3500/(Math.max(8,stamp-drag.ms)*art.f.treeH);
         angleSpeed=clampSpeed(.63*angleSpeed+.37*speed);
         art.shift=drag.angle-(x-drag.x)/art.f.treeH*3.85;drag.ms=stamp;drag.last=x;
         if(paused)render();
       }
    };
    const upRaw=(x,y)=>{
       if(!drag)return;
       if(drag.buddy){const still=!drag.moved&&Math.hypot(x-drag.x,y-drag.y)<18;drag=null;if(still)starTap();return}
       if(drag.moved&&drag.car){
         carPose(art.car.drag);drag=null;conceal();return
       }
       if(!drag.moved){
          if(rehearsal!==null){showExit();drag=null;return}
          if(o.scene!=='x'&&!panel&&W.North.hitLandmark(art,x,y)){
             drag=null;art.dragging=false;celebrate();return
          }
          if(o.scene==='c'&&drag.car&&!panel){drag=null;art.dragging=false;celebrate();return}
          if(o.scene==='n'&&!panel&&W.North.hitClock(art,x+art.f.D,y)){
            drag=null;art.dragging=false;preview();return
          }
          if(o.scene==='b'&&W.fete.hitCake(art,x,y)&&!panel){drag=null;art.dragging=false;celebrate();return}
          if(o.view==='p'&&(x<0||x>art.f.w||y<0||y>art.f.h)){
             if(skipTap)wake();else conceal();drag=null;art.dragging=false;return
          }
          if(!paused&&wishing()&&art.hitTree(x,y)&&!panel){
            drag=null;art.dragging=false;celebrate();return;
          }
          const summon=!paused&&o.dream&&o.scene==='x'&&art.hitTree(x,y)&&!art.f.dual;
          if(skipTap&&!summon)wake();
          if(!paused||rehearsal!==null){
             const which=art.action(x,y,realAt);if(which==='sky'&&mate())sendPair('torch',realAt*1000,{x:(x+art.f.D)/art.f.W,y:y/art.f.H});audio.chime(which==='tree'?[74,78,81,86]:[81,86]);
          }
          if(!skipTap||summon)conceal();
       }else {
          if(art.dragging&&mate()){angleSpeed=0;sendPair('shift',0,{angle:art.shift})}
          conceal()
       }
       drag=null;art.dragging=false;
    };
    const down=(x,y)=>downRaw(...point(x,y)),move=(x,y)=>moveRaw(...point(x,y)),up=(x,y)=>upRaw(...point(x,y));
    if(window.PointerEvent){
       touch.onpointerdown=e=>{if(e.isPrimary){try{touch.setPointerCapture(e.pointerId)}catch(e){} down(e.clientX,e.clientY)}};
       touch.onpointermove=e=>{if(e.isPrimary)move(e.clientX,e.clientY)};
       touch.onpointerup=e=>{if(e.isPrimary)up(e.clientX,e.clientY)};
       touch.onpointercancel=()=>{drag=null;art.car.drag=null;art.dragging=false;angleSpeed=0};
    }else{
       touch.ontouchstart=e=>down(e.touches[0].clientX,e.touches[0].clientY);
       touch.ontouchmove=e=>move(e.touches[0].clientX,e.touches[0].clientY);
       touch.ontouchend=e=>{e.preventDefault();up(e.changedTouches[0].clientX,e.changedTouches[0].clientY)};
       touch.ontouchcancel=()=>{drag=null;art.car.drag=null;art.dragging=false;angleSpeed=0};
       touch.onmousedown=e=>down(e.clientX,e.clientY);touch.onmousemove=e=>move(e.clientX,e.clientY);touch.onmouseup=e=>up(e.clientX,e.clientY);
    }
    document.addEventListener('mousemove',e=>{if(!drag&&!panel&&e.buttons===0&&(Math.abs(e.movementX)+Math.abs(e.movementY)>1))wake(3700)});
    document.addEventListener('keydown',e=>{
      if(e.isComposing)return;
      if(take){
        if(e.key==='Escape'){e.preventDefault();stopFilm()}
        else if(e.key==='f')fullscreen();
        else if(e.key==='Tab')promptStop();
        else if(tourStart!==null&&['ArrowLeft','ArrowRight','1','2','3','4'].includes(e.key)){
           e.preventDefault();chooseReel(e.key.length===1?Number(e.key)-1:(tourIndex+(e.key==='ArrowLeft'?3:1))%4,tourSpan)
        }
        return;
      }
      if(e.key==='Escape'){if(panel)dismiss(false);else if(rehearsal!==null||queue){endPreview();sendPair('cancel')}else conceal();return}
      if(panel){
        if(e.key==='Tab'){
          let focus=Array.from($('panel').querySelectorAll('button,input,textarea')).filter(n=>n.offsetWidth&&!n.disabled);
          if(e.shiftKey&&document.activeElement===focus[0]){e.preventDefault();focus[focus.length-1].focus()}
          else if(!e.shiftKey&&document.activeElement===focus[focus.length-1]){e.preventDefault();focus[0].focus()}
        }
        return;
      }
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      if(e.key==='Tab'){if(rehearsal!==null)showExit();else wake(10000)}
      else if(e.key==='f')fullscreen();
      else if(e.key==='m')openPanel('jukebox');
      else if(e.key.toLowerCase()==='h'&&wishing()&&!e.repeat)celebrate();
      else if(['1','2','3','4'].includes(e.key))change(['x','n','c','b'][Number(e.key)-1]);
      else if(e.key==='ArrowLeft')change(({x:'b',b:'c',c:'n',n:'x'})[o.scene]);
      else if(e.key==='ArrowRight')change(({x:'n',n:'c',c:'b',b:'x'})[o.scene]);
      else if((e.key===' '||e.key==='Enter')&&document.activeElement===touch){wake();e.preventDefault()}
    });
    let timer=0;
    window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(refresh,115)});
    window.addEventListener('hashchange',()=>{if(take)stopFilm(false,true);if(paired())sendPair('bye');seen=sameSide=-1e9;joinedAt=Date.now();wasPaired=false;nextPing=0;if(panel)dismiss(false);endPreview();premiere=null;art.car.restart(Date.now()/1000);art.afterStart=Date.now()/1000;current();paused=false;pausedAt=null;art.wish.reset();art.dream.reset();audio.change(o.scene);refresh();conceal()});
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){audio.stop();set('audioBtn',false);drag=null;art.car.drag=null;art.dragging=false;previous=0}
      else{art.lastInk='';returning=true;nextPing=0;if(tourStart!==null)tourBeat(Date.now());render();ping()}
    });
    window.addEventListener('pagehide',()=>{audio.stop();sendPair('bye')},{capture:true});
    window.addEventListener('pageshow',ev=>{
       if(ev.persisted){previous=nextPing=0;returning=true;art.lastInk='';render();ping()}
    });
    window.addEventListener('online',()=>{if(!art.images[art.assetKey])art.fetch(art.assetKey)});
  }
  // Local review has two real rendering contexts. Only non-personal status
  // is reported to their containing viewer. A change is made on the left,
  // then reaches the right through the normal playback transport.
  const twin=window.parent!==window&&['cinema-left','cinema-right'].includes(window.name);
  let reportKey='',tourStart=null,tourIndex=-1,warmed=-1,tourSpan=18;
  let screenSample=null;
  function chooseReel(index,span){
    if(tourStart===null)return;
    tourSpan=span;
    const now=Date.now();
    tourStart=now-span*1000*index;tourIndex=warmed=-1;
    show('reelBar',false);tourBeat(now)
  }
  function report(clock,stamp){
    if(!twin||!o)return;
    // Read-only progress for the local display tester. Only report rendered
    // frames. The preview never feeds a time, frame or position back to us.
    if(clock){
       const q=clock.duet;
       if(q&&!paused){
          const sample=Math.floor(q.ms/80);
          if(screenSample?.start!==q.at||screenSample?.bucket!==sample||screenSample?.scene!==o.scene){
             screenSample={start:q.at,bucket:sample,q:q.ms,cue:D.chapter(o,q),scene:o.scene}
          }
       }else screenSample=null
    }
    const testing=rehearsal!=null&&o.scene==='n';
    $('endTest').classList.toggle('useBar',testing&&!!mate());
    const state={bus:'yilu.report',progress:screenSample,ready:!!(art.friend.stats&&art.images[art.assetKey]),asleep:paused,isolated:!!bridge?.separate,style:D.code(o),role:o.view,scene:o.scene,hat:o.hat,gifts:o.particles===3&&o.shape===0,testing,connected:!!mate(),film:!!take,edit:panel==='postcard'};
    const k=JSON.stringify(state);
    if(k===reportKey)return;
    reportKey=k;
    window.parent.postMessage(state,location.origin)
  }
  function setupCompanionPages(){
    if(twin){
      conceal();report();
      window.addEventListener('message',ev=>{
        if(ev.source!==window.parent||ev.origin!==location.origin||ev.data?.bus!=='yilu.control')return;
        const d=ev.data;
        if(panel==='postcard')return;
        if(['l','r'].includes(d.role)){
           if(take)stopFilm(false,true);
           if(panel)dismiss(false,true);
           document.querySelector('[data-view="'+d.role+'"]').click();if(panel)dismiss(false,true);conceal();return
        }
        if(bridge?.separate){
           if(['x','n','c','b'].includes(d.scene)){
              if(take)stopFilm(false,true);
              if(panel)dismiss(false,true);
              change(d.scene);conceal();report()
           }
           return
        }
        if(!mate()||o.view!=='l')return;

        if(d.stopClock===true&&o.scene==='n'){
           endPreview();sendPair('cancel');return
        }
        if(d.star===true){starTap();return}
        if(panel)dismiss(false,true);
        if(['x','n','c','b'].includes(d.scene)){
           if(take)stopFilm(true,true);
           change(d.scene);conceal();sendPair('set');report();return
        }
        if(d.take===false&&take){stopFilm(true,true);return}
        if(d.take===true&&!take&&!partnerBusy){
           const run={at:Date.now()+3000,span:d.span===36?36:18,bare:o.look===2,repeat:false};
           beginFilm(run);sendPair('film',run.at,{take:run})
        }
      });
    }else if(document.querySelector('meta[name="winter-tour"]')){
      // The uninterrupted reel always starts clean, ignoring stored names.
      for(const k of ['x','n','c','b'])sceneData[k]={...W.empty(k),hat};
      o=sceneData.x;brightness=100;paused=false;tempFromLink=false;linkScene='';
      document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>chooseReel(+b.dataset.act,tourSpan));
      document.querySelectorAll('[data-reel]').forEach(b=>b.onclick=()=>chooseReel(tourIndex%4,+b.dataset.reel));
      $('editReel').onclick=()=>stopFilm(false);
      tourSpan=new URLSearchParams(location.search).get('span')==='36'?36:18;
      const start=Math.max(0,['x','n','c','b'].indexOf(new URLSearchParams(location.search).get('start')));
      const now=Date.now();tourStart=now-tourSpan*1000*start;tourBeat(now);
    }
  }
  function tourBeat(ms){
    if(tourStart===null)return;
    const scenes=['x','n','c','b'],duration=tourSpan*1000,n=Math.max(0,Math.floor((ms-tourStart)/duration)),offset=ms-tourStart-n*duration;
    if(n!==tourIndex){
      tourIndex=n;const k=scenes[n%4];
      document.querySelectorAll('[data-act]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.act===n%4)));
      document.querySelectorAll('[data-reel]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.reel===tourSpan)));
      if(take){take=null;prevRound=-1;filmStart=null}
      o=sceneData[k];audio.change(k);premiere=null;paused=false;art.afterStart=ms/1000;art.car.restart(ms/1000);
      art.wish.reset();art.dream.reset();refresh();
      beginFilm({at:tourStart+n*duration,span:tourSpan,repeat:true,bare:false});
      $('interaction').setAttribute('aria-label','轻点切换连映主题和时长，按 Esc 返回操作');
    }
    if(offset>duration-3300&&warmed!==n){
       warmed=n;
       const next=sceneData[scenes[(n+1)%4]];
       if(next.scene!=='x'){
          art.fetch(W.After.key(next));W.North.prime(art,next);if(next.font<2)art.fetch(next.font?'penMark':'filmMark');
          if(next.scene==='c'){art.car.select(next.model);art.car.prep(0);art.fetch('car'+next.model)}
       }
    }
  }
  function clampSpeed(x){return Math.max(-6,Math.min(6,x))}
  current();audio.change(o.scene);art.afterStart=Date.now()/1000;art.ready=()=>{if(panel==='motor')fillCars();render()};joinedAt=Date.now();bind();refresh();conceal();setupCompanionPages();resumeFilm();ping();requestAnimationFrame(animate);

})(window.Winter);

