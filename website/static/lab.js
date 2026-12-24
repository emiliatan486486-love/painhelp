/* =====================================================================
   疼痛科学交互实验室（Explain Pain Interactive Lab）
   1. 预测大脑警报器模型：可视化演示「组织输入」与「危险/安全线索」如何共同决定痛觉输出
   2. 痛-恐-避恶性循环 vs 正向疗愈循环交互图
   ===================================================================== */

const LAB_STATE = {
  tissue: 15,        // 组织损伤/外周伤害感受输入 (0-100)
  sensitization: 65, // 中枢敏化程度 (0-100) -> 越敏感，警报阈值越低
  sleepDebt: 60,     // 睡眠不足与疲劳 (0-100)
  catastrophize: 70, // 灾难化想法与过度警觉 (0-100)
  stress: 65,        // 情绪压力 / 孤独感 (0-100)
  safety: 25         // 安全线索（正念觉察、理解机制、支持感、舒缓运动）(0-100)
};

const LAB_PRESETS = [
  {
    name: '场景 A：检查正常却剧烈头疼',
    desc: '核磁/CT 全正常（组织输入很低），但长期失眠 + 担心“脑子坏了” + 中枢敏化。',
    values: { tissue: 10, sensitization: 75, sleepDebt: 75, catastrophize: 80, stress: 75, safety: 15 }
  },
  {
    name: '场景 B：同样的身体状态，注入安全感与正念',
    desc: '组织输入完全没变，但理解了机制、改善睡眠、开始 R.A.I.N. 观察与规律作息。',
    values: { tissue: 10, sensitization: 45, sleepDebt: 25, catastrophize: 20, stress: 30, safety: 80 }
  },
  {
    name: '场景 C：急性外伤（如扭伤脚踝）',
    desc: '高组织输入触发的正常保护性疼痛，提醒身体休息修复。',
    values: { tissue: 82, sensitization: 20, sleepDebt: 20, catastrophize: 25, stress: 25, safety: 55 }
  },
  {
    name: '场景 D：熬夜赶 DDL 后的偏头痛暴走',
    desc: '轻度诱因叠加严重睡眠剥夺与情绪高压，瞬间越过警报线。',
    values: { tissue: 25, sensitization: 60, sleepDebt: 90, catastrophize: 55, stress: 85, safety: 20 }
  }
];

const CYCLE_NODES = [
  {
    id: 'pain',
    step: '环节 01',
    title: '疼痛信号出现',
    desc: '头部发紧、隐痛或刺痛出现。它可能是睡眠不足、压力、颈肩紧绷或敏化神经系统的误报，但感觉千真万确。',
    trap: '常见误区：立刻假设“一定有什么严重器质病变没查出来”或“我又要废掉一整天了”。',
    breakTip: '切断点：提醒自己“这是过度敏感的警报器在响，不等于组织正在受损”。用 3 分钟呼吸锚定稳住第一反应。',
    link: { page: 'article', id: '疼痛是什么', text: '阅读《疼痛是什么》' }
  },
  {
    id: 'fear',
    step: '环节 02',
    title: '灾难化与高度警觉',
    desc: '注意力像探照灯一样死死锁在疼痛部位，反复监测“现在几分了？是不是更重了？”，交感神经进入战斗/逃跑状态。',
    trap: '神经机制：注意力放大 + 肾上腺素飙升会直接调高脊髓和大脑的痛觉增益，让同一信号听起来响两倍。',
    breakTip: '切断点：用 CBT 思维记录表检验灾难化想法，或用 R.A.I.N. 把“对抗疼痛”切换成“好奇地观察它的边界与变化”。',
    link: { page: 'article', id: '认知行为疗法', text: '打开《CBT 自助手册》' }
  },
  {
    id: 'avoid',
    step: '环节 03',
    title: '回避活动与社交收缩',
    desc: '因为怕诱发疼痛，开始取消出门、停止运动、辞掉喜欢的事，甚至“等完全不疼了再去生活”。',
    trap: '隐形代价：长期卧床与孤立会导致体能下降、节律紊乱、大脑缺乏安全与愉悦输入，痛觉阈值反而越来越低。',
    breakTip: '切断点：使用「活动节奏（Pacing）」和「分级暴露」——按固定小时间块温和活动，每天记录一件带着疼痛完成的小胜利。',
    link: { page: 'article', id: '运动与作息', text: '阅读《运动与作息》' }
  },
  {
    id: 'sensitize',
    step: '环节 04',
    title: '情绪低落与中枢敏化',
    desc: '失去生活掌控感带来挫败、焦虑、抑郁与失眠，大脑持续判定“世界不安全”，痛觉警报系统进一步敏化。',
    trap: '闭环形成：哪怕很小的刺激，现在也足以再次触发剧烈疼痛——循环自动加速。',
    breakTip: '切断点：照顾情绪与睡眠就是直接治痛；必要时联合神经内科/疼痛科医生与正规心理咨询师，打破闭环。',
    link: { page: 'article', id: '中枢敏化', text: '阅读《中枢敏化》' }
  }
];

let labInitialized = false;
let activeCycleId = 'pain';

function initLab() {
  const root = document.getElementById('labRoot');
  if (!root || labInitialized) return;
  labInitialized = true;

  root.innerHTML = `
    <!-- 实验一：预测大脑警报器 -->
    <div class="lab-panel">
      <h3>实验一：「大脑警报器」预测加工模拟器</h3>
      <p class="tool-desc">现代疼痛神经科学指出：<b>疼痛不是身体发给大脑的客观读数，而是大脑综合「危险证据」与「安全证据」后做出的保护性输出</b>。拖动下方滑块或点击预设场景，看看当组织损伤几乎为零时，疼痛为什么依然可能非常真实。</p>

      <div class="lab-presets">
        ${LAB_PRESETS.map((p, i) => `<button class="chip-btn" onclick="applyLabPreset(${i})">${p.name}</button>`).join('')}
      </div>

      <div class="lab-grid">
        <div>
          ${renderLabSlider('tissue', '1. 外周组织信号（实际身体损伤 / 炎症）', '注意：检查报告正常时，这一项往往很低，但疼痛依然可能很高。')}
          ${renderLabSlider('sensitization', '2. 中枢敏化程度（神经警报灵敏度）', '长期疼痛会降低警报阈值，让微弱信号也被放大。')}
          ${renderLabSlider('sleepDebt', '3. 睡眠不足与身体透支', '缺觉会直接削弱大脑下行抑制疼痛的能力。')}
          ${renderLabSlider('catastrophize', '4. 灾难化想法与持续紧盯疼痛', '“完了、好不了了、是不是长东西了”会向大脑输入强烈的危险证据。')}
          ${renderLabSlider('stress', '5. 情绪高压 / 孤独感', '长期焦虑、压抑或不被理解，会被神经系统解读为生存威胁。')}
          ${renderLabSlider('safety', '6. 安全线索（理解机制 · 正念 · 呼吸 · 陪伴）', '安全证据能重新拉高警报阈值，温和调低痛觉输出。', true)}
        </div>

        <div class="lab-meter-box">
          <svg class="alarm-svg" id="labAlarmSvg" viewBox="0 0 320 195"></svg>
          <div class="lab-verdict-title" id="labVerdictTitle"></div>
          <p class="lab-verdict-desc" id="labVerdictDesc"></p>
          <div class="lab-formula-bars" id="labBars"></div>
        </div>
      </div>
    </div>

    <!-- 实验二：痛-恐-避循环 -->
    <div class="lab-panel">
      <h3>实验二：「痛-恐-避」恶性循环与切断点</h3>
      <p class="tool-desc">慢性疼痛之所以顽固，往往是因为这四个环节互相咬合。点击任意一个环节，查看它是如何悄悄放大疼痛的，以及我们在哪里可以温和地切断它。</p>
      <div class="cycle-grid">
        <div class="cycle-nodes" id="cycleNodes"></div>
        <div class="cycle-detail" id="cycleDetail"></div>
      </div>
    </div>

    <!-- 实验三：预期效应与情境滤镜实验室 -->
    <div class="lab-panel">
      <h3>实验三：「同一份刺激，为什么有时 8 分、有时 2 分？」</h3>
      <p class="tool-desc">源自牛津大学瑞芬太尼脑成像实验（Bingel &amp; Tracey, <i>Science Translational Medicine</i> 2011）与《疼痛的真相》第 3–4 章。假设你的颈肩/头部此刻发出<b>完全相同强度（45%）</b>的外周信号，切换下方 4 个情境开关，观察大脑如何向上放大或向下抑制它。</p>
      <div id="contextFilterLab"></div>
    </div>
  `;

  updateLabSimulation();
  renderCycleExplorer();
  renderContextFilterLab();
}

function renderLabSlider(key, label, hint, isSafe) {
  return `
    <div class="lab-slider-row">
      <div class="lab-slider-head">
        <b>${label}</b>
        <span id="labVal-${key}">${LAB_STATE[key]}%</span>
      </div>
      <input type="range" id="labSlider-${key}" class="q-slider ${isSafe ? 'slider-mood' : ''}"
             min="0" max="100" value="${LAB_STATE[key]}"
             oninput="onLabSlide('${key}', this.value)">
      <div class="lab-slider-hint">${hint}</div>
    </div>`;
}

function onLabSlide(key, val) {
  LAB_STATE[key] = parseInt(val, 10);
  const el = document.getElementById('labVal-' + key);
  if (el) el.textContent = val + '%';
  updateLabSimulation();
}

function applyLabPreset(idx) {
  const p = LAB_PRESETS[idx];
  if (!p) return;
  Object.keys(p.values).forEach(k => {
    LAB_STATE[k] = p.values[k];
    const s = document.getElementById('labSlider-' + k);
    const v = document.getElementById('labVal-' + k);
    if (s) s.value = p.values[k];
    if (v) v.textContent = p.values[k] + '%';
  });
  updateLabSimulation();
  showToast('已切换：' + p.name);
}

function updateLabSimulation() {
  const s = LAB_STATE;
  // 简化教学模型：危险预测值 = 外周输入 + 放大器(睡眠+压力+灾难化) - 安全缓冲
  const dangerEvidence = Math.min(100, Math.round(
    s.tissue * 0.48 +
    s.catastrophize * 0.24 +
    s.sleepDebt * 0.20 +
    s.stress * 0.22
  ));
  const safetyBuffer = Math.round(s.safety * 0.42);
  // 中枢敏化会把警报触发阈值从 62 一路拉低到 22
  const threshold = Math.max(18, Math.round(64 - s.sensitization * 0.44 + s.safety * 0.14));
  const netThreat = Math.max(0, Math.min(100, dangerEvidence - safetyBuffer + Math.round(s.sensitization * 0.22)));

  // 推算预测痛觉输出 0-10
  let painScore = 0;
  if (netThreat > threshold) {
    painScore = Math.min(10, Math.max(1, ((netThreat - threshold) / (100 - threshold)) * 8.5 + 1.5));
  } else {
    painScore = Math.max(0, (netThreat / threshold) * 1.4);
  }
  const painRounded = Math.round(painScore * 10) / 10;

  // 绘制仪表盘半圆弧 SVG
  const svg = document.getElementById('labAlarmSvg');
  if (svg) {
    const cx = 160, cy = 155, r = 112;
    const toXY = (pct) => {
      const ang = Math.PI - (pct / 100) * Math.PI;
      return [cx + r * Math.cos(ang), cy - r * Math.sin(ang)];
    };
    const [tx, ty] = toXY(threshold);
    const [nx, ny] = toXY(netThreat);
    const over = netThreat > threshold;
    const arcColor = painRounded < 3 ? '#2c6a5c' : (painRounded < 6.5 ? '#c69324' : '#c4453c');

    svg.innerHTML = `
      <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="var(--bg-tint)" stroke-width="18" stroke-linecap="round"/>
      <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${nx.toFixed(1)} ${ny.toFixed(1)}" fill="none" stroke="${arcColor}" stroke-width="18" stroke-linecap="round"/>
      <!-- 阈值刻度线 -->
      <line x1="${cx}" y1="${cy}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="4 4" opacity="0.55"/>
      <circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="5" fill="var(--ink)"/>
      <text x="${tx.toFixed(1)}" y="${Math.max(18, ty - 12).toFixed(1)}" text-anchor="middle" font-size="11" fill="var(--text-light)">警报阈值 ${threshold}</text>
      <!-- 中心读数 -->
      <text x="${cx}" y="${cy - 34}" text-anchor="middle" font-size="12" fill="var(--text-light)">预测疼痛输出</text>
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="38" font-family="var(--serif)" fill="${arcColor}" font-weight="600">${painRounded.toFixed(1)}<tspan font-size="15" fill="var(--text-light)"> / 10</tspan></text>
      <text x="${cx}" y="${cy + 26}" text-anchor="middle" font-size="11.5" fill="${over ? '#c4453c' : 'var(--accent)'}">
        ${over ? '综合危险评估已越过警报阈值' : '处于安全阈值以下（警报安静）'}
      </text>
    `;
  }

  // 文字解读
  const titleEl = document.getElementById('labVerdictTitle');
  const descEl = document.getElementById('labVerdictDesc');
  const barsEl = document.getElementById('labBars');

  let title = '', desc = '';
  if (s.tissue <= 20 && painRounded >= 5) {
    title = '典型的「无明显组织损伤，但疼痛极其真实」';
    desc = `你看：此时外周组织信号只有 ${s.tissue}%，但因为中枢敏化把警报阈值拉低到了 ${threshold}，加上睡眠不足、压力与灾难化想法的叠加，大脑依然做出了 ${painRounded.toFixed(1)}/10 的剧痛输出。这不是“假装疼”，而是警报系统过于灵敏——试试把「安全线索」调高、把「灾难化」和「缺觉」调低，看看会发生什么！`;
  } else if (painRounded < 2.5) {
    title = '神经系统处于安全稳态';
    desc = `此时安全缓冲与较高的警报阈值（${threshold}）抵消了零星的身体信号，大脑认为“当前处境安全，不需要响起剧烈警报”。持续的好睡眠、正念觉察与生活节律，正是在帮神经系统稳住这个状态。`;
  } else if (s.tissue >= 65) {
    title = '保护性急性疼痛模式';
    desc = `较高的外周组织输入（${s.tissue}%）主导了疼痛，此时疼痛正在履行“保卫者”职责，提醒你保护受伤部位并及时就医评估。`;
  } else {
    title = '中度警报激活：多因素共同推高了痛感';
    desc = `组织信号（${s.tissue}%）只是拼图的一块。当前综合危险评估（${netThreat}）已经超过警报阈值（${threshold}）。哪怕暂时无法改变身体信号，通过改善睡眠、减少灾难化与增加安全线索，你依然握有调低音量的旋钮。`;
  }

  if (titleEl) titleEl.textContent = title;
  if (descEl) descEl.textContent = desc;
  if (barsEl) {
    barsEl.innerHTML = `
      <div class="bar-row">外周组织输入：${s.tissue}%
        <div class="bar-track"><div class="bar-fill" style="width:${s.tissue}%;background:#8a7e70"></div></div>
      </div>
      <div class="bar-row">综合危险评估（越过阈值 ${threshold} 即响铃）：${netThreat}%
        <div class="bar-track"><div class="bar-fill" style="width:${netThreat}%;background:var(--primary)"></div></div>
      </div>
      <div class="bar-row">安全线索缓冲力：${s.safety}%
        <div class="bar-track"><div class="bar-fill" style="width:${s.safety}%;background:var(--accent)"></div></div>
      </div>`;
  }
}

function renderCycleExplorer() {
  const nodesWrap = document.getElementById('cycleNodes');
  const detailWrap = document.getElementById('cycleDetail');
  if (!nodesWrap || !detailWrap) return;

  nodesWrap.innerHTML = CYCLE_NODES.map(n => `
    <button class="cycle-node ${n.id === activeCycleId ? 'active' : ''}" onclick="selectCycleNode('${n.id}')">
      <small>${n.step}</small>
      <b>${n.title}</b>
    </button>`).join('');

  const cur = CYCLE_NODES.find(n => n.id === activeCycleId) || CYCLE_NODES[0];
  detailWrap.innerHTML = `
    <h4>${cur.step} · ${cur.title}</h4>
    <p>${cur.desc}</p>
    <p style="color:var(--text-light);font-size:0.86rem"><b>为什么会越陷越深：</b>${cur.trap}</p>
    <div class="cycle-break"><b>如何温和地切断这一环：</b><br>${cur.breakTip}</div>
    <div style="margin-top:14px">
      <a class="btn btn-small btn-ghost" href="#" data-page="${cur.link.page}" data-id="${cur.link.id}">${cur.link.text} →</a>
    </div>`;
}

function selectCycleNode(id) {
  activeCycleId = id;
  renderCycleExplorer();
}

/* ---------------- 实验三：预期效应与情境滤镜 ---------------- */
const CONTEXT_SWITCHES = [
  {
    key: 'expect',
    title: '1. 对症状的预期与解读',
    threat: { label: '恐吓式网查（“是不是脑子出大问题了？”）', delta: +1.6 },
    safe: { label: '科学安全重评（“检查正常，是可逆的神经敏化”）', delta: -1.1 }
  },
  {
    key: 'attention',
    title: '2. 注意力旋钮方向',
    threat: { label: '反复紧盯痛处，每 5 分钟评估一次几分', delta: +1.1 },
    safe: { label: '温和投入轻度心流活动（播客 / 散步 / 手工）', delta: -0.9 }
  },
  {
    key: 'social',
    title: '3. 情绪与社会处境',
    threat: { label: '孤立硬扛，自责“今天又废掉了”', delta: +1.0 },
    safe: { label: '允许慢下来，和信任的人轻松聊会儿', delta: -0.8 }
  },
  {
    key: 'body',
    title: '4. 身体背景状态',
    threat: { label: '连续熬夜 + 紧咬牙关耸肩', delta: +1.1 },
    safe: { label: '睡够基线 + 松开下颌双肩与慢呼吸', delta: -0.9 }
  }
];

const contextChoice = { expect: 'threat', attention: 'threat', social: 'threat', body: 'safe' };

function toggleContextSwitch(key, mode) {
  contextChoice[key] = mode;
  renderContextFilterLab();
}

function renderContextFilterLab() {
  const wrap = document.getElementById('contextFilterLab');
  if (!wrap) return;

  const basePain = 4.5;
  let deltaSum = 0;
  let safeCount = 0;
  CONTEXT_SWITCHES.forEach(sw => {
    const mode = contextChoice[sw.key];
    deltaSum += sw[mode].delta;
    if (mode === 'safe') safeCount++;
  });
  const finalPain = Math.max(0.8, Math.min(9.5, Math.round((basePain + deltaSum) * 10) / 10));
  const diff = Math.round((finalPain - basePain) * 10) / 10;
  const isAmp = diff > 0.2;
  const isDamp = diff < -0.2;
  const toneColor = finalPain >= 6.5 ? '#c4453c' : (finalPain <= 3.2 ? '#2c6a5c' : '#bd9024');
  const pathwayLabel = isAmp
    ? `威胁放大模式（脊髓闸门大开 +${diff.toFixed(1)} 分）`
    : (isDamp ? `下行抑制模式（内源性镇痛激活 ${diff.toFixed(1)} 分）` : '信号接近中性传递');

  wrap.innerHTML = `
    <div class="ctx-lab-grid">
      <div class="ctx-switches">
        ${CONTEXT_SWITCHES.map(sw => `
          <div class="ctx-row">
            <div class="ctx-row-title">${sw.title}</div>
            <div class="ctx-btn-pair">
              <button type="button" class="ctx-opt ${contextChoice[sw.key] === 'threat' ? 'is-threat' : ''}" onclick="toggleContextSwitch('${sw.key}','threat')">${sw.threat.label}</button>
              <button type="button" class="ctx-opt ${contextChoice[sw.key] === 'safe' ? 'is-safe' : ''}" onclick="toggleContextSwitch('${sw.key}','safe')">${sw.safe.label}</button>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="ctx-result-card">
        <div class="ctx-stage-pill">固定不变的外周信号：4.5 / 10</div>
        <div class="ctx-arrow">↓ 经过大脑情境滤镜（已启用 ${safeCount}/4 项安全线索） ↓</div>
        <div class="ctx-score" style="color:${toneColor}">${finalPain.toFixed(1)} <small>/ 10</small></div>
        <div class="ctx-pathway" style="color:${toneColor}">${pathwayLabel}</div>
        <div class="ctx-meter">
          <div class="ctx-meter-base" style="left:45%" title="原始外周输入 4.5"></div>
          <div class="ctx-meter-fill" style="width:${Math.round(finalPain * 10)}%;background:${toneColor}"></div>
        </div>
        <p class="ctx-note">
          ${isDamp
            ? '当大脑接收到足够的安全预期、注意力转移与温和陪伴时，前额叶与脑干导水管周围灰质（PAG）会主动向下发送抑制信号，在脊髓层面把同一个输入调轻。'
            : (isAmp
              ? '尽管身体的原始输入完全没有增加，但负面预期（反安慰剂）、持续紧盯疼痛和透支状态会直接调高神经增益，让同一信号听起来刺耳得多。试着把左边几项切成右侧绿色安全模式！'
              : '安全线索与威胁线索目前势均力敌。继续多切 1–2 个绿色开关，看看大脑的下行镇痛系统如何发力。')}
        </p>
        <div class="ctx-links">
          <a class="btn btn-small btn-ghost" href="#" onclick="focusLiteraturePaper('bingel-2011-stm');return false;">查看牛津瑞芬太尼论文 →</a>
          <a class="btn btn-small btn-ghost" href="#" onclick="focusLiteraturePaper('ashar-2022-prt');return false;">查看 PRT 临床试验 →</a>
        </div>
      </div>
    </div>`;
}
