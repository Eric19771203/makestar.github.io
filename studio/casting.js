'use strict';

let disposeCasting = () => {};
let lastCastId = '';
let lastCastMode = 'ring';

function renderCasting(initialActorId, showTest = false) {
  const actors = state.actors;
  const total = actors.length;
  const groupSize = 9, groups = Math.ceil(total/groupSize);
  const pad = n => String(n).padStart(2, '0');
  const mod = (n, m) => ((n % m) + m) % m;
  const reduced = () => state.settings.motion || matchMedia('(prefers-reduced-motion: reduce)').matches;
  function figure(a) {
    if(a.image)return portrait(a,'cast-upload');
    const asset=selectedAsset(a,true)||libraryPortrait(a);
    if(asset)return `<img class="cast-library-figure" src="${asset}" alt="" draggable="false">`;
    return `<span aria-hidden="true" class="cast-sprite" style="background-position:${(a.portrait%3)*50}% ${Math.floor(a.portrait/3)*100}%"></span>`;
  }
  const button = (action, label, contents) =>
    `<button type="button" data-cast="${action}" aria-label="${label}">${contents}</button>`;
  main.innerHTML = `<section class="casting" aria-label="工作室选角现场">
    <header class="cast-bar"><a class="cast-home" href="#roster" aria-label="进入演员管理">✳ <span>造星工作室</span></a>
      <a class="cast-brand" href="../" aria-label="造星首页">STARMARK<sup>®</sup></a>
      <a class="cast-pill" href="#directors">导演评审台 ↗</a></header>
    <div class="cast-stage" tabindex="0" role="region" aria-roledescription="轮播" aria-label="演员阵容。左右方向键切换，回车查看演员">
      <div class="cast-orbit"></div><div class="cast-title"><h1>The casting<br>room</h1><small>选角现场 · ${pad(total)} 位演员</small></div>
      <div class="cast-crowd"></div><span class="cast-sweep" aria-hidden="true"></span><span class="cast-follow" aria-hidden="true"></span>
    </div>
    ${groups>1?`<div class="cast-pages" role="group" aria-label="阵容分组">${button('prev-group','上一组演员','‹')}<span aria-live="polite"></span>${button('next-group','下一组演员','›')}</div>`:''}
    <button class="cast-index cast-pill" data-cast="index" aria-haspopup="dialog">名册 <i>Index</i></button>
    <div class="cast-modes" role="group" aria-label="阵容视图">${button('ring','环形视图','环形')}${button('lookbook','纵深视图','纵深')}${button('grid','网格视图','网格')}</div>
    <div class="cast-dock"><div class="cast-current"><div class="cast-counter"><span></span>${button('prev','上一位演员','‹')}${button('play','自动轮播','▷')}${button('next','下一位演员','›')}</div>
      <div class="cast-name" aria-live="polite"></div></div><div class="cast-chips"></div>
      <button class="cast-open" data-cast="open"><span>查看演员</span><b>＋</b></button></div>
    <dialog class="cast-drawer" aria-labelledby="cast-index-title"><header><b id="cast-index-title">演员名册 · ${pad(total)}</b><button class="cast-pill" data-cast="close">关闭 ×</button></header>
      <input class="cast-index-search" type="search" placeholder="搜索演员姓名、英文署名或造型标签" aria-label="搜索演员名册">
      <p class="cast-index-empty" hidden>没有匹配的演员</p>
      <ol>${actors.map((a,i)=>`<li><button data-jump="${i}"><small>${pad(i+1)}</small><strong>${esc(a.name)}</strong><i>${esc(a.en)}</i></button></li>`).join('')}</ol>
      <footer><a class="cast-pill" href="#roster">管理演员 ↗</a><a class="cast-pill" href="#audition">试戏工作台 ↗</a><a class="cast-pill" href="#growth">成长档案 ↗</a></footer></dialog>
    <dialog class="cast-focus" aria-label="演员选角单"><div class="cast-focus-art"></div><article class="cast-slip"></article></dialog>
    </section>`;

  const deck = main.querySelector('.casting');
  const find = s => deck.querySelector(s);
  const stage = find('.cast-stage'), crowd = find('.cast-crowd');
  const drawer = find('.cast-drawer'), focus = find('.cast-focus');
  let index = Math.max(0, actors.findIndex(a=>a.id === (initialActorId || lastCastId || selected)));
  let group = -1, count = 0, figures = [];
  let pos = 0, goal = 0, velocity = 0, frame = 0, previousTime = 0;
  let mode = lastCastMode, timer = 0, drag = null, suppressClick = 0, wheelTotal = 0, wheelTime = 0;
  let returnTo = null;
  let stopScreenTest = () => {};

  function updateInfo() {
    const a = actors[index];
    lastCastId = a.id;
    find('.cast-counter span').textContent = pad(index+1) + ' / ' + pad(total);
    find('.cast-name').innerHTML = `<strong>${esc(a.name)}</strong><i>${esc(a.en)}</i>`;
    find('.cast-chips').innerHTML = ['表演方式','基础声线','内在驱动力'].map((name,i)=>
      `<button class="cast-pill" data-detail="${i}"><small>${pad(i+1)}</small>${name}</button>`).join('');
    figures.forEach((el,i)=>el.setAttribute('aria-current',String(group*groupSize+i === index)));
    drawer.querySelectorAll('[data-jump]').forEach(el=>el.setAttribute('aria-current',String(+el.dataset.jump === index)));
  }

  function loadGroup() {
    group = Math.floor(index/groupSize);
    const slice = actors.slice(group*groupSize,(group+1)*groupSize);
    count = slice.length;
    if(groups>1)find('.cast-pages span').textContent=`第 ${group+1} / ${groups} 组`;
    crowd.innerHTML = slice.map((a,i)=>`<button class="cast-figure" data-figure="${i}" aria-label="查看${esc(a.name)}">
      ${figure(a)}<span class="cast-grid-label">${pad(group*groupSize+i+1)}　${esc(a.name)}</span></button>`).join('');
    figures = Array.from(crowd.children);
    pos = goal = index % groupSize; velocity = 0;
    updateInfo();
  }

  function layout() {
    const w = stage.clientWidth, h = stage.clientHeight, phone = w < 810;
    const grid = mode === 'grid';
    const top = phone ? 108 : 136, bottom = phone ? 168 : 120, space = h-top-bottom;
    const cy = top + space/2+6, ry = space*(phone ? .34 : .37);
    const rx = Math.min(w*(phone ? .30 : .28), ry*(phone ? 1.15 : 1.7));
    const front = h*(phone ? .19 : .255);
    stage.style.setProperty('--orbit-x', 2*rx+'px');
    stage.style.setProperty('--orbit-h', 2*ry+'px');
    stage.style.setProperty('--orbit-y', cy+'px');
    stage.style.setProperty('--title-y', cy-front*.5-6+'px');
    const cols = Math.min(3,count), rows = Math.ceil(count/cols);
    const gridW = Math.min(w-(phone?86:190),980), gridH = h-(phone?210:184);
    figures.forEach((el,i)=>{
      const angle = (i-pos)*Math.PI*2/count, depth = (1+Math.cos(angle))/2;
      const distance = Math.abs(mod(i-pos+count/2,count)-count/2);
      let height = front*(.5+.5*depth)*(1+.14*Math.max(0,1-distance));
      let x = w/2+rx*Math.sin(angle), y = cy+ry*Math.cos(angle)+height*.08;
      let blur = Math.max(0,(1-depth)*2.2-.3);
      let layer = 10+Math.round(depth*1000);
      if (mode === 'lookbook') {
        const radius = w*(phone ? .84 : .44), perspective = w*(phone ? 1.1 : .8);
        const k = perspective/(perspective+radius*(1-Math.cos(angle)));
        const near = Math.max(0,1-distance);
        const scale = k*(1+(phone ? .12 : .165)*near);
        const horizon = 136+(h-136)*.06-40;
        height = Math.max(200,(h-bottom-18-136)/1.12)*scale;
        x = w/2+radius*Math.sin(angle)*k;
        y = horizon+(h-bottom-40-horizon)*k+(phone ? 0 : h*.03*near);
        blur = distance<=1 ? 1.8*distance : Math.min(1.8+(distance-1)*2,6.5);
        layer = Math.round(scale*1000);
      } else if (grid) {
        height = Math.min(gridH/rows*.72, gridW/cols*1.65);
        x = (w-gridW)/2 + (i%cols+.5)*gridW/cols;
        y = (phone?70:62) + (Math.floor(i/cols)+.55)*gridH/rows + height/2;
        el.style.setProperty('--grid-label-size',12*240/height+'px');
        blur = 0; layer = 10+i;
      }
      el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%) scale(${height/240})`;
      el.style.filter = blur ? `blur(${blur.toFixed(2)}px)` : 'none';
      el.style.zIndex = String(layer);
    });
  }

  function animate(time) {
    const dt = Math.min((time-previousTime)/1000 || .016, .032);
    previousTime = time;
    // Exact critically damped spring step, stable across refresh rates.
    const omega = 13, delta = pos-goal, impulse = velocity+omega*delta, decay = Math.exp(-omega*dt);
    pos = goal+(delta+impulse*dt)*decay;
    velocity = (velocity-omega*impulse*dt)*decay;
    frame = 0;
    if (reduced() || (Math.abs(pos-goal)<.001 && Math.abs(velocity)<.01)) {pos=goal; velocity=0;}
    else frame = requestAnimationFrame(animate);
    layout();
  }
  function kick() { if (!frame) {previousTime=performance.now();frame=requestAnimationFrame(animate);} }
  function jump(n) {
    index=mod(n,total);
    if (Math.floor(index/groupSize)!==group) loadGroup();
    else goal += mod(index%groupSize-goal+count/2,count)-count/2;
    updateInfo();kick();
    if(mode==='lookbook' && !reduced()){
      const sweep=find('.cast-sweep');
      sweep.getAnimations().forEach(animation=>animation.cancel());
      sweep.animate([{transform:'translateX(-120%) skewX(-12deg)',opacity:0},{opacity:.55,offset:.2},{transform:'translateX(340%) skewX(-12deg)',opacity:0}],{duration:1150,easing:'ease-in-out'});
    }
  }
  function stop() {
    clearInterval(timer);timer=0;
    const b=find('[data-cast=play]');b.textContent='▷';b.setAttribute('aria-pressed','false');
  }
  function openFocus(detail = null) {
    stop(); const a=actors[index], source=figures[index%groupSize].getBoundingClientRect();
    returnTo=document.activeElement;
    const labels=['表演方式','基础声线','内在驱动力'];
    const values=[a.style,a.voice,a.drive];
    find('.cast-focus-art').innerHTML=`<div class="cast-focus-caption">${pad(index+1)}. <i>${esc(a.en)}</i></div><div class="cast-enlarged">${figure(a)}</div>`;
    find('.cast-slip').innerHTML=`<header><small>STARMARK® / CASTING</small><button data-cast="close" class="cast-pill">关闭 ×</button></header>
      <h2>${esc(a.name)}</h2><p>${esc(a.tagline)}</p><div class="cast-version">演员选角单 · v${esc(a.version)} <span>${esc(a.status)}</span></div>
      <section class="screen-voice" aria-label="台词试听"></section>
      ${labels.map((l,i)=>`<details data-trait-row="${i}" ${detail===i?'open':''}><summary><small>${pad(i+1)}</small> ${l}</summary><p>${esc(values[i] || '待完善')}</p></details>`).join('')}
      <button class="cast-book" data-cast="audition">带去试戏 <span>↗</span></button>
      <button class="cast-file" data-cast="profile">打开完整演员档案 ↗</button>`;
    stopScreenTest();
    stopScreenTest=mountScreenTest(focus,a);
    focus.showModal();
    const enlarged=find('.cast-enlarged'), dest=enlarged.getBoundingClientRect();
    if (!reduced()) enlarged.animate([{transformOrigin:'top left',transform:`translate(${source.left-dest.left}px,${source.top-dest.top}px) scale(${source.height/dest.height})`},{transformOrigin:'top left',transform:'none'}],{duration:720,easing:'cubic-bezier(.16,1,.3,1)'});
  }
  function play() {
    timer=setInterval(()=>jump(index+1),mode==='lookbook'?5000:3500);
    const el=find('[data-cast=play]');el.textContent='Ⅱ';el.setAttribute('aria-pressed','true');
  }
  function setMode(value) {
    const changed = mode !== value;
    const before = changed && !reduced() ? figures.map(el=>getComputedStyle(el).transform) : [];
    mode=lastCastMode=value;stop();deck.classList.toggle('cast-is-grid',mode==='grid');
    deck.classList.toggle('cast-is-lookbook',mode==='lookbook');
    stage.setAttribute('aria-roledescription',mode==='grid'?'演员网格':'轮播');
    for(const name of ['ring','lookbook','grid']) find('[data-cast='+name+']').setAttribute('aria-pressed',String(name===mode));
    pos=goal;velocity=0;layout();
    before.forEach((transform,i)=>{
      const el=figures[i];
      el.getAnimations().forEach(animation=>animation.cancel());
      el.animate([{transform},{transform:el.style.transform}],{duration:800,delay:Math.min(i,4)*25,fill:'backwards',easing:'cubic-bezier(.7,0,.15,1)'});
    });
    if(changed && mode==='lookbook' && !reduced())play();
  }
  deck.addEventListener('click',e=>{
    const el=e.target.closest('button');
    if (!el) {if(e.target===drawer)drawer.close();return;}
    if(el.hasAttribute('data-jump')) {jump(+el.dataset.jump);drawer.close();return;}
    if(el.hasAttribute('data-figure')) {
      if(performance.now()<suppressClick)return;
      const n=group*groupSize+(+el.dataset.figure);stop();
      if(mode==='grid' || index===n){jump(n);openFocus();}else jump(n);
      return;
    }
    if(el.hasAttribute('data-detail')) {openFocus(+el.dataset.detail);return;}
    switch(el.dataset.cast) {
      case 'index': stop();drawer.showModal();find('.cast-index-search').focus();break;
      case 'close': el.closest('dialog').close();break;
      case 'prev': case 'next': stop();jump(index+(el.dataset.cast==='next'?1:-1));break;
      case 'prev-group': case 'next-group':
        stop();jump(mod(group+(el.dataset.cast==='next-group'?1:-1),groups)*groupSize);break;
      case 'ring': case 'lookbook': case 'grid': setMode(el.dataset.cast);break;
      case 'play':
        if(timer)stop();
        else {if(mode==='grid')setMode('ring');play();}
        break;
      case 'open': openFocus();break;
      case 'profile': profileTab='identity';navigate('#actor/'+actors[index].id);break;
      case 'audition':
        if(selected!==actors[index].id){output='';lastRecord=null;feedback='';}
        selected=actors[index].id;navigate('#audition');break;
    }
  });
  find('.cast-index-search').addEventListener('input',e=>{
    const query=e.target.value.trim().toLowerCase();
    let matches=0;
    Array.from(drawer.querySelector('ol').children).forEach((row,i)=>{
      const a=actors[i];
      row.hidden=![a.name,a.en,...a.tags].join(' ').toLowerCase().includes(query);
      if(!row.hidden)matches++;
    });
    find('.cast-index-empty').hidden=matches>0;
  });
  focus.addEventListener('close',()=>{stopScreenTest();returnTo?.focus();});
  stage.addEventListener('keydown',e=>{
    const grid = mode==='grid';
    const offsets={ArrowLeft:-1,ArrowRight:1,...(grid?{ArrowUp:-3,ArrowDown:3}:{})};
    if(e.key in offsets){e.preventDefault();stop();jump(index+offsets[e.key]);if(grid || e.target!==stage)figures[index%groupSize].focus();}
    else if(e.key==='Enter' && e.target===stage){e.preventDefault();openFocus();}
  });
  stage.addEventListener('pointerdown',e=>{
    if(mode==='grid'||e.button!==0||!e.isPrimary)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:goal,n:index,moved:false};
  });
  const cursor=find('.cast-follow');
  stage.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'){
      const hit=e.target.closest('[data-figure]');
      cursor.textContent=drag?.moved?'拖动':hit?(mode==='grid' || +hit.dataset.figure===index%groupSize?'查看':'选择'):'拖动';
      cursor.style.transform=`translate(${e.clientX+14}px,${e.clientY+10}px)`;cursor.hidden=false;
    }
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved){if(Math.abs(dy)>10 && Math.abs(dy)>Math.abs(dx)){drag=null;return;}
      if(Math.abs(dx)<8)return;drag.moved=true;stage.setPointerCapture(e.pointerId);stop();}
    goal=drag.start-dx/Math.max(90,stage.clientWidth*.3);kick();
  });
  stage.addEventListener('pointerleave',()=>{cursor.hidden=true;});
  function release(e) {
    if(!drag || e.pointerId!==drag.id)return;
    if(drag.moved) {
      const dx=e.clientX-drag.x;
      const steps=e.type==='pointercancel'?0:Math.abs(dx)<24?0:stage.clientWidth<810?-Math.sign(dx):
        Math.max(-2,Math.min(2,Math.round(goal-drag.start)||-Math.sign(dx)));
      suppressClick=performance.now()+160;jump(drag.n+steps);
    }
    drag=null;
  }
  stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release);
  deck.addEventListener('wheel',e=>{
    if(mode==='grid' || drawer.open || focus.open || e.ctrlKey || e.metaKey || drag?.moved)return;
    const unit = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 :
      e.deltaMode === WheelEvent.DOM_DELTA_PAGE ? stage.clientHeight : 1;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if(!delta)return;
    e.preventDefault();
    if(performance.now() < wheelTime)return;
    if(Math.sign(wheelTotal) !== Math.sign(delta))wheelTotal=0;
    wheelTotal+=delta*unit;
    if(Math.abs(wheelTotal)>=45){
      stop();jump(index+Math.sign(wheelTotal));
      wheelTotal=0;wheelTime=performance.now()+250;
    }
  },{passive:false});
  loadGroup();setMode(mode);cursor.hidden=true;
  if(showTest)openFocus();
  const observer=new ResizeObserver(layout);observer.observe(stage);
  const onVisibility=()=>{if(document.hidden)stop();};
  document.addEventListener('visibilitychange',onVisibility);
  disposeCasting=()=>{stopScreenTest();clearInterval(timer);cancelAnimationFrame(frame);observer.disconnect();document.removeEventListener('visibilitychange',onVisibility);disposeCasting=()=>{};};
}
