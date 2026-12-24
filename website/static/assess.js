/* =====================================================================
   标准化测评表模块 v2.0
   含 BPI 疼痛、PHQ-9 抑郁、GAD-7 焦虑、心理健康咨询初筛
   新增：作答进度条、数值趋势图表（多次复测可视化对比）、同步就诊沟通单
   ===================================================================== */

const ASSESS_FORMS = [
  {
    id: 'pain',
    title: '疼痛测评表',
    subtitle: '基于简明疼痛量表（BPI）',
    desc: '评估过去 24 小时疼痛强度与对生活的六维影响，约 2 分钟。建议每 1-2 周复测看趋势。',
    maxMetric: 10,
    metricLabel: 'BPI 强度均分',
    questions: [
      { id: 'site', type: 'text', label: '疼痛部位', placeholder: '例如：后脑勺、眼眶、颈肩…', required: false },
      { id: 'nature', type: 'choice', label: '疼痛的性质', options: ['胀痛 / 压迫感', '搏动 / 跳痛', '刺痛', '灼烧感', '说不清 / 混合'] },
      { id: 'duration', type: 'choice', label: '疼痛持续多久了', options: ['不到 3 个月', '3 个月 ～ 1 年', '1 ～ 3 年', '3 年以上'] },
      { id: 'worst', type: 'rating', label: '过去 24 小时，最重时的疼痛', minLabel: '完全不痛', maxLabel: '能想象的最痛' },
      { id: 'least', type: 'rating', label: '过去 24 小时，最轻时的疼痛', minLabel: '完全不痛', maxLabel: '能想象的最痛' },
      { id: 'avg', type: 'rating', label: '过去 24 小时，平均疼痛', minLabel: '完全不痛', maxLabel: '能想象的最痛' },
      { id: 'now', type: 'rating', label: '此刻的疼痛', minLabel: '完全不痛', maxLabel: '能想象的最痛' },
      { id: 'iMood', type: 'rating', label: '疼痛对<b>情绪</b>的影响', minLabel: '完全不影响', maxLabel: '影响极大' },
      { id: 'iActivity', type: 'rating', label: '疼痛对<b>日常活动</b>（家务、外出等）的影响', minLabel: '完全不影响', maxLabel: '影响极大' },
      { id: 'iWork', type: 'rating', label: '疼痛对<b>学习 / 工作</b>的影响', minLabel: '完全不影响', maxLabel: '影响极大' },
      { id: 'iRelation', type: 'rating', label: '疼痛对<b>与他人交往</b>的影响', minLabel: '完全不影响', maxLabel: '影响极大' },
      { id: 'iSleep', type: 'rating', label: '疼痛对<b>睡眠</b>的影响', minLabel: '完全不影响', maxLabel: '影响极大' },
      { id: 'iEnjoy', type: 'rating', label: '疼痛对<b>生活乐趣</b>的影响', minLabel: '完全不影响', maxLabel: '影响极大' },
      { id: 'medicine', type: 'choice', label: '本月服用止痛药的天数', options: ['0 天', '1 ～ 9 天', '10 ～ 15 天', '15 天以上'] },
      { id: 'trigger', type: 'text', label: '你注意到的诱因（可不填）', placeholder: '例如：睡眠不足、压力大、天气、久坐…', required: false }
    ],
    score(a) {
      const sev = (a.worst + a.least + a.avg + a.now) / 4;
      const intf = (a.iMood + a.iActivity + a.iWork + a.iRelation + a.iSleep + a.iEnjoy) / 6;
      const band = v => v < 4 ? '轻度' : (v < 7 ? '中度' : '重度');
      const level = sev < 4 ? '轻度疼痛' : (sev < 7 ? '中度疼痛' : '重度疼痛');
      const advice = [
        '把本次结果配合<a href="#" data-page="tools">疼痛日记</a>每周复测一次，重点看长期趋势而不是单日波动。',
        '理解疼痛机制本身就是治疗：<a href="#" data-page="article" data-id="中枢敏化">《中枢敏化》</a>与<a href="#" data-page="lab">科学实验室</a>值得一试。'
      ];
      if (intf >= 5) advice.push('疼痛对生活的影响已达中度以上，建议系统跟练<a href="#" data-page="article" data-id="认知行为疗法">《CBT 自助手册》</a>与<a href="#" data-page="article" data-id="正念练习">《正念练习》</a>。');
      if (sev >= 7) advice.push('重度疼痛请到神经内科/疼痛科就诊，可在「自助工作台 → 就诊沟通单」一键汇总带给医生。');
      if (a.medicine >= 2) advice.push('本月止痛药使用偏多，需关注药物过度使用性头痛风险，参见<a href="#" data-page="article" data-id="药物治疗须知">《药物治疗须知》</a>，切勿自行突然停药，先咨询医生。');
      let safety = null;
      if (a.medicine >= 3) safety = '本月止痛药使用已超过 15 天：止痛药本身可能在制造反跳性头痛（MOH）。请尽快与神经内科医生讨论撤药或预防方案，切勿自行突然停药。';
      return {
        metric: Number(sev.toFixed(1)),
        scoreText: `疼痛强度均分 ${sev.toFixed(1)} / 10，生活影响均分 ${intf.toFixed(1)} / 10`,
        level, severity: sev < 4 ? 1 : (sev < 7 ? 2 : 3),
        summary: `你报告的疼痛属于<b>${level}</b>（BPI 强度均分 ${sev.toFixed(1)}）；对生活的综合影响为<b>${band(intf)}</b>（均分 ${intf.toFixed(1)}）。${a.site ? '部位：' + escapeHtml(a.site) + '。' : ''}持续时间：${['不到 3 个月', '3 个月 ～ 1 年', '1 ～ 3 年', '3 年以上'][a.duration]}。`,
        details: [
          ['疼痛强度均分（BPI）', sev.toFixed(1) + ' / 10'],
          ['生活影响均分（BPI）', intf.toFixed(1) + ' / 10'],
          ['本月用药天数', ['0 天', '1-9 天', '10-15 天', '15 天以上'][a.medicine]]
        ],
        advice, safety
      };
    }
  },
  {
    id: 'phq9',
    title: '抑郁测评表',
    subtitle: '基于 PHQ-9（患者健康问卷抑郁量表）',
    desc: '回顾过去两周情绪与精力状态，约 2 分钟。国际通用的标准化抑郁筛查工具。',
    maxMetric: 27,
    metricLabel: 'PHQ-9 总分',
    questions: [
      { id: 'q1', type: 'choice', label: '1. 做事时提不起劲或没有兴趣', options: ['完全不会', '好几天', '一半以上的天数', '几乎每天'], values: [0, 1, 2, 3] },
      { id: 'q2', type: 'choice', label: '2. 感到心情低落、沮丧或绝望', options: ['完全不会', '好几天', '一半以上的天数', '几乎每天'], values: [0, 1, 2, 3] },
      { id: 'q3', type: 'choice', label: '3. 入睡困难、睡不安稳，或睡眠过多', options: ['完全不会', '好几天', '一半以上的天数', '几乎每天'], values: [0, 1, 2, 3] },
      { id: 'q4', type: 'choice', label: '4. 感觉疲倦或没有活力', options: ['完全不会', '好几天', '一半以上的天数', '几乎每天'], values: [0, 1, 2, 3] },
      { id: 'q5', type: 'choice', label: '5. 食欲不振或吃太多', options: ['完全不会', '好几天', '一半以上的天数', '几乎每天'], values: [0, 1, 2, 3] },
      { id: 'q6', type: 'choice', label: '6. 觉得自己很糟，或觉得自己是个失败者，或让家人失望', options: ['完全不会', '好几天', '一半以上的天数', '几乎每天'], values: [0, 1, 2, 3] },
      { id: 'q7', type: 'choice', label: '7. 注意力难以集中（例如看书或看电视时）', options: ['完全不会', '好几天', '一半以上的天数', '几乎每天'], values: [0, 1, 2, 3] },
      { id: 'q8', type: 'choice', label: '8. 动作或说话缓慢到别人察觉；或相反——烦躁坐立不安、动来动去', options: ['完全不会', '好几天', '一半以上的天数', '几乎每天'], values: [0, 1, 2, 3] },
      { id: 'q9', type: 'choice', label: '9. 有不如死掉或伤害自己的念头', options: ['完全不会', '好几天', '一半以上的天数', '几乎每天'], values: [0, 1, 2, 3] },
      { id: 'difficulty', type: 'choice', label: '如果上面这些问题存在，给你的工作、生活和人际交往带来的困扰程度', options: ['没有困难', '有些困难', '很多困难', '极度困难'], values: [0, 1, 2, 3] }
    ],
    score(a) {
      const total = a.q1 + a.q2 + a.q3 + a.q4 + a.q5 + a.q6 + a.q7 + a.q8 + a.q9;
      const level = total <= 4 ? '无或极轻微抑郁' : total <= 9 ? '轻度抑郁' : total <= 14 ? '中度抑郁' : total <= 19 ? '中重度抑郁' : '重度抑郁';
      const severity = total <= 4 ? 0 : total <= 9 ? 1 : total <= 14 ? 2 : 3;
      const advice = [];
      if (total <= 4) advice.push('情绪状态良好。继续保持规律作息、温和运动与真实社交，就是最好的保护。');
      else if (total <= 9) advice.push('存在轻度抑郁情绪，建议从规律作息、温和运动和每天 10 分钟正念开始，2-3 周后复测。');
      else if (total <= 14) advice.push('已达中度水平，建议到医院心理科/精神科或学校心理中心做一次专业评估。');
      else advice.push('请尽快到精神科/临床心理科就诊评估。这个分数意味着你需要且值得获得专业帮助。');
      if (total >= 5) {
        advice.push('推荐起点：<a href="#" data-page="article" data-id="正念练习">《正念练习》</a>与<a href="#" data-page="article" data-id="疼痛与情绪">《疼痛与情绪》</a>。');
      }
      let safety = null;
      if (a.q9 > 0) safety = '你在第 9 题作出了肯定回答：请认真对待这些念头，立刻联系可信任的人或拨打心理危机热线（全国心理援助热线 <b>12356</b>；希望 24 热线 <b>400-161-9995</b>；北京心理危机干预中心 <b>010-82951332</b>；紧急情况拨打 <b>120</b>）。';
      return {
        metric: total,
        scoreText: `PHQ-9 总分 ${total} / 27`,
        level, severity,
        summary: `按照 PHQ-9 标准评分，筛查结果为<b>${level}</b>（总分 ${total} 分）。${total >= 10 ? '建议尽快寻求专业评估。' : total >= 5 ? '建议自助干预并定期复测。' : '目前情绪状态良好。'}`,
        details: [['PHQ-9 总分', total + ' / 27'], ['困扰程度', ['没有困难', '有些困难', '很多困难', '极度困难'][a.difficulty]]],
        advice, safety
      };
    }
  },
  {
    id: 'gad7',
    title: '焦虑测评表',
    subtitle: '基于 GAD-7（广泛性焦虑量表）',
    desc: '回顾过去两周紧张与担忧的频率，约 1 分钟。焦虑是疼痛神经系统最常见的放大器。',
    maxMetric: 21,
    metricLabel: 'GAD-7 总分',
    questions: [
      { id: 'q1', type: 'choice', label: '1. 感到紧张、焦虑或急切', options: ['完全不会', '好几天', '一半以上的天数', '几乎每天'], values: [0, 1, 2, 3] },
      { id: 'q2', type: 'choice', label: '2. 不能够停止或控制自己的担忧', options: ['完全不会', '好几天', '一半以上的天数', '几乎每天'], values: [0, 1, 2, 3] },
      { id: 'q3', type: 'choice', label: '3. 对各种各样的事情担忧过多', options: ['完全不会', '好几天', '一半以上的天数', '几乎每天'], values: [0, 1, 2, 3] },
      { id: 'q4', type: 'choice', label: '4. 很难放松下来', options: ['完全不会', '好几天', '一半以上的天数', '几乎每天'], values: [0, 1, 2, 3] },
      { id: 'q5', type: 'choice', label: '5. 由于不安而无法静坐', options: ['完全不会', '好几天', '一半以上的天数', '几乎每天'], values: [0, 1, 2, 3] },
      { id: 'q6', type: 'choice', label: '6. 变得容易烦恼或急躁', options: ['完全不会', '好几天', '一半以上的天数', '几乎每天'], values: [0, 1, 2, 3] },
      { id: 'q7', type: 'choice', label: '7. 感到似乎将有可怕的事情发生', options: ['完全不会', '好几天', '一半以上的天数', '几乎每天'], values: [0, 1, 2, 3] },
      { id: 'difficulty', type: 'choice', label: '如果上面这些问题存在，给你的工作、生活和人际交往带来的困扰程度', options: ['没有困难', '有些困难', '很多困难', '极度困难'], values: [0, 1, 2, 3] }
    ],
    score(a) {
      const total = a.q1 + a.q2 + a.q3 + a.q4 + a.q5 + a.q6 + a.q7;
      const level = total <= 4 ? '无或极轻微焦虑' : total <= 9 ? '轻度焦虑' : total <= 14 ? '中度焦虑' : '重度焦虑';
      const severity = total <= 4 ? 0 : total <= 9 ? 1 : total <= 14 ? 2 : 3;
      const advice = [];
      if (total <= 4) advice.push('焦虑水平很低，保持当前节奏即可。');
      else if (total <= 9) advice.push('存在轻度焦虑，建议每天练习 4-4-6 呼吸与正念 10 分钟，减少过量咖啡因，2-3 周后复测。');
      else if (total <= 14) advice.push('已达中度焦虑水平，建议到心理科或专业咨询机构评估；CBT 对焦虑有很强的循证支持。');
      else advice.push('重度焦虑水平，请尽快就诊。焦虑是可以被有效治疗的，你不必独自硬扛。');
      if (total >= 5) advice.push('练习入口：<a href="#" data-page="article" data-id="正念练习">《正念练习》</a>与<a href="#" data-page="article" data-id="认知行为疗法">《CBT 自助手册》</a>。');
      return {
        metric: total,
        scoreText: `GAD-7 总分 ${total} / 21`,
        level, severity,
        summary: `按照 GAD-7 标准评分，筛查结果为<b>${level}</b>（总分 ${total} 分）。`,
        details: [['GAD-7 总分', total + ' / 21'], ['困扰程度', ['没有困难', '有些困难', '很多困难', '极度困难'][a.difficulty]]],
        advice, safety: null
      };
    }
  },
  {
    id: 'intake',
    title: '心理健康咨询表',
    subtitle: '咨询前综合初筛',
    desc: '用于预约心理咨询或面诊前的自我梳理：困扰、睡眠、情绪、支持系统与风险筛查。',
    maxMetric: 10,
    metricLabel: '生活影响',
    questions: [
      { id: 'name', type: 'text', label: '你希望怎么称呼你（可不填）', placeholder: '昵称即可', required: false },
      { id: 'age', type: 'choice', label: '年龄段', options: ['18 岁以下', '18 ～ 25 岁', '26 ～ 35 岁', '36 ～ 50 岁', '50 岁以上'] },
      { id: 'problem', type: 'textarea', label: '目前最困扰你的问题是什么', placeholder: '用几句话描述就好，不用组织语言…' },
      { id: 'duration', type: 'choice', label: '这种困扰持续多久了', options: ['不到 2 周', '2 周 ～ 3 个月', '3 个月 ～ 1 年', '1 年以上'] },
      { id: 'impact', type: 'rating', label: '它对你生活的影响程度', minLabel: '几乎没有影响', maxLabel: '完全被它占据' },
      { id: 'sleep', type: 'rating', label: '近一个月的睡眠质量', minLabel: '很差', maxLabel: '很好' },
      { id: 'mood', type: 'rating', label: '近一个月的情绪状态', minLabel: '很低落', maxLabel: '很好' },
      { id: 'support', type: 'choice', label: '身边有没有可以倾诉的人', options: ['有，不少', '有，一两个', '几乎没有'] },
      { id: 'risk', type: 'choice', label: '是否出现过"不如死掉"或伤害自己的念头', options: ['从未', '偶尔闪过', '经常出现', '有具体想法或计划'] },
      { id: 'history', type: 'choice', label: '之前是否接受过心理咨询或精神科诊疗', options: ['没有尝试过', '做过心理咨询', '在精神科就诊/服药中', '两者都有'] },
      { id: 'expect', type: 'textarea', label: '你希望通过咨询获得什么（可不填）', placeholder: '例如：想睡个好觉、想不再每天头疼、想把书读下去…', required: false }
    ],
    score(a) {
      const riskLevel = a.risk;
      const high = riskLevel >= 2 || a.mood <= 3 || (a.impact >= 8 && a.duration >= 2);
      const moderate = !high && (riskLevel === 1 || a.mood <= 5 || a.sleep <= 4 || a.impact >= 5 || a.duration >= 2);
      const level = high ? '建议尽快寻求专业帮助' : moderate ? '建议预约一次专业咨询' : '状态尚可，可先自助观察';
      const severity = high ? 3 : moderate ? 2 : 1;
      const summary = `困扰持续<b>${['不到 2 周', '2 周 ～ 3 个月', '3 个月 ～ 1 年', '1 年以上'][a.duration]}</b>，生活影响 <b>${a.impact}/10</b>，睡眠 <b>${a.sleep}/10</b>，情绪 <b>${a.mood}/10</b>，支持系统<b>${['有，不少', '有，一两个', '几乎没有'][a.support]}</b>。整体判断：<b>${level}</b>。`;
      const details = [
        ['困扰持续时间', ['不到 2 周', '2 周 ～ 3 个月', '3 个月 ～ 1 年', '1 年以上'][a.duration]],
        ['生活影响程度', a.impact + ' / 10'],
        ['睡眠质量', a.sleep + ' / 10'],
        ['情绪状态', a.mood + ' / 10'],
        ['可倾诉的人', ['有，不少', '有，一两个', '几乎没有'][a.support]],
        ['求助经历', ['没有尝试过', '做过心理咨询', '在精神科就诊/服药中', '两者都有'][a.history]]
      ];
      const advice = [];
      if (high) {
        advice.push('请优先安排一次精神科或临床心理科的面诊评估，把本表结果带去。');
        advice.push('紧急联系方式：全国心理援助热线 <b>12356</b>；希望 24 热线 <b>400-161-9995</b>；紧急情况拨打 <b>120</b>。');
      } else if (moderate) {
        advice.push('建议预约正规资质的心理咨询师（详见<a href="#" data-page="article" data-id="就医指南">《就医指南》</a>），并给咨询 8-12 次的观察期。');
      } else {
        advice.push('可以先从<a href="#" data-page="article" data-id="正念练习">《正念练习》</a>与规律作息入手，保持对情绪的觉察。');
      }
      if (a.support === 2) advice.push('孤独会真实放大疼痛与情绪困扰——哪怕先和一个人建立每周一次的真实交流也会有帮助。');
      if (a.sleep <= 4) advice.push('先把睡眠稳住：可用「自助工作台 → 睡眠效率」评估并调整节律。');
      let safety = null;
      if (riskLevel >= 1) safety = '你报告了自伤/自杀相关念头。请认真对待：告诉一个可信任的人，尽快联系专业人员；若有具体想法或计划，请立即拨打 120 或前往急诊。<b>求助是此时最勇敢的动作。</b>';
      return { metric: a.impact, scoreText: level, level, severity, summary, details, advice, safety };
    }
  }
];

let currentForm = null;
let assessAnswers = {};
let assessRecords = null;

function assessFormById(id) { return ASSESS_FORMS.find(f => f.id === id); }

function showAssessTab(tab, btn) {
  document.getElementById('assessForms').hidden = tab !== 'forms';
  document.getElementById('assessHistory').hidden = tab !== 'history';
  document.getElementById('assessView').hidden = true;
  document.querySelectorAll('#page-assess .tool-tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
  if (tab === 'history') renderAssessHistory();
}

function initAssessPage() {
  const wrap = document.getElementById('assessForms');
  if (!wrap || wrap.dataset.done) return;
  wrap.innerHTML =
    `<div class="grid-2">${ASSESS_FORMS.map(f => `
      <a class="card assess-card" href="#" onclick="openAssessForm('${f.id}');return false;">
        <h3>${f.title}</h3>
        <p class="assess-sub">${f.subtitle}</p>
        <p>${f.desc}</p>
        <span class="assess-start">开始测评 →</span>
      </a>`).join('')}</div>
    <div class="callout callout-info" style="margin-top:20px"><p style="margin:0"><b>隐私与定位说明：</b>这些是国际标准化的筛查与自评工具，帮助你量化状态、追踪变化，<b>不能替代医生诊断</b>。所有数据仅存于本地，完成后可一键同步至「就诊沟通单」。</p></div>`;
  wrap.dataset.done = '1';
}

function openAssessForm(id) {
  const f = assessFormById(id);
  if (!f) return;
  currentForm = f;
  assessAnswers = {};
  document.getElementById('assessForms').hidden = true;
  document.getElementById('assessHistory').hidden = true;
  const view = document.getElementById('assessView');
  view.hidden = false;
  view.innerHTML = `
    <div class="tool-panel">
      <a class="btn btn-ghost btn-small" href="#" onclick="showAssessTab('forms', document.querySelector('#page-assess .tool-tab'));return false;">← 返回选择量表</a>
      <h3 class="assess-title">${f.title}</h3>
      <p class="tool-desc">${f.desc}</p>
      <div class="assess-bar-wrap"><div class="assess-bar-fill" id="assessBarFill"></div></div>
      <div id="assessQuestions">${f.questions.map((q, i) => renderQuestion(q, i)).join('')}</div>
      <div class="assess-actions">
        <button class="btn btn-primary" onclick="submitAssess()">提交并生成评定结果</button>
        <span class="assess-progress" id="assessProgress"></span>
      </div>
      <div id="assessResult"></div>
    </div>`;
  updateAssessProgress();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function renderQuestion(q, i) {
  const head = `<div class="q-label">${q.label}${q.required === false ? '<span class="q-optional">选填</span>' : ''}</div>`;
  let body = '';
  if (q.type === 'choice') {
    body = `<div class="q-options">${q.options.map((opt, j) =>
      `<button type="button" class="q-option" data-q="${q.id}" data-v="${(q.values ? q.values[j] : j)}" onclick="pickOption(this)">${opt}</button>`).join('')}</div>`;
  } else if (q.type === 'text') {
    body = `<input class="q-input" type="text" data-q="${q.id}" placeholder="${q.placeholder || ''}" oninput="typeAnswer(this)">`;
  } else if (q.type === 'textarea') {
    body = `<textarea class="q-input q-textarea" data-q="${q.id}" placeholder="${q.placeholder || ''}" oninput="typeAnswer(this)"></textarea>`;
  } else if (q.type === 'rating') {
    body = `
      <div class="q-rating">
        <input type="range" min="0" max="10" step="1" class="q-slider" data-q="${q.id}" oninput="slideAnswer(this)">
        <div class="q-rating-value" id="val-${q.id}">拖动滑块作答</div>
        <div class="q-rating-ends"><span>0 ｜ ${q.minLabel || ''}</span><span>10 ｜ ${q.maxLabel || ''}</span></div>
      </div>`;
  }
  return `<div class="q-block" id="q-${q.id}" data-index="${i}">${head}${body}</div>`;
}

function pickOption(btn) {
  const qid = btn.dataset.q;
  btn.parentElement.querySelectorAll('.q-option').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  assessAnswers[qid] = parseFloat(btn.dataset.v);
  document.getElementById('q-' + qid).classList.remove('q-missing');
  updateAssessProgress();
}

function typeAnswer(input) {
  assessAnswers[input.dataset.q] = input.value;
  if (input.value.trim()) document.getElementById('q-' + input.dataset.q).classList.remove('q-missing');
  updateAssessProgress();
}

function slideAnswer(input) {
  const qid = input.dataset.q;
  assessAnswers[qid] = parseInt(input.value, 10);
  const el = document.getElementById('val-' + qid);
  el.textContent = input.value + ' / 10';
  el.classList.add('answered');
  document.getElementById('q-' + qid).classList.remove('q-missing');
  updateAssessProgress();
}

function assessAnswered(q) {
  const v = assessAnswers[q.id];
  return v !== undefined && String(v).trim() !== '';
}

function updateAssessProgress() {
  const el = document.getElementById('assessProgress');
  const fill = document.getElementById('assessBarFill');
  if (!el || !currentForm) return;
  const done = currentForm.questions.filter(assessAnswered).length;
  const total = currentForm.questions.length;
  el.textContent = `已作答 ${done} / ${total}`;
  if (fill) fill.style.width = Math.round((done / total) * 100) + '%';
}

async function submitAssess() {
  const f = currentForm;
  const missing = f.questions.filter(q => q.required !== false && !assessAnswered(q));
  if (missing.length) {
    missing.forEach(q => document.getElementById('q-' + q.id).classList.add('q-missing'));
    document.getElementById('q-' + missing[0].id).scrollIntoView({ behavior: 'smooth', block: 'center' });
    const el = document.getElementById('assessProgress');
    el.textContent = `还有 ${missing.length} 道必答题未完成（已用红色标出）`;
    el.classList.add('warn');
    return;
  }
  document.getElementById('assessProgress').classList.remove('warn');

  const result = f.score(assessAnswers);
  renderAssessResult(result);

  const record = {
    id: Date.now(),
    formId: f.id,
    formTitle: f.title,
    ts: new Date().toISOString(),
    metric: result.metric,
    scoreText: result.scoreText,
    level: result.level,
    severity: result.severity,
    answers: f.questions.map(q => ({
      label: q.label.replace(/<\/?b>/g, ''),
      answer: (assessAnswers[q.id] === undefined || assessAnswers[q.id] === '') ? '（未填）'
        : (q.type === 'choice' ? q.options[q.values ? q.values.indexOf(assessAnswers[q.id]) : assessAnswers[q.id]]
          : (q.type === 'rating' ? assessAnswers[q.id] + ' / 10' : assessAnswers[q.id]))
    })),
    result: {
      scoreText: result.scoreText, level: result.level, summary: result.summary,
      details: result.details, advice: result.advice, safety: result.safety
    }
  };
  await saveAssessRecord(record);
  if (typeof renderHomeDashboard === 'function') renderHomeDashboard();
  showToast('测评结果已保存至本地历史记录');
  document.getElementById('assessResult').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderAssessResult(r) {
  const sevClass = ['', 'sev-1', 'sev-2', 'sev-3'][r.severity] || '';
  document.getElementById('assessResult').innerHTML = `
    <div class="result-panel ${sevClass}">
      <h3>评定结果</h3>
      <div class="result-level">${r.level}</div>
      <div class="result-score">${r.scoreText}</div>
      <p>${r.summary}</p>
      ${r.details && r.details.length ? `<table class="data-table"><tbody>${r.details.map(d => `<tr><td><b>${d[0]}</b></td><td>${d[1]}</td></tr>`).join('')}</tbody></table>` : ''}
      ${r.safety ? `<div class="callout callout-danger"><p style="margin:0"><b>重要提醒：</b>${r.safety}</p></div>` : ''}
      <h4>给你的建议</h4>
      <ul class="result-advice">${r.advice.map(x => `<li>${x}</li>`).join('')}</ul>
      <div class="result-note">
        已自动保存至 <a href="#" onclick="showAssessTab('history', document.querySelectorAll('#page-assess .tool-tab')[1]);return false;"><b>历史记录与趋势</b></a>，并同步到 <a href="#" onclick="openPage('tools');showTool('report', document.querySelector('[data-tool=report]'));return false;"><b>就诊沟通单</b></a>。
      </div>
    </div>`;
}

async function loadAssessRecords(force) {
  if (assessRecords && !force) return assessRecords;
  const res = await window.myAPI.readAssessments();
  assessRecords = [];
  if (res.ok && res.content && res.content.trim()) {
    try { assessRecords = JSON.parse(res.content) || []; } catch (e) { assessRecords = []; }
  }
  return assessRecords;
}

async function saveAssessRecord(record) {
  await loadAssessRecords();
  assessRecords.unshift(record);
  await window.myAPI.saveAssessments(JSON.stringify(assessRecords));
}

async function deleteAssessRecord(id) {
  await loadAssessRecords();
  assessRecords = assessRecords.filter(r => r.id !== id);
  await window.myAPI.saveAssessments(JSON.stringify(assessRecords));
  renderAssessHistory();
  if (typeof renderHomeDashboard === 'function') renderHomeDashboard();
  showToast('已删除该条测评记录');
}

function renderAssessTrendHtml(records) {
  const trackIds = ['pain', 'phq9', 'gad7'];
  const cards = trackIds.map(fid => {
    const f = assessFormById(fid);
    const list = records.filter(r => r.formId === fid && typeof r.metric === 'number').slice(0, 12).reverse();
    if (!list.length) return '';
    const latest = list[list.length - 1];
    const first = list[0];
    const diff = list.length > 1 ? (latest.metric - first.metric).toFixed(1) : null;
    const w = 240, h = 72, pad = 12;
    const step = list.length > 1 ? (w - 2 * pad) / (list.length - 1) : 0;
    const pts = list.map((r, i) => [
      list.length > 1 ? pad + i * step : w / 2,
      h - pad - (Math.min(f.maxMetric, r.metric) / f.maxMetric) * (h - 2 * pad)
    ]);
    const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    return `
      <div class="insight-card">
        <small>${f.title} · ${f.metricLabel}</small>
        <strong>${latest.metric} <small>/ ${f.maxMetric}</small></strong>
        <p>${diff !== null ? (Number(diff) <= 0 ? `较最早记录下降 ${Math.abs(diff)} 分` : `较最早记录上升 ${diff} 分`) : '完成 2 次以上复测可看变化曲线'}</p>
        <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:68px;margin-top:6px">
          <line x1="${pad}" y1="${h - pad}" x2="${w - pad}" y2="${h - pad}" stroke="var(--border)" />
          ${list.length > 1 ? `<path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2.2" />` : ''}
          ${pts.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.6" fill="var(--primary)"><title>${new Date(list[i].ts).toLocaleDateString('zh-CN')}: ${list[i].metric}</title></circle>`).join('')}
        </svg>
      </div>`;
  }).filter(Boolean);

  return cards.length ? `<div class="insight-grid" style="margin-bottom:18px">${cards.join('')}</div>` : '';
}

async function renderAssessHistory() {
  await loadAssessRecords();
  const wrap = document.getElementById('assessHistory');
  if (!assessRecords.length) {
    wrap.innerHTML = '<div class="callout"><p style="margin:0">还没有测评记录。完成任意一张测评表后，结果与趋势图会自动出现在这里。</p></div>';
    return;
  }
  wrap.innerHTML = renderAssessTrendHtml(assessRecords) + assessRecords.map(r => `
    <details class="history-item">
      <summary>
        <span class="h-date">${new Date(r.ts).toLocaleString('zh-CN')}</span>
        <b class="h-title">${r.formTitle}</b>
        <span class="h-level sev-${r.severity || 1}">${r.level}</span>
        <span class="h-score">${r.scoreText}</span>
      </summary>
      <div class="history-detail">
        ${r.result && r.result.safety ? `<div class="callout callout-danger"><p style="margin:0">${r.result.safety}</p></div>` : ''}
        <h4>评定结果</h4>
        <p>${r.result ? r.result.summary : ''}</p>
        ${r.result && r.result.details ? `<table class="data-table"><tbody>${r.result.details.map(d => `<tr><td><b>${d[0]}</b></td><td>${d[1]}</td></tr>`).join('')}</tbody></table>` : ''}
        ${r.result && r.result.advice ? `<h4>当时的建议</h4><ul class="result-advice">${r.result.advice.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
        <h4>我的作答</h4>
        <table class="data-table"><tbody>${r.answers.map(a => `<tr><td>${a.label}</td><td><b>${escapeHtml(String(a.answer))}</b></td></tr>`).join('')}</tbody></table>
        <div class="exp-nav"><button class="btn btn-ghost btn-small" onclick="deleteAssessRecord(${r.id})">删除这条记录</button></div>
      </div>
    </details>`).join('');
}
