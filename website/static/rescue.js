/* =====================================================================
   「此刻很疼」全屏低刺激发作陪伴舱（Flare-Up Rescue Overlay）
   专为剧烈疼痛或焦虑发作期设计：少字、低刺激暗暖色、即开即用
   ===================================================================== */

let rescueTab = 'breath';
let breathState = { running: false, timer: null, pattern: '446', stepIdx: 0, secLeft: 0, cycles: 0, audio: false };
let rainStep = 0;
let groundChecked = {};
let rescueAudioCtx = null;

function playGentleBreathCue(stepIdx) {
  if (!breathState.audio) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!rescueAudioCtx) rescueAudioCtx = new AudioCtx();
    if (rescueAudioCtx.state === 'suspended') rescueAudioCtx.resume();
    const now = rescueAudioCtx.currentTime;
    const osc = rescueAudioCtx.createOscillator();
    const gain = rescueAudioCtx.createGain();
    // 吸气：柔和温暖中音；停留：极轻；呼气：更低沉放松音
    const freqs = [261.6, 329.6, 196.0];
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqs[stepIdx] || 220, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(stepIdx === 1 ? 0.025 : 0.055, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
    osc.connect(gain);
    gain.connect(rescueAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 1.2);
  } catch (e) { /* 忽略音频权限限制 */ }
}

function toggleRescueBreathAudio() {
  breathState.audio = !breathState.audio;
  const btn = document.getElementById('rescueAudioBtn');
  if (btn) {
    btn.classList.toggle('active', breathState.audio);
    btn.textContent = breathState.audio ? '闭眼提示音：开' : '闭眼提示音：关';
  }
  if (breathState.audio) playGentleBreathCue(0);
}

const BREATH_PATTERNS = {
  '446': {
    name: '4-4-6 舒缓呼吸（推荐）',
    steps: [
      { label: '轻轻吸气', sec: 4, scale: 1.38, hint: '用鼻子慢慢吸气，让腹部微微鼓起…' },
      { label: '温柔停留', sec: 4, scale: 1.38, hint: '不必憋得太紧，顺其自然地停住…' },
      { label: '缓缓呼气', sec: 6, scale: 0.85, hint: '像吹散一根羽毛一样慢慢吐气，顺便放低双肩…' }
    ]
  },
  '478': {
    name: '4-7-8 深度降噪',
    steps: [
      { label: '鼻子吸气', sec: 4, scale: 1.38, hint: '平稳吸气 4 秒…' },
      { label: '安静屏息', sec: 7, scale: 1.38, hint: '让神经系统慢一拍…' },
      { label: '长长吐气', sec: 8, scale: 0.84, hint: '把紧绷顺着呼气一起放掉…' }
    ]
  }
};

const RAIN_CARDS = [
  {
    key: 'R', title: 'R · Recognize（认出它）',
    text: '在心里轻轻说出此刻正在发生的事，不添油加醋：“我现在正感受到一阵后脑勺的胀痛”，“我现在感到很烦躁、很害怕”。',
    whisper: '只要你能够“命名”它，你就不再完全被它吞没。'
  },
  {
    key: 'A', title: 'A · Allow（允许它在）',
    text: '试着在接下来的 30 秒里，暂时停止和疼痛拔河。对自己说：“它现在就在这里。我不需要立刻消灭它，我可以先允许它待一会儿。”',
    whisper: '疼痛本身是第一支箭，“必须立刻不痛”的焦急是第二支箭。放下第二支箭，痛苦常常会立刻轻一截。'
  },
  {
    key: 'I', title: 'I · Investigate（带着好奇观察）',
    text: '像一个温和的科学家去摸一摸这个感觉：它有明确的边界吗？是跳动的、发紧的还是灼热的？它是一成不变，还是随着呼吸有微小的起伏？顺便扫一眼你的下巴和肩膀，有没有偷偷咬紧或耸起？',
    whisper: '当你把注意力从“它多可怕”转向“它具体长什么样”，大脑的威胁警报就会慢慢退潮。'
  },
  {
    key: 'N', title: 'N · Non-identification（我不是疼痛）',
    text: '把“我很痛、我完了”换成“我身体里的某个区域正在经历疼痛，而我是正在觉察这一切的人”。疼痛像天空里飘过的一团乌云，而你是容纳它的天空。',
    whisper: '这一阵波峰总会过去。现在只需要照顾好眼前的这一分钟。'
  }
];

const GROUND_ITEMS = [
  { num: 5, text: '看一看周围 5 样你眼前的东西（比如墙角的影子、杯子的颜色、窗外的树叶）' },
  { num: 4, text: '感受 4 种身体接触到的触感（脚底踩在地面、背部靠着椅背、衣服贴在皮肤、空气的温度）' },
  { num: 3, text: '安静听一听 3 种远近不同的声音（空调声、窗外车声、自己的呼吸声）' },
  { num: 2, text: '留意 2 种空气里的气味，或深吸一口空气感受鼻腔的清凉' },
  { num: 1, text: '对自己说 1 句温和的话：“我现在在安全的房间里，我可以慢一点。”' }
];

function openRescue() {
  const overlay = document.getElementById('rescueOverlay');
  if (!overlay) return;
  overlay.hidden = false;
  document.body.style.overflow = 'hidden';
  renderRescueBody();
}

function closeRescue() {
  stopBreath();
  const overlay = document.getElementById('rescueOverlay');
  if (overlay) overlay.hidden = true;
  document.body.style.overflow = '';
}

function switchRescueTab(tab, btn) {
  stopBreath();
  rescueTab = tab;
  document.querySelectorAll('.rescue-tab').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderRescueBody();
}

function renderRescueBody() {
  const wrap = document.getElementById('rescueBody');
  if (!wrap) return;

  if (rescueTab === 'breath') {
    wrap.innerHTML = `
      <div class="breath-stage">
        <div style="display:flex;gap:8px;justify-content:center;margin-bottom:10px;flex-wrap:wrap">
          ${Object.keys(BREATH_PATTERNS).map(k => `
            <button class="rescue-tab ${breathState.pattern === k ? 'active' : ''}" onclick="setBreathPattern('${k}')">${BREATH_PATTERNS[k].name}</button>
          `).join('')}
          <button class="rescue-tab ${breathState.audio ? 'active' : ''}" id="rescueAudioBtn" onclick="toggleRescueBreathAudio()" title="开启后可闭上眼睛，听柔和低音提示吸气与呼气">${breathState.audio ? '闭眼提示音：开' : '闭眼提示音：关'}</button>
        </div>
        <div class="breath-orb-wrap">
          <div class="breath-orb" id="rescueOrb">
            <div class="breath-orb-text" id="rescueOrbText">准备</div>
            <div class="breath-orb-sec" id="rescueOrbSec">点击开始</div>
          </div>
        </div>
        <div class="breath-sub" id="rescueBreathHint">畏光不想盯屏幕？点上方开启「闭眼提示音」，闭上眼跟着柔和音调慢呼吸 3~5 轮。</div>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button class="btn btn-calm" id="rescueBreathBtn" onclick="toggleBreath()">开始呼吸引导</button>
          <button class="rescue-close" onclick="switchRescueTab('rain', document.querySelector('.rescue-tab[data-rtab=rain]'))">下一步：R.A.I.N. 观察 →</button>
        </div>
      </div>`;
    return;
  }

  if (rescueTab === 'rain') {
    const c = RAIN_CARDS[rainStep];
    wrap.innerHTML = `
      <div class="rain-steps">
        ${RAIN_CARDS.map((item, i) => `
          <button class="rain-pill ${i === rainStep ? 'active' : ''}" onclick="setRainStep(${i})">${item.key}</button>
        `).join('')}
      </div>
      <div class="rain-card">
        <h3>${c.title}</h3>
        <p>${c.text}</p>
        <div class="rain-whisper">${c.whisper}</div>
        <div style="display:flex;justify-content:space-between;margin-top:20px;gap:10px">
          <button class="rescue-close" ${rainStep === 0 ? 'disabled style="opacity:.4"' : ''} onclick="setRainStep(${Math.max(0, rainStep - 1)})">← 上一步</button>
          ${rainStep < 3
            ? `<button class="btn btn-primary btn-small" onclick="setRainStep(${rainStep + 1})">下一步 (${RAIN_CARDS[rainStep + 1].key}) →</button>`
            : `<button class="btn btn-calm btn-small" onclick="closeRescue();openPage('tools');showTool('diary', document.querySelector('[data-tool=diary]'))">感觉稳了一些，去记一笔日记 →</button>`}
        </div>
      </div>`;
    return;
  }

  if (rescueTab === 'ground') {
    wrap.innerHTML = `
      <p style="color:#b7aca0;font-size:0.9rem;margin-bottom:14px">当疼痛和焦虑把你拉进漩涡时，逐条轻点完成下面 5 个感官锚点，把大脑带回此刻安全的房间。</p>
      <div class="ground-list">
        ${GROUND_ITEMS.map(g => `
          <div class="ground-item ${groundChecked[g.num] ? 'done' : ''}" onclick="toggleGround(${g.num})">
            <div class="ground-num">${groundChecked[g.num] ? '✓' : g.num}</div>
            <div>${g.text}</div>
          </div>`).join('')}
      </div>`;
    return;
  }

  if (rescueTab === 'redflag') {
    wrap.innerHTML = `
      <div class="redflag-box">
        <h4>什么时候必须立刻去医院急诊？（头痛红旗信号）</h4>
        <ul>
          <li><b>雷击样剧痛</b>：在几秒到 1 分钟内突然达到平生最痛。</li>
          <li>伴随<b>高烧、颈部僵硬、意识模糊、剧烈呕吐</b>。</li>
          <li>伴随<b>单侧肢体无力/麻木、说话含糊、口角歪斜、视物重影或突然看不清</b>。</li>
          <li>头部外伤后出现的新发持续加重头痛，或 50 岁后首次出现的新类型剧烈头痛。</li>
        </ul>
      </div>
      <div class="redflag-box" style="border-color:#3c544d">
        <h4 style="color:#a8dccd">如果你此刻情绪非常绝望，甚至有伤害自己的念头</h4>
        <p style="color:#ccc1b3;font-size:0.9rem">你不需要一个人扛过这一刻。打一通电话，让另一个真实的人陪你度过这阵波峰：</p>
        <div class="hotline-grid">
          <a class="hotline-card" href="tel:4001619995"><small>全国 24 小时希望热线（点击拨打）</small><b>400-161-9995</b></a>
          <a class="hotline-card" href="tel:01082951332"><small>北京心理危机干预热线</small><b>010-82951332</b></a>
          <a class="hotline-card" href="tel:12356"><small>全国统一心理援助热线</small><b>12356</b></a>
          <a class="hotline-card" href="tel:120"><small>医疗紧急救助</small><b>120</b></a>
        </div>
      </div>`;
  }
}

function setBreathPattern(p) {
  stopBreath();
  breathState.pattern = p;
  renderRescueBody();
}

function toggleBreath() {
  if (breathState.running) {
    stopBreath();
    const btn = document.getElementById('rescueBreathBtn');
    if (btn) btn.textContent = '继续呼吸引导';
    return;
  }
  breathState.running = true;
  breathState.stepIdx = 0;
  breathState.cycles = 0;
  const btn = document.getElementById('rescueBreathBtn');
  if (btn) btn.textContent = '暂停呼吸引导';
  runBreathStep();
}

function runBreathStep() {
  if (!breathState.running) return;
  const pat = BREATH_PATTERNS[breathState.pattern];
  const step = pat.steps[breathState.stepIdx];
  breathState.secLeft = step.sec;
  playGentleBreathCue(breathState.stepIdx);

  const orb = document.getElementById('rescueOrb');
  const txt = document.getElementById('rescueOrbText');
  const secEl = document.getElementById('rescueOrbSec');
  const hint = document.getElementById('rescueBreathHint');

  if (orb) {
    orb.style.transitionDuration = step.sec + 's';
    orb.style.transform = `scale(${step.scale})`;
  }
  if (txt) txt.textContent = step.label;
  if (secEl) secEl.textContent = breathState.secLeft + 's';
  if (hint) hint.textContent = step.hint + (breathState.cycles ? `（已完成 ${breathState.cycles} 轮）` : '');

  clearInterval(breathState.timer);
  breathState.timer = setInterval(() => {
    breathState.secLeft--;
    if (breathState.secLeft <= 0) {
      clearInterval(breathState.timer);
      breathState.stepIdx = (breathState.stepIdx + 1) % pat.steps.length;
      if (breathState.stepIdx === 0) breathState.cycles++;
      runBreathStep();
    } else if (secEl) {
      secEl.textContent = breathState.secLeft + 's';
    }
  }, 1000);
}

function stopBreath() {
  breathState.running = false;
  clearInterval(breathState.timer);
}

function setRainStep(i) {
  rainStep = i;
  renderRescueBody();
}

function toggleGround(num) {
  groundChecked[num] = !groundChecked[num];
  renderRescueBody();
}
