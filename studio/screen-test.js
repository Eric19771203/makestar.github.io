'use strict';

// Register only delivered clips so the picker never offers a pending generation.
// Each take has its own recorded performance, separate from the editable audition below.
const screenTestLoops = {
  lin: ['让座', '这儿，给你留的。', '低声招呼'],
  su: ['掌心飞吻', '接好了。', '带笑上扬'],
  xie: ['急停回望', '我来了。你看，这次我没迟到。', '急切带笑'],
  shen: ['挽袖听雨', '你听，雨停了。', '轻声停顿'],
  zhou: ['摊开空掌', '看清了？空的。', '低问短答'],
  tang: ['三拍鬼脸', '谁笑谁先输！', '憋笑挑衅'],
  'blue-crew': ['跳投庆祝', '进了！看见没？', '欢呼追问'],
  'frost-veil': ['回身抬镜', '先坐下。我们还有一句话没谈完。', '急促催问'],
  'lux-13': ['折腕定格', '光，留在这儿。', '冷调断句'],
  orbit: ['侧滑低探', '先别走。等那盏灯再亮一次。', '平声提醒'],
  'navy-suit': ['摇摆邀舞', '下一支，跟我。', '从容邀请'],
  'mint-bow': ['弹簧跳', '叮！轮到我啦！', '雀跃高音'],
  alloy: ['机械打拍', '一，二，合拍。', '电子顿音'],
  'grey-cap': ['脱帽谢幕', '承蒙捧场。', '舞台报幕'],
  'silver-frame': ['镜框取景', '别动，这张好。', '先轻喝，再赞叹'],
  'white-tee': ['隔空击掌', '来，击个掌！', '明快招呼'],
  chestnut: ['耳边悄悄话', '嘘，我藏了糖。', '贴耳轻语'],
  sunlit: ['迎风旋身', '风刚好，走吧！', '舒展上扬'],
  reef: ['踮脚鼓鳃', '听见了吗？退潮的时候，海也会小声说话。', '轻声慢说'],
  billy: ['提线谢幕', '掌声，借我一下。', '木偶报幕'],
  buddy: ['扭胯踩拍', '跟上我的拍子！', '卡通节拍'],
  valak: ['头纱捉迷藏', '找到你了。', '低声带回响'],
  hannibal: ['指尖指挥', '这一拍，留白。', '低音留白'],
  art: ['默剧碰壁', '咦？门在那边！', '滑稽假声'],
};

// These are studio audition lines and assigned demo voices, independent of character lore.
const screenTestLines = {
  'lin': ['你先坐，我把这杯水给你放这儿。', 'Kangkang'],
  'su': ['我听见了。现在，你听听我的。', 'Huihui'],
  'xie': ['我来了。你看，这次我没迟到。', 'Kangkang'],
  'shen': ['等一下，刚才那句话，你再说一遍。', 'Yaoyao'],
  'zhou': ['钥匙给你。答应过的事，我记得。', 'Kangkang'],
  'tang': ['我排练了三遍，怎么还是笑场了？', 'Yaoyao'],
  'blue-crew': ['你看台下，我给你留了个位置。', 'Yaoyao'],
  'frost-veil': ['先坐下。我们还有一句话没谈完。', 'Huihui'],
  'lux-13': ['灯往左一点，好，现在看我。', 'Kangkang'],
  'orbit': ['先别走。等那盏灯再亮一次。', 'Huihui'],
  'navy-suit': ['你说，我听着。今天我有时间。', 'Kangkang'],
  'mint-bow': ['我可没偷看，是你自己笑出声的。', 'Yaoyao'],
  'alloy': ['信号收到了。我在这里，等你回答。', 'Kangkang'],
  'grey-cap': ['信到了。你想现在打开吗？', 'Kangkang'],
  'silver-frame': ['我把眼镜摘了，你再问一次。', 'Kangkang'],
  'white-tee': ['你刚进门的时候，我就看见你了。', 'Huihui'],
  'chestnut': ['我给你留了半杯，还热着呢。', 'Yaoyao'],
  'sunlit': ['窗子开着。刚好，能听见雨停。', 'Huihui'],
  'reef': ['听见了吗？退潮的时候，海也会小声说话。', 'Kangkang'],
  'billy': ['轮到你了。想好第一句话了吗？', 'Kangkang'],
  'buddy': ['灯都亮了，那就从我先来吧。', 'Yaoyao'],
  'valak': ['再近一点。我听得见。', 'Huihui'],
  'hannibal': ['慢慢说。我想听你把这句话说完。', 'Kangkang'],
  'art': ['别眨眼。好戏才刚开场。', 'Kangkang'],
  'sample': ['我在。你慢慢说，我听着。', 'Huihui'],
};

function mountScreenTest(dialog, actor) {
  const original = ['lin','su','xie','shen','zhou','tang'][actor.portrait];
  const slug = !actor.image && (original || selectedCast[actor.portrait-selectedPortraitStart]?.[0]);
  const sample = slug || 'sample';
  const [sampleLine,voiceName] = screenTestLines[sample];
  const shots = slug ? [['base','定妆'],['turn','回身'],['listen','倾听'],['face','脸部特写']] : [['base','定妆'],['zoom','原图放大']];
  const take = screenTestLoops[slug];
  const line=take?.[1] || sampleLine;
  const voiceSample=line===sampleLine ? sample : sample+'-reel';
  const loopFile = take && slug+'-reel.webm?v=2';
  if(loopFile)shots.push(['loop','走场']);
  const files = 'assets/screen-tests/';
  const art = dialog.querySelector('.cast-enlarged');
  const base = art.innerHTML;
  const views = document.createElement('div');
  views.className = 'screen-views';
  views.setAttribute('role','group');
  views.setAttribute('aria-label','试镜画面');
  views.innerHTML = shots.map(([id,label])=>`<button type="button" data-shot="${id}" aria-pressed="${id==='base'}">${label}</button>`).join('');
  dialog.querySelector('.cast-focus-art').append(views);
  const controls = dialog.querySelector('.screen-voice');
  controls.innerHTML = `<label class="screen-line-label" for="screen-line">试镜台词 <small>合成语音</small></label>
    <textarea id="screen-line" maxlength="240" rows="2"></textarea>
    <div class="screen-audio"><select aria-label="试听语气"><option value="natural">自然</option><option value="soft">轻声</option><option value="urgent">急切</option></select>
    <button type="button" data-listen>▶ 试听台词</button><button type="button" data-restore hidden>恢复示例</button></div>
    <p role="status" aria-live="polite"></p>`;
  const field = controls.querySelector('textarea'), tone = controls.querySelector('select');
  const play = controls.querySelector('[data-listen]'), restore = controls.querySelector('[data-restore]');
  const status = controls.querySelector('[role=status]');
  let takePanel, sound;
  function updateSoundButton(clip){
    sound.textContent=clip.muted?'开声重播':'关闭走场声音';
    sound.setAttribute('aria-pressed',String(!clip.muted));
  }
  if(take){
    takePanel=document.createElement('section');
    takePanel.hidden=true;
    takePanel.className='screen-recording';
    const title=document.createElement('strong'), quote=document.createElement('p');
    title.textContent=[take[0],take[2],take[3]].filter(Boolean).join(' · ');
    quote.textContent='“'+take[1]+'”';
    sound=document.createElement('button');
    sound.type='button';
    takePanel.append(title,quote,sound);
    controls.prepend(takePanel);
    sound.onclick=()=>{
      const clip=art.querySelector('video');
      if(!clip)return;
      stop();
      if(!clip.muted){clip.muted=true;updateSoundButton(clip);return;}
      clip.muted=false;
      updateSoundButton(clip);
      clip.load();
      clip.play().catch(()=>{
        if(!art.contains(clip))return;
        clip.muted=true;updateSoundButton(clip);status.textContent='未能播放走场，请重试。';
      });
    };
  }
  field.value = line;
  const speech = window.speechSynthesis;
  let audio = null, utterance = null, generation = 0, timeout;
  function stop() {
    generation++;
    clearTimeout(timeout);
    if (audio) {audio.pause(); audio = null;}
    if (utterance) {utterance = null; speech.cancel();}
    play.textContent = '▶ 试听台词';
    status.textContent = '';
  }
  function edit() {
    stop();
    restore.hidden = field.value.trim() === line;
    play.disabled = !field.value.trim();
  }
  field.addEventListener('input',edit);
  tone.addEventListener('change',stop);
  restore.onclick = ()=>{field.value=line; edit();};
  views.onclick = event=>{
    const chosen = event.target.closest('[data-shot]');
    if (!chosen) return;
    const id = chosen.dataset.shot;
    const currentClip=art.querySelector('video');
    if(id==='loop' && currentClip && !currentClip.error){
      if(currentClip.paused)currentClip.play().catch(()=>{status.textContent='未能播放，请再试一次。';});
      else currentClip.pause();
      return;
    }
    currentClip?.pause();
    if(takePanel)takePanel.hidden=id!=='loop';
    const loopButton=views.querySelector('[data-shot=loop]');
    if(loopButton)loopButton.textContent='走场';
    for(const b of views.children)b.setAttribute('aria-pressed',String(b===chosen));
    art.classList.toggle('screen-frame',id!=='base' && id!=='loop');
    art.classList.toggle('screen-loop',id==='loop');
    art.classList.toggle('screen-zoom',id==='zoom');
    if(id==='base') art.innerHTML=base;
    else if(id==='zoom') art.innerHTML=portrait(actor);
    else if(id==='loop'){
      const clip=document.createElement('video');
      if(slug!=='frost-veil')clip.className='screen-close-take';
      clip.loop=true;clip.muted=true;clip.playsInline=true;
      clip.poster=files+slug+'-reel.webp?v=2';
      clip.src=files+loopFile;
      clip.setAttribute('aria-label',actor.name+'的循环试镜片');
      clip.onplay=()=>{if(art.contains(clip))chosen.textContent='暂停走场';};
      clip.onpause=()=>{if(art.contains(clip))chosen.textContent='继续走场';};
      clip.onvolumechange=()=>{if(art.contains(clip))updateSoundButton(clip);};
      updateSoundButton(clip);
      clip.onerror=()=>{if(art.contains(clip)){chosen.textContent='重试走场';status.textContent='走场加载失败，请重试。';}};
      art.replaceChildren(clip);
      clip.play().catch(()=>{if(art.contains(clip) && !clip.error)chosen.textContent='播放走场';});
    }
    else {
      const img=new Image();
      img.alt=actor.name+' · '+chosen.textContent;
      img.src=files+slug+'-'+id+'.webp'+castingImageRevision(slug);
      art.replaceChildren(img);
    }
  };
  play.onclick = async ()=>{
    if(audio || utterance){stop();return;}
    const clip=art.querySelector('video');
    if(clip)clip.muted=true;
    const text=field.value.trim();
    if(!text)return;
    const token=++generation;
    const finish=message=>{if(token!==generation)return;stop();status.textContent=message;};
    play.textContent='■ 停止';
    if(text===line){
      audio=new Audio(files+voiceSample+'-'+tone.value+'.mp3');
      audio.onended=()=>finish('试听结束');
      audio.onerror=()=>finish('样音加载失败，请重试。');
      try {await audio.play();} catch {finish('样音未能播放，请重试。');}
      return;
    }
    const voices=speech?.getVoices().filter(v=>v.localService && /^(zh|cmn)(-|_|$)/i.test(v.lang)) || [];
    if(!voices.length || !window.SpeechSynthesisUtterance){
      finish('自定义台词需要浏览器可用的本机中文语音。可恢复示例试听。');return;
    }
    const voice=voices.find(v=>v.name.includes(voiceName)) || voices.find(v=>/CN|Hans/i.test(v.lang)) || voices[0];
    utterance=new SpeechSynthesisUtterance(text);
    utterance.voice=voice;utterance.lang=voice.lang;
    const pacing={natural:[1,1,1],soft:[0.84,0.94,0.8],urgent:[1.22,1.07,1]};
    [utterance.rate,utterance.pitch,utterance.volume]=pacing[tone.value];
    utterance.onstart=()=>{if(token===generation){clearTimeout(timeout);status.textContent=voice.name;}};
    utterance.onend=()=>finish('试听结束');
    utterance.onerror=()=>finish('本机朗读失败，可恢复示例试听。');
    timeout=setTimeout(()=>finish('本机语音未响应，可恢复示例试听。'),6000);
    try {speech.speak(utterance);} catch {finish('本机朗读失败，可恢复示例试听。');}
  };
  speech?.getVoices();
  if(loopFile && !matchMedia('(prefers-reduced-motion: reduce)').matches && !state.settings.motion){
    views.querySelector('[data-shot=loop]').click();
  }
  return ()=>{art.querySelector('video')?.pause();stop();};
}
