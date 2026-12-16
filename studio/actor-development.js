'use strict';

const personalityGroups = [
  ['外向性', [['sociability', '社交主动', '倾向主动建立交流'], ['assertiveness', '主张表达', '倾向明确维护自己的立场'], ['energy', '活力', '倾向积极参与活动']]],
  ['宜人性', [['compassion', '共情关注', '倾向关注他人的处境'], ['respect', '尊重分寸', '倾向尊重他人的边界'], ['trust', '初始信任', '倾向先相信陌生人的善意']]],
  ['尽责性', [['organization', '组织习惯', '倾向事先安排和梳理'], ['productivity', '执行投入', '倾向持续推进目标'], ['responsibility', '责任承担', '倾向履行承诺']]],
  ['负性情绪倾向', [['anxiety', '忧虑倾向', '容易预想不利结果'], ['lowMood', '低落倾向', '面对挫折容易低落'], ['volatility', '情绪波动', '容易因刺激产生明显情绪变化']]],
  ['开放性', [['curiosity', '求知兴趣', '倾向探索新的解释'], ['aesthetic', '审美敏感', '倾向关注形式与感受'], ['imagination', '想象倾向', '倾向构想不同可能']]]
];

function developmentDefaults(actorId) {
  const presets = {
    lin: [30, 75, 45, 80, 70, 35, 65, 75, 85, 50, 40, 40, 75, 80, 70],
    xie: [80, 85, 80, 70, 60, 65, 40, 80, 75, 35, 30, 60, 75, 65, 85]
  };
  const values = presets[actorId];
  const traits = Object.fromEntries(personalityGroups.flatMap(group => group[1]).map(([id], index) => [id, values?.[index] ?? 50]));
  const rules = actorId === 'lin' ? [
    {context: '被陌生人误解', interpretation: '判断这段关系是否值得解释', response: '简短澄清，减少情绪投入', exception: '涉及他人安全或重要承诺时明确解释'},
    {context: '被亲近者误解', interpretation: '关系值得争取，即使需要暴露在意', response: '保持注视，更直接表达诉求', exception: '剧本要求隐瞒真实意图时服从角色'},
    {context: '紧急危险', interpretation: '及时行动优先', response: '行动与短句同时完成', exception: '不得增加原稿没有的事件'}
  ] : actorId === 'xie' ? [
    {context: '对方回避关系中的真实立场', interpretation: '希望双方承认各自的投入', response: '先建立目光联系，明确说出诉求', exception: '不得替对方编写回应'},
    {context: '赢得比赛', interpretation: '希望与同伴共享胜利', response: '充分释放开心，语言朝向具体的人', exception: '保持原稿的音量和动作要求'},
    {context: '紧急危险', interpretation: '立即保护同伴', response: '直接警示，及时完成已有动作', exception: '省去寻求认同的铺垫'}
  ] : [];
  return {
    traits, authored: Boolean(values), rules,
    values: actorId === 'lin' ? '保护亲近者优先于维护体面。\n希望被理解，同时反感通过示弱索取关注。' : actorId === 'xie' ? '坦诚表达优先于维持表面和气。\n期待回应，但尊重对方拒绝的权利。' : '',
    philosophy: actorId === 'lin' ? '关注角色在保护什么，让已有行动承载态度。紧迫时允许直接表达。' : actorId === 'xie' ? '关注角色向谁争取什么，让语言和行动形成交流。' : ''
  };
}

function initializeDevelopment() {
  state.actors.forEach(actor => {
    const base = developmentDefaults(actor.id);
    actor.development = {...base, ...actor.development, traits: {...base.traits, ...actor.development?.traits}};
  });
  state.lessons = Array.isArray(state.lessons) ? state.lessons : [];
}

function personalityEditor(actor) {
  const model = actor.development;
  return `<section class="panel"><div class="panel-title"><h2>人格倾向</h2><small>15 FACETS</small></div>
    <p class="development-note">参考 BFI-2 的五维十五侧面组织。0–100 表示创作倾向强弱，${model.authored ? '当前已配置初始设定' : '当前为中性占位，请结合具体行为设定'}。数值由创作者设定，尚未经行为检验。</p>
    <div class="trait-grid">${personalityGroups.map(([name, facets]) => `<section class="trait-group"><h3>${name}</h3>${facets.map(([id, label, description]) => `<div class="trait-row"><label for="trait-${id}">${label}<output id="trait-value-${id}">${esc(model.traits[id])}</output></label><input id="trait-${id}" type="range" min="0" max="100" step="5" data-trait="${id}" value="${esc(model.traits[id])}"><small>${description}</small></div>`).join('')}</section>`).join('')}</div>
    <div class="field-grid">${developmentField('价值取舍与内在冲突', 'values', model.values)}${developmentField('理解角色的表演观念', 'philosophy', model.philosophy)}</div>
    <p class="development-note">人格侧面参考 <a href="https://www.colby.edu/wp-content/uploads/2020/12/Soto_John_2019.pdf" target="_blank" rel="noopener noreferrer">Soto 与 John 的 BFI-2 研究 ↗</a>。该框架用于组织虚构人物设定。</p></section>`;
}

function developmentField(label, key, value) {
  return `<label class="field wide"><span>${label}</span><textarea data-development="${key}" maxlength="2000">${esc(value)}</textarea></label>`;
}

function situationEditor(actor) {
  return `<section class="panel"><div class="panel-title"><h2>情境反应</h2><button class="button small" data-development-action="add-rule" ${actor.development.rules.length >= 12 ? 'disabled' : ''}>新增情境</button></div>
    <p class="development-note">记录演员如何判断情境，再转成表演选择。出演时结合角色动机与镜头要求使用，每项规则都可设置例外。</p>
    ${actor.development.rules.length ? actor.development.rules.map((rule, index) => `<article class="situation-card"><h3>情境 ${String(index + 1).padStart(2, '0')}</h3><div class="field-grid">${[['context', '触发情境'], ['interpretation', '内在判断'], ['response', '表达选择'], ['exception', '例外与边界']].map(([key, label]) => `<label class="field"><span>${label}</span><textarea data-rule-index="${index}" data-rule-key="${key}" maxlength="1000">${esc(rule[key])}</textarea></label>`).join('')}</div></article>`).join('') : '<div class="empty"><h3>为他建立第一条情境反应</h3><p>从误解、亲密、竞争或压力中的一个具体情境开始。</p></div>'}</section>`;
}

function developmentBrief(actor) {
  const model = actor.development;
  const traits = personalityGroups.map(([name, facets]) => `${name}：${facets.map(([id, label]) => `${label} ${model.traits[id]}`).join('，')}`).join('\n');
  const rules = model.rules.filter(rule => rule.context.trim()).map(rule => `当${rule.context}；判断：${rule.interpretation}；表达：${rule.response}；边界：${rule.exception}`).join('\n');
  const lessons = state.lessons.filter(lesson => lesson.actorId === actor.id && lesson.status === 'accepted');
  return `\n\n【人格与表演理解】\n以下为创作者设定的倾向参数（0–100），需通过情境解释选择，不将分数直接映射为固定动作。\n${traits}\n价值取舍：${model.values || '尚待设定'}\n表演观念：${model.philosophy || '结合角色动机形成解释'}\n情境反应：\n${rules || '尚待设定'}\n【已由导演确认的经验】\n${lessons.map(lesson => `适用范围：${lesson.scope}\n方法：${lesson.method}`).join('\n') || '暂无'}\n人格描述的是演员的观察和选择倾向。先理解角色，再选择适合当前角色与场景的方法。`;
}

function lessonReady(lesson) {
  const tests = lesson.tests;
  return new Set(tests.map(test => test.context.trim())).size >= 3 &&
    tests.some(test => test.unseen) && tests.some(test => test.regression) &&
    tests.every(test => test.constraints && test.preferred);
}

function lessonMarkup(lesson) {
  const actorName = state.actors.find(a=>a.id===lesson.actorId)?.name || state.records.find(r=>r.id===lesson.sourceId)?.actorName || '已移除演员';
  const labels = {candidate: '候选经验', accepted: '已纳入方法库', withdrawn: '已停用'};
  const testSummary = `${lesson.tests.length} 次验证 · ${lesson.tests.filter(test => test.unseen).length} 个新情境 · ${lesson.tests.filter(test => test.regression).length} 次旧戏回测`;
  return `<article class="panel lesson-card"><div class="panel-title"><h3>${esc(actorName)} · ${esc(lesson.title)}</h3><span class="tag">${labels[lesson.status]}</span></div>
    <p>${esc(lesson.method)}</p><p class="development-note">适用范围 ${esc(lesson.scope)}<br>来源 ${esc(lesson.sourceLabel)}<br>${testSummary}</p>
    <details><summary>查看人工验证记录</summary>${lesson.tests.length ? lesson.tests.map(test => `<div class="lesson-test"><b>${esc(test.context)}</b><small>${test.unseen ? '新情境 · ' : ''}${test.regression ? '旧戏回测 · ' : ''}约束${test.constraints ? '通过' : '未通过'} · 导演${test.preferred ? '认可新版' : '未认可新版'}</small><details><summary>对照与判断依据</summary><pre>旧版\n${esc(test.before)}\n\n新版\n${esc(test.after)}\n\n判断依据\n${esc(test.reason)}</pre></details></div>`).join('') : '<p class="development-note">等待录入真实对照。</p>'}</details>
    <div class="lesson-actions">${lesson.status === 'accepted' ? `<button class="button" data-lesson-withdraw="${esc(lesson.id)}">停用此经验</button>` : `<button class="button" data-lesson-test="${esc(lesson.id)}">录入对照验证</button><button class="button primary" data-lesson-accept="${esc(lesson.id)}" ${lessonReady(lesson) ? '' : 'disabled'}>导演确认纳入</button>`}</div>
    ${lesson.status === 'accepted' ? `<small class="development-note">导演确认于 ${new Date(lesson.acceptedAt).toLocaleString('zh-CN')}，后续试戏请求会使用此经验。</small>` : '<small class="development-note">需至少 3 个不同情境，含新情境与旧戏回测，全部约束通过且导演认可。判断由人工录入。</small>'}</article>`;
}

function growthWorkspace() {
  return `<section class="panel growth-policy"><div class="panel-title"><h2>培养规则</h2><small>DEVELOPMENT / 02</small></div><div class="growth-steps"><span>试戏与反馈</span><span>候选经验</span><span>对照验证</span><span>导演确认</span><span>进入后续试戏</span></div><p class="development-note">表演技能通过验证更新，审美偏好通过多情境对照积累。核心人格由档案编辑维护。临场情绪随场景处理，角色经历单独归属角色。</p></section>
    <div class="section-heading"><div><h2>经验方法库 <span class="count-pill">${state.lessons.length}</span></h2><p>保存每次改变的依据，支持停用并保留历史。</p></div><button class="button primary" data-development-action="propose">提出候选经验</button></div>
    <div class="lesson-grid">${state.lessons.length ? state.lessons.map(lessonMarkup).join('') : '<div class="empty"><h3>从一条具体反馈开始</h3><p>先保存试戏或导演评审，再提出需要验证的表演方法。</p></div>'}</div>`;
}

function formField(name, label, placeholder = '') {
  return `<label class="field"><span>${label}</span><textarea name="${name}" required maxlength="4000" placeholder="${placeholder}"></textarea></label>`;
}

function openLessonProposal() {
  if (!state.records.length) { toast('请先保存一次试戏或导演评审，作为经验来源'); return; }
  document.querySelector('#modal-content').innerHTML = `<form id="lesson-proposal"><div class="dialog-header"><div><h2 id="modal-title">提出候选经验</h2><p>将观察写成有适用范围、可以验证的方法。</p></div><button type="button" class="icon-button" data-action="close" aria-label="关闭">${icon('close')}</button></div><label class="field"><span>来源记录与演员</span><select name="source">${state.records.map(record => `<option value="${esc(record.id)}">${esc(record.actorName)} · ${esc(record.role || record.title)}</option>`).join('')}</select></label>${formField('title', '待解决的问题', '例如，紧迫场景中的停顿拖慢了行动')}${formField('scope', '适用情境与例外', '例如，紧急场景，保留角色明确迟疑的例外')}${formField('method', '候选方法', '例如，行动保持连续，通过咬字表达克制')}<p class="development-note">来源可能是试戏请求或人工导入的评审。候选经验需要另行提供实际演法和验证依据。</p><div class="dialog-footer"><button class="button primary" type="submit">保存候选经验</button></div></form>`;
  modal.showModal();
}

function openLessonTest(lessonId) {
  document.querySelector('#modal-content').innerHTML = `<form id="lesson-test" data-lesson-id="${esc(lessonId)}"><div class="dialog-header"><div><h2 id="modal-title">录入对照验证</h2><p>请在实际比较两版演法后填写。当前支持文本试演证据。</p></div><button type="button" class="icon-button" data-action="close" aria-label="关闭">${icon('close')}</button></div>${formField('context', '情境标识', '例如，救援中呼叫同伴')}${formField('before', '旧版演法')}${formField('after', '候选方法下的演法')}${formField('reason', '导演判断依据')}
    <label class="toggle-row">未参与训练的新情境<input type="checkbox" name="unseen"></label><label class="toggle-row">过去擅长场景的回测<input type="checkbox" name="regression"></label><label class="toggle-row">剧情、台词、镜头等约束全部通过<input type="checkbox" name="constraints"></label><label class="toggle-row">导演认可新版在此情境下有效<input type="checkbox" name="preferred"></label><div class="dialog-footer"><button class="button primary" type="submit">保存验证记录</button></div></form>`;
  modal.showModal();
}

document.addEventListener('input', event => {
  const input = event.target;
  if (!draft || !(input.dataset.trait || input.dataset.development || input.dataset.ruleKey)) return;
  if (input.dataset.trait) {
    draft.development.traits[input.dataset.trait] = Number(input.value);
    draft.development.authored = true;
    document.querySelector(`#trait-value-${input.dataset.trait}`).textContent = input.value;
  }
  if (input.dataset.development) draft.development[input.dataset.development] = input.value;
  if (input.dataset.ruleKey) draft.development.rules[Number(input.dataset.ruleIndex)][input.dataset.ruleKey] = input.value;
  dirty = true;
  document.querySelector('#save-status').textContent = '有未保存的更改';
});

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.developmentAction === 'add-rule' && draft && draft.development.rules.length < 12) {
    draft.development.rules.push({context: '', interpretation: '', response: '', exception: ''});
    dirty = true;
    renderProfileFields();
  }
  if (button.dataset.developmentAction === 'propose') openLessonProposal();
  if (button.dataset.lessonTest) openLessonTest(button.dataset.lessonTest);
  if (button.dataset.lessonAccept) {
    const lesson = state.lessons.find(item => item.id === button.dataset.lessonAccept);
    if (!lesson || !lessonReady(lesson) || lesson.status === 'accepted') return;
    lesson.status = 'accepted';
    lesson.acceptedAt = Date.now();
    if (persist()) toast('经验已纳入，后续试戏请求将使用');
    output = ''; lastRecord = null;
    renderGrowth();
  }
  if (button.dataset.lessonWithdraw) {
    const lesson = state.lessons.find(item => item.id === button.dataset.lessonWithdraw);
    if (!lesson || lesson.status !== 'accepted') return;
    lesson.status = 'withdrawn';
    lesson.withdrawnAt = Date.now();
    if (persist()) toast('经验已停用，验证历史保留');
    output = ''; lastRecord = null;
    renderGrowth();
  }
});

document.addEventListener('submit', event => {
  if (!['lesson-proposal', 'lesson-test'].includes(event.target.id)) return;
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const read = name => String(data.get(name) || '').trim();
  const required = form.id === 'lesson-proposal' ? ['title', 'scope', 'method'] : ['context', 'before', 'after', 'reason'];
  if (required.some(name => !read(name))) { toast('请完整填写内容'); return; }
  if (form.id === 'lesson-proposal') {
    const source = state.records.find(record => record.id === read('source'));
    if (!source) { toast('来源记录不可用'); return; }
    state.lessons.unshift({id: crypto.randomUUID(), actorId: source.actorId, sourceId: source.id, sourceLabel: `${source.actorName} · ${source.role || source.title}`, title: read('title'), scope: read('scope'), method: read('method'), status: 'candidate', tests: [], createdAt: Date.now()});
  } else {
    const lesson = state.lessons.find(item => item.id === form.dataset.lessonId);
    if (!lesson || lesson.status === 'accepted') return;
    if (read('before') === read('after')) { toast('请提供有差异的两版演法'); return; }
    if (data.has('unseen') && data.has('regression')) { toast('新情境与旧戏回测请分别验证'); return; }
    lesson.tests.push({context: read('context'), before: read('before'), after: read('after'), reason: read('reason'), unseen: data.has('unseen'), regression: data.has('regression'), constraints: data.has('constraints'), preferred: data.has('preferred'), date: Date.now()});
  }
  const saved = persist();
  modal.close();
  renderGrowth();
  if (saved) toast('已保存，验证状态已更新');
});
