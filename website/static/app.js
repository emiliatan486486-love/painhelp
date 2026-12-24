/* =====================================================================
   慢性疼痛自助站 v2.0 — 主应用逻辑
   路由、护眼三主题、仪表盘、学习地图、双栏阅读器、全文搜索、
   升级版自助工作台（日记/思维记录/八周计划/计时器/睡眠/就诊单）与备份
   ===================================================================== */

const PAGES = ['home', 'learn', 'article', 'literature', 'lab', 'assess', 'experience', 'tools', 'books'];
let currentPage = 'home';
let currentArticleId = null;

let diaryEntries = [];
let thoughtRecords = [];
let userProgress = { readArticles: [], planTasks: {} };
let diaryRange = 14;
let selectedSites = new Set();
let selectedTriggers = new Set();
let selectedDistortions = new Set();

/* ---------------- 工具函数 ---------------- */
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2400);
}

/* ---------------- 护眼主题与字号系统 ---------------- */
function initComfort() {
  const savedTheme = localStorage.getItem('pain-v2-theme') || 'warm';
  const savedFont = localStorage.getItem('pain-v2-font') || 'md';
  setTheme(savedTheme, true);
  setFontSize(savedFont, true);
}

function setTheme(theme, silent) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('pain-v2-theme', theme);
  const metaTheme = document.getElementById('metaThemeColor');
  if (metaTheme) {
    const themeHex = { warm: '#faf6f0', lowlight: '#171513', sage: '#f3f7f4' };
    metaTheme.setAttribute('content', themeHex[theme] || '#faf6f0');
  }
  document.querySelectorAll('[data-theme-pick]').forEach(b => {
    b.classList.toggle('active', b.dataset.themePick === theme);
  });
  const qbtn = document.getElementById('quickLowLightBtn');
  if (qbtn) {
    qbtn.textContent = theme === 'lowlight' ? '切回「暖纸日间模式」' : '一键切换「偏头痛护眼低光」';
  }
  if (!silent) {
    const names = { warm: '暖纸日间模式', lowlight: '偏头痛低光护眼模式', sage: '静谧深林模式' };
    showToast('已切换：' + (names[theme] || theme));
  }
}

function toggleLowLightQuick() {
  const cur = document.documentElement.getAttribute('data-theme');
  setTheme(cur === 'lowlight' ? 'warm' : 'lowlight');
}

function setFontSize(size, silent) {
  document.documentElement.setAttribute('data-font', size);
  localStorage.setItem('pain-v2-font', size);
  document.querySelectorAll('[data-font-pick]').forEach(b => {
    b.classList.toggle('active', b.dataset.fontPick === size);
  });
  if (!silent) showToast('已调整阅读字号');
}

function toggleComfortMenu() {
  const pop = document.getElementById('comfortPopover');
  if (pop) {
    pop.hidden = !pop.hidden;
    if (!pop.hidden) closeMobileNav();
  }
}

document.addEventListener('click', e => {
  const pop = document.getElementById('comfortPopover');
  const btn = document.getElementById('comfortBtn');
  if (pop && !pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) {
    pop.hidden = true;
  }
});

/* ---------------- 路由系统 ---------------- */
function openPage(page, id) {
  if (page === 'experience-read') page = 'experience';
  currentPage = page;
  currentArticleId = (page === 'article') ? id : null;

  PAGES.forEach(p => {
    const el = document.getElementById('page-' + p);
    if (el) el.hidden = (p !== page);
  });

  // 重置顶部阅读进度条
  const bar = document.getElementById('readProgressBar');
  if (bar) bar.style.width = '0%';

  if (page === 'home') {
    document.title = '慢性疼痛自助站 · 知识、实验与陪伴';
    renderHomeDashboard();
  } else if (page === 'learn') {
    document.title = '知识库 · 慢性疼痛自助站';
    renderLearnStages();
  } else if (page === 'article' && id) {
    const a = LEARN_ARTICLES.find(x => x.id === id);
    document.title = (a ? a.title : '文章') + ' · 慢性疼痛自助站';
    if (a) loadArticle(a);
  } else if (page === 'literature') {
    document.title = '循证文献库 · 慢性疼痛自助站';
    if (typeof initLiteraturePage === 'function') initLiteraturePage();
  } else if (page === 'lab') {
    document.title = '疼痛科学实验室 · 慢性疼痛自助站';
    initLab();
  } else if (page === 'tools') {
    document.title = '自助工作台 · 慢性疼痛自助站';
    initTools();
    if (id) {
      const btn = document.querySelector(`.tool-tab[data-tool="${id}"]`);
      if (btn) showTool(id, btn);
    }
  } else if (page === 'assess') {
    document.title = '标准化测评表 · 慢性疼痛自助站';
    initAssessPage();
    showAssessTab('forms', document.querySelector('#page-assess .tool-tab'));
  } else if (page === 'experience') {
    renderExperienceList();
    if (id) {
      loadExperienceFile(id);
      document.title = id.replace(/\.(txt|html)$/, '') + ' · 站主经历';
    } else {
      const r = document.getElementById('expReader');
      if (r) r.innerHTML = '';
      document.title = '站主经历 · 慢性疼痛自助站';
    }
  } else if (page === 'books') {
    document.title = '书库精读 · 慢性疼痛自助站';
    renderBooks();
    if (id) loadBook(id);
    else {
      const d = document.getElementById('booksDetail');
      if (d) { d.hidden = true; d.innerHTML = ''; }
    }
  }

  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  const navKey = page === 'article' ? 'learn' : page;
  const activeNav = document.querySelector(`.nav-link[data-page="${navKey}"]`);
  if (activeNav) activeNav.classList.add('active');

  window.scrollTo({ top: 0, behavior: 'instant' });
  const hashVal = page + (id ? '/' + encodeURIComponent(id) : '');
  if (location.hash.slice(1) !== hashVal) {
    history.replaceState(null, '', '#' + hashVal);
  }
}

function closeMobileNav() {
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  if (nav) nav.classList.remove('open');
  if (toggle) {
    toggle.textContent = '☰';
    toggle.setAttribute('aria-expanded', 'false');
  }
}

document.addEventListener('click', e => {
  const link = e.target.closest('a[data-page]');
  if (link) {
    e.preventDefault();
    openPage(link.dataset.page, link.dataset.id || null);
    closeMobileNav();
    return;
  }
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  if (nav && nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) {
    closeMobileNav();
  }
});

document.getElementById('navToggle').addEventListener('click', () => {
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const isOpen = nav.classList.toggle('open');
  toggle.textContent = isOpen ? '✕' : '☰';
  toggle.setAttribute('aria-expanded', String(isOpen));
  const pop = document.getElementById('comfortPopover');
  if (isOpen && pop) pop.hidden = true;
});

/* ---------------- 个人状态初始化与首页仪表盘 ---------------- */
async function loadAllLocalState() {
  const [dRes, tRes, pRes] = await Promise.all([
    window.myAPI.readDiary(),
    window.myAPI.readThoughtRecords(),
    window.myAPI.readProgress()
  ]);
  try { diaryEntries = dRes.content ? (JSON.parse(dRes.content) || []) : []; } catch (e) { diaryEntries = []; }
  try { thoughtRecords = tRes.content ? (JSON.parse(tRes.content) || []) : []; } catch (e) { thoughtRecords = []; }
  try {
    const parsed = pRes.content ? JSON.parse(pRes.content) : null;
    if (parsed && typeof parsed === 'object') {
      userProgress = {
        readArticles: Array.isArray(parsed.readArticles) ? parsed.readArticles : [],
        planTasks: parsed.planTasks && typeof parsed.planTasks === 'object' ? parsed.planTasks : {}
      };
    }
  } catch (e) { /* keep defaults */ }
  await loadAssessRecords(true);
}

async function saveUserProgress() {
  await window.myAPI.saveProgress(JSON.stringify(userProgress));
}

function renderHomeDashboard() {
  const el = document.getElementById('homeDashboard');
  if (!el) return;

  const recent7 = [...diaryEntries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
  const avgPain = recent7.length ? (recent7.reduce((s, e) => s + Number(e.pain || 0), 0) / recent7.length).toFixed(1) : null;
  const thisMonth = new Date().toISOString().slice(0, 7);
  const medDays = new Set(diaryEntries.filter(e => e.date.startsWith(thisMonth) && e.medicine).map(e => e.date)).size;

  const readCount = userProgress.readArticles.length;
  const totalTasks = EIGHT_WEEK_PLAN.reduce((s, w) => s + w.tasks.length, 0);
  const doneTasks = Object.values(userProgress.planTasks).filter(Boolean).length;
  const latestAssess = (assessRecords && assessRecords[0]) || null;

  el.innerHTML = `
    <div class="dash-cell">
      <span class="dash-label">近 7 次平均疼痛</span>
      <div class="dash-value">${avgPain !== null ? `${avgPain}<small>/ 10</small>` : '尚未记录'}</div>
      <span class="dash-sub">${diaryEntries.length ? `累计记录 ${diaryEntries.length} 天` : '每天 30 秒，看见规律'}</span>
    </div>
    <div class="dash-cell">
      <span class="dash-label">本月急性用药监测</span>
      <div class="dash-value ${medDays > 10 ? 'dash-warn' : 'dash-ok'}">${medDays}<small>天 / 建议 ≤10</small></div>
      <span class="dash-sub">${medDays > 10 ? '偏高，警惕药物过度使用' : '处于安全范围内'}</span>
    </div>
    <div class="dash-cell">
      <span class="dash-label">学习地图 & 八周计划</span>
      <div class="dash-value">${readCount}<small>/ ${LEARN_ARTICLES.length} 篇已读</small></div>
      <span class="dash-sub">八周打卡完成 ${doneTasks} / ${totalTasks} 项</span>
    </div>
    <div class="dash-cell">
      <span class="dash-label">最近一次测评</span>
      <div class="dash-value" style="font-size:1.1rem">${latestAssess ? escapeHtml(latestAssess.level) : '暂无测评'}</div>
      <span class="dash-sub">${latestAssess ? `${latestAssess.formTitle} · ${latestAssess.scoreText}` : '<a href="#" data-page="assess" style="white-space:nowrap">去做一次 2 分钟自评 →</a>'}</span>
    </div>`;
}

/* ---------------- 知识库：四阶段学习地图 ---------------- */
function renderLearnStages() {
  const wrap = document.getElementById('learnStages');
  const pill = document.getElementById('learnProgressPill');
  if (!wrap) return;

  const readSet = new Set(userProgress.readArticles);
  if (pill) pill.textContent = `已读 ${readSet.size} / ${LEARN_ARTICLES.length} 篇`;

  let idxCounter = 0;
  wrap.innerHTML = LEARN_STAGES.map(st => {
    const items = LEARN_ARTICLES.filter(a => a.stage === st.id);
    return `
      <div class="stage-block">
        <div class="stage-header">
          <span class="stage-num">${st.label}</span>
          <h3>${st.title}</h3>
          <span class="stage-desc">${st.desc}</span>
        </div>
        ${items.map(a => {
          idxCounter++;
          const isRead = readSet.has(a.id);
          return `
            <a class="article-item ${isRead ? 'is-read' : ''}" href="#" data-page="article" data-id="${a.id}">
              <span class="article-idx">${String(idxCounter).padStart(2, '0')}</span>
              <div class="article-item-body">
                <h4>${a.title}${a.star ? '<span class="star-badge">重点实操</span>' : ''}</h4>
                <p>${a.desc}</p>
              </div>
              <div class="article-item-meta">
                ${isRead ? '<span class="read-badge">已读 ✓</span>' : ''}
                <span class="time-badge">约 ${a.readMin} 分钟</span>
              </div>
            </a>`;
        }).join('')}
      </div>`;
  }).join('');
}

/* ---------------- 文章阅读器（自动 TOC + 进度条 + 上下篇） ---------------- */
async function loadArticle(a) {
  const body = document.getElementById('articleBody');
  const toc = document.getElementById('articleToc');
  const crumb = document.getElementById('articleCrumbTitle');
  const readTime = document.getElementById('articleReadTime');

  if (crumb) crumb.textContent = a.id;
  if (readTime) readTime.textContent = `预计阅读 ${a.readMin || 5} 分钟`;
  updateMarkReadBtn(a.id);

  body.innerHTML = '<div class="loading">正在加载正文…</div>';
  const res = await window.myAPI.readDataFile(a.file);
  if (!res.ok) {
    body.innerHTML = '<div class="callout callout-warning">正文加载失败：' + escapeHtml(res.error) + '</div>';
    return;
  }
  body.innerHTML = res.content;

  // 提取 h2 / h3 生成桌面右侧悬浮目录 + 手机折叠目录
  const headings = [...body.querySelectorAll('h2, h3')];
  const mobileToc = document.getElementById('mobileArticleToc');
  const mobileTocBody = document.getElementById('mobileArticleTocBody');
  if (toc) {
    if (!headings.length) {
      toc.innerHTML = '<div class="toc-title">本文目录</div><p style="font-size:0.8rem;color:var(--text-light)">暂无分级小标题</p>';
      if (mobileToc) mobileToc.hidden = true;
    } else {
      headings.forEach((h, i) => { h.id = 'sec-' + i; });
      const listHtml = `
        <ul class="toc-list">
          ${headings.map((h, i) => `
            <li><a href="#sec-${i}" data-toc-id="sec-${i}" class="${h.tagName === 'H3' ? 'toc-h3' : ''}" onclick="scrollToHeading('sec-${i}', event)">${escapeHtml(h.textContent)}</a></li>
          `).join('')}
        </ul>`;
      toc.innerHTML = `<div class="toc-title">本文目录</div>${listHtml}`;
      if (mobileToc && mobileTocBody) {
        mobileTocBody.innerHTML = listHtml;
        mobileToc.open = false;
        mobileToc.hidden = false;
      }
    }
  }

  // 上一篇 / 下一篇
  const curIdx = LEARN_ARTICLES.findIndex(x => x.id === a.id);
  const prev = LEARN_ARTICLES[curIdx - 1];
  const next = LEARN_ARTICLES[curIdx + 1];
  document.getElementById('articlePager').innerHTML = `
    ${prev ? `<a class="pager-card" href="#" data-page="article" data-id="${prev.id}"><span>← 上一篇</span><b>${prev.title}</b></a>` : '<div></div>'}
    ${next ? `<a class="pager-card" style="text-align:right" href="#" data-page="article" data-id="${next.id}"><span>下一篇 →</span><b>${next.title}</b></a>` : '<div></div>'}`;

  // 相关阅读
  const others = LEARN_ARTICLES.filter(x => x.id !== a.id && (x.stage === a.stage || x.star)).slice(0, 3);
  document.getElementById('articleRelated').innerHTML =
    '<h3 style="margin-bottom:8px">延伸阅读</h3><div class="related-grid">' +
    others.map(x => `<a class="card" href="#" data-page="article" data-id="${x.id}"><h4>${x.title}</h4><p>${x.desc}</p></a>`).join('') +
    '</div>';
}

function scrollToHeading(id, ev) {
  if (ev) ev.preventDefault();
  const mobileToc = document.getElementById('mobileArticleToc');
  if (mobileToc) mobileToc.open = false;
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function shareCurrentPage() {
  const url = location.href;
  const title = document.title;
  if (navigator.share) {
    navigator.share({ title, url }).catch(() => {});
    return;
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(() => showToast('已复制本页链接，可直接发给亲友或病友 ✓')).catch(() => showToast('复制失败，请从地址栏复制'));
  } else {
    showToast('请从浏览器地址栏复制链接分享');
  }
}

function updateMarkReadBtn(id) {
  const btn = document.getElementById('markReadBtn');
  if (!btn) return;
  const isRead = userProgress.readArticles.includes(id);
  btn.textContent = isRead ? '已读 ✓（点击取消）' : '标记为已读';
  btn.classList.toggle('btn-calm', isRead);
  btn.classList.toggle('btn-ghost', !isRead);
}

async function toggleCurrentArticleRead() {
  if (!currentArticleId) return;
  const idx = userProgress.readArticles.indexOf(currentArticleId);
  if (idx >= 0) {
    userProgress.readArticles.splice(idx, 1);
    showToast('已取消已读标记');
  } else {
    userProgress.readArticles.push(currentArticleId);
    showToast('已标记为已读 ✓');
  }
  updateMarkReadBtn(currentArticleId);
  await saveUserProgress();
  renderHomeDashboard();
}

window.addEventListener('scroll', () => {
  const topBtn = document.getElementById('backToTopBtn');
  if (topBtn) topBtn.classList.toggle('show', window.scrollY > 380);

  if (currentPage !== 'article') return;
  const bar = document.getElementById('readProgressBar');
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  if (bar && max > 0) {
    bar.style.width = Math.min(100, Math.round((window.scrollY / max) * 100)) + '%';
  }
  // 桌面目录当前节高亮（Scroll Spy）
  const headings = document.querySelectorAll('#articleBody h2[id], #articleBody h3[id]');
  if (headings.length) {
    let activeId = headings[0].id;
    for (const hd of headings) {
      if (hd.getBoundingClientRect().top <= 130) activeId = hd.id;
    }
    document.querySelectorAll('#articleToc a[data-toc-id]').forEach(a => {
      a.classList.toggle('active', a.dataset.tocId === activeId);
    });
  }
}, { passive: true });

/* ---------------- 站主经历 & 书库 ---------------- */
function renderExperienceList() {
  const wrap = document.getElementById('expList');
  if (!wrap || wrap.dataset.done) return;
  wrap.innerHTML = EXPERIENCE_FILES.map(f =>
    `<a class="card exp-card" href="#" data-page="experience" data-id="${f.name}">
       <h3>${f.title}</h3><p>${f.intro}</p>
     </a>`).join('');
  wrap.dataset.done = '1';
}

function renderSimpleMarkdown(text) {
  const lines = text.split(/\r?\n/);
  let html = '', inList = false;
  const closeList = () => { if (inList) { html += '</ul>'; inList = false; } };
  const inline = s => escapeHtml(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { closeList(); continue; }
    if (/^#{3,}\s+/.test(line)) { closeList(); html += `<h3>${inline(line.replace(/^#{3,}\s+/, ''))}</h3>`; }
    else if (/^##\s+/.test(line)) { closeList(); html += `<h2>${inline(line.replace(/^##\s+/, ''))}</h2>`; }
    else if (/^#\s+/.test(line)) { closeList(); html += `<h1>${inline(line.replace(/^#\s+/, ''))}</h1>`; }
    else if (/^[-*]\s+/.test(line)) { if (!inList) { html += '<ul>'; inList = true; } html += `<li>${inline(line.replace(/^[-*]\s+/, ''))}</li>`; }
    else if (/^\d+[.、)]\s*/.test(line)) { closeList(); html += `<p>${inline(line)}</p>`; }
    else {
      closeList();
      if (!html.includes('<h1')) html += `<h1>${inline(line)}</h1>`;
      else html += `<p>${inline(line)}</p>`;
    }
  }
  closeList();
  return html;
}

async function loadExperienceFile(name) {
  const wrap = document.getElementById('expReader');
  wrap.innerHTML = '<div class="loading">加载中…</div>';
  const res = await window.myAPI.readDataFile('experience/' + name);
  if (!res.ok) {
    wrap.innerHTML = '<div class="callout callout-warning">加载失败：' + escapeHtml(res.error) + '</div>';
    return;
  }
  const isHtml = name.endsWith('.html');
  wrap.innerHTML =
    `<div class="article-body" style="margin-top:24px">${isHtml ? res.content : renderSimpleMarkdown(res.content)}</div>
     <div class="exp-nav"><a class="btn btn-ghost btn-small" href="#" data-page="experience">← 返回经历列表</a></div>`;
  wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderBooks() {
  const wrap = document.getElementById('booksGrid');
  if (!wrap || wrap.dataset.done) return;
  wrap.innerHTML = BOOKS.map(b =>
    `<a class="card book-card${b.highlight ? ' book-featured' : ''}" href="#" data-page="books" data-id="${b.id}">
       <div class="book-cover">${b.title.replace(/[《》]/g, '').slice(0, 2)}</div>
       <div><h3>${b.title}</h3><p class="book-author">${b.author}</p><p>${b.desc}</p></div>
     </a>`).join('');
  wrap.dataset.done = '1';
}

async function loadBook(id) {
  const b = BOOKS.find(x => x.id === id);
  if (!b) return;
  const wrap = document.getElementById('booksDetail');
  wrap.hidden = false;
  wrap.innerHTML = '<div class="loading">加载中…</div>';
  const res = await window.myAPI.readDataFile(b.detail);
  wrap.innerHTML = res.ok
    ? `<div class="article-body" style="margin-top:24px">${res.content}</div><div class="exp-nav"><a class="btn btn-ghost btn-small" href="#" data-page="books">← 返回书库</a></div>`
    : '<div class="callout callout-warning">加载失败：' + escapeHtml(res.error) + '</div>';
  wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------------- 全局全文搜索弹窗 (Ctrl+K) ---------------- */
let searchIndexCache = null;

async function buildSearchIndex() {
  if (searchIndexCache) return searchIndexCache;
  const docs = [];
  const stripHtml = s => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

  for (const a of LEARN_ARTICLES) {
    const r = await window.myAPI.readDataFile(a.file);
    docs.push({ type: '知识库', page: 'article', id: a.id, title: a.title, text: a.desc + ' ' + (r.ok ? stripHtml(r.content) : '') });
  }
  for (const f of EXPERIENCE_FILES) {
    const r = await window.myAPI.readDataFile('experience/' + f.name);
    docs.push({ type: '站主经历', page: 'experience', id: f.name, title: f.title, text: f.intro + ' ' + (r.ok ? stripHtml(r.content) : '') });
  }
  for (const b of BOOKS) {
    const r = await window.myAPI.readDataFile(b.detail);
    docs.push({ type: '书库', page: 'books', id: b.id, title: b.title, text: b.desc + ' ' + (r.ok ? stripHtml(r.content) : '') });
  }
  if (typeof LITERATURE_PAPERS !== 'undefined') {
    for (const p of LITERATURE_PAPERS) {
      docs.push({
        type: '循证文献',
        page: 'literature',
        id: p.id,
        title: `${p.titleZh}（${p.journal}, ${p.year}）`,
        text: `${p.titleEn} ${p.authors} PMID:${p.pmid} ${p.finding} ${p.takeaway}`
      });
    }
  }
  searchIndexCache = docs;
  return docs;
}

function openSearchModal() {
  const modal = document.getElementById('searchModal');
  if (!modal) return;
  modal.hidden = false;
  const input = document.getElementById('globalSearchInput');
  if (input) { input.focus(); input.select(); }
  buildSearchIndex(); // 预热索引
}

function closeSearchModal() {
  const modal = document.getElementById('searchModal');
  if (modal) modal.hidden = true;
}

function quickSearch(word) {
  const input = document.getElementById('globalSearchInput');
  if (input) { input.value = word; runGlobalSearch(word); }
}

async function runGlobalSearch(raw) {
  const q = raw.trim();
  const out = document.getElementById('globalSearchResults');
  if (!q) {
    out.innerHTML = `<div class="search-empty-hint">输入关键词即可检索全部知识库文章、21 篇 PubMed 循证文献、站主经历与书库精读。</div>`;
    return;
  }
  const docs = await buildSearchIndex();
  const ql = q.toLowerCase();
  const hits = [];
  for (const d of docs) {
    const tIdx = d.title.toLowerCase().indexOf(ql);
    const bIdx = d.text.toLowerCase().indexOf(ql);
    if (tIdx >= 0 || bIdx >= 0) {
      let snippet = d.text.slice(0, 95);
      if (bIdx >= 0) {
        const start = Math.max(0, bIdx - 32);
        snippet = (start > 0 ? '…' : '') + d.text.slice(start, bIdx + q.length + 65) + '…';
      }
      const safeReg = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      const hiSnippet = escapeHtml(snippet).replace(safeReg, m => `<mark>${m}</mark>`);
      hits.push({ ...d, score: tIdx >= 0 ? 2 : 1, hiSnippet });
    }
  }
  hits.sort((a, b) => b.score - a.score);
  if (!hits.length) {
    out.innerHTML = `<div class="search-empty-hint">没有找到与「${escapeHtml(q)}」相关的内容，试试“中枢敏化”“正念”“睡眠”“红旗”。</div>`;
    return;
  }
  out.innerHTML = hits.map(h => {
    const safeId = h.id.replace(/'/g, "\\'");
    const clickAction = h.page === 'literature'
      ? `closeSearchModal();focusLiteraturePaper('${safeId}');return false;`
      : `closeSearchModal();openPage('${h.page}', '${safeId}');return false;`;
    return `
    <a class="search-hit" href="#" onclick="${clickAction}">
      <div class="search-hit-top"><b>${escapeHtml(h.title)}</b><span class="search-hit-type">${h.type}</span></div>
      <div class="search-hit-snippet">${h.hiSnippet}</div>
    </a>`;
  }).join('');
}

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openSearchModal();
  } else if (e.key === 'Escape') {
    closeSearchModal();
    closeRescue();
  }
});

/* ---------------- 自助工作台 ---------------- */
let toolsInitDone = false;

function initTools() {
  if (!toolsInitDone) {
    toolsInitDone = true;
    const now = new Date();
    const dateInput = document.getElementById('diaryDate');
    if (dateInput) {
      dateInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }
    renderChipPickers();
    updateTimerUI();
  }
  renderDiary();
  renderDiaryInsightsAndChart();
  renderThoughtRecords();
  renderPlanGrid();
  renderDoctorReport();
}

function showTool(name, btn) {
  document.querySelectorAll('.tool-panel').forEach(p => { p.hidden = true; });
  const target = document.getElementById('tool-' + name);
  if (target) target.hidden = false;
  document.querySelectorAll('#page-tools .tool-tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');
  if (name === 'report') renderDoctorReport();
  if (name === 'plan') renderPlanGrid();
}

function renderChipPickers() {
  const sWrap = document.getElementById('siteChips');
  if (sWrap) {
    sWrap.innerHTML = PAIN_SITE_TAGS.map(t =>
      `<button type="button" class="tag-chip" onclick="toggleChip(this, 'site', '${t}')">${t}</button>`).join('');
  }
  const tWrap = document.getElementById('triggerChips');
  if (tWrap) {
    tWrap.innerHTML = TRIGGER_TAGS.map(t =>
      `<button type="button" class="tag-chip" onclick="toggleChip(this, 'trigger', '${t}')">${t}</button>`).join('');
  }
  const dWrap = document.getElementById('distortionChips');
  if (dWrap) {
    dWrap.innerHTML = COGNITIVE_DISTORTIONS.map(t =>
      `<button type="button" class="tag-chip" onclick="toggleChip(this, 'distortion', '${t}')">${t}</button>`).join('');
  }
}

function toggleChip(btn, kind, value) {
  const set = kind === 'site' ? selectedSites : (kind === 'trigger' ? selectedTriggers : selectedDistortions);
  if (set.has(value)) { set.delete(value); btn.classList.remove('selected'); }
  else { set.add(value); btn.classList.add('selected'); }
}

/* ---- 1. 疼痛日记（升级版） ---- */
function painColor(v) {
  if (v <= 2) return '#2f8f6b';
  if (v <= 4) return '#cf9b2e';
  if (v <= 6) return '#d4743b';
  return '#c4453c';
}

function setDiaryRange(n, btn) {
  diaryRange = n;
  document.querySelectorAll('.chart-controls .chip-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderDiaryInsightsAndChart();
}

async function addDiary() {
  const date = document.getElementById('diaryDate').value;
  const pain = parseInt(document.getElementById('diaryPain').value, 10);
  const mood = parseInt(document.getElementById('diaryMood').value, 10);
  const sleepRaw = document.getElementById('diarySleep').value;
  const sleep = sleepRaw === '' ? null : parseFloat(sleepRaw);
  const medicine = document.getElementById('diaryMedicine').value.trim();
  const win = document.getElementById('diaryWin').value.trim();
  const extraTrigger = document.getElementById('diaryTriggers').value.trim();
  const sites = [...selectedSites];
  const triggers = [...selectedTriggers, ...(extraTrigger ? extraTrigger.split(/[，,、\s]+/).filter(Boolean) : [])];

  if (!date) return showToast('请先选择日期');

  diaryEntries.push({
    id: Date.now(),
    date, pain, mood, sleep, medicine, win,
    sites,
    triggers: triggers.join('、')
  });
  await window.myAPI.saveDiary(JSON.stringify(diaryEntries));

  // 清空输入与已选标签
  ['diaryMedicine', 'diaryWin', 'diaryTriggers'].forEach(id => { document.getElementById(id).value = ''; });
  selectedSites.clear();
  selectedTriggers.clear();
  document.querySelectorAll('#siteChips .tag-chip, #triggerChips .tag-chip').forEach(c => c.classList.remove('selected'));

  renderDiary();
  renderDiaryInsightsAndChart();
  renderHomeDashboard();
  showToast('今日疼痛日记已保存 ✓');
}

async function deleteDiary(idx) {
  diaryEntries.splice(idx, 1);
  await window.myAPI.saveDiary(JSON.stringify(diaryEntries));
  renderDiary();
  renderDiaryInsightsAndChart();
  renderHomeDashboard();
  showToast('已删除一条记录');
}

function renderDiary() {
  const body = document.getElementById('diaryBody');
  if (!body) return;
  if (!diaryEntries.length) {
    body.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--text-light);padding:22px">还没有记录。花 30 秒记下今天的状态，坚持 1 周即可看到个人规律。</td></tr>';
    return;
  }
  const sorted = [...diaryEntries].sort((a, b) => b.date.localeCompare(a.date));
  body.innerHTML = sorted.map(e => {
    const idx = diaryEntries.indexOf(e);
    const siteStr = (e.sites && e.sites.length) ? e.sites.map(s => `<span class="mini-tag">${escapeHtml(s)}</span>`).join('') : '';
    const trigStr = e.triggers ? `<div style="font-size:0.8rem;color:var(--text-light);margin-top:2px">${escapeHtml(e.triggers)}</div>` : '';
    return `
      <tr>
        <td style="white-space:nowrap">${escapeHtml(e.date)}</td>
        <td><span class="pain-badge" style="background:${painColor(e.pain)}">${e.pain}</span></td>
        <td>${siteStr}${trigStr || (siteStr ? '' : '—')}</td>
        <td>${e.medicine ? escapeHtml(e.medicine) : '—'}</td>
        <td>${e.sleep != null && !isNaN(e.sleep) ? e.sleep + 'h' : '—'}</td>
        <td>${e.mood ?? '—'}/10</td>
        <td>${e.win ? escapeHtml(e.win) : '—'}</td>
        <td><button class="btn-icon" onclick="deleteDiary(${idx})" title="删除">✕</button></td>
      </tr>`;
  }).join('');
}

function computeDiaryStats() {
  const sortedAsc = [...diaryEntries].sort((a, b) => a.date.localeCompare(b.date));
  const last30 = sortedAsc.slice(-30);
  const avgPain = last30.length ? (last30.reduce((s, e) => s + Number(e.pain || 0), 0) / last30.length) : 0;
  const maxPain = last30.length ? Math.max(...last30.map(e => Number(e.pain || 0))) : 0;
  const thisMonth = new Date().toISOString().slice(0, 7);
  const medDays = new Set(diaryEntries.filter(e => e.date.startsWith(thisMonth) && e.medicine).map(e => e.date)).size;

  // 高频诱因统计
  const trigMap = {};
  last30.forEach(e => {
    if (!e.triggers) return;
    e.triggers.split(/[、,，\s]+/).filter(Boolean).forEach(t => {
      trigMap[t] = (trigMap[t] || 0) + 1;
    });
  });
  const topTriggers = Object.entries(trigMap).sort((a, b) => b[1] - a[1]).slice(0, 3);

  // 睡眠相关性
  const lowSleep = last30.filter(e => typeof e.sleep === 'number' && !isNaN(e.sleep) && e.sleep < 6.5);
  const goodSleep = last30.filter(e => typeof e.sleep === 'number' && !isNaN(e.sleep) && e.sleep >= 6.5);
  const lowAvg = lowSleep.length ? (lowSleep.reduce((s, e) => s + e.pain, 0) / lowSleep.length).toFixed(1) : null;
  const goodAvg = goodSleep.length ? (goodSleep.reduce((s, e) => s + e.pain, 0) / goodSleep.length).toFixed(1) : null;

  return { sortedAsc, last30, avgPain, maxPain, medDays, topTriggers, lowAvg, goodAvg };
}

function renderDiaryInsightsAndChart() {
  const box = document.getElementById('diaryInsights');
  const svg = document.getElementById('diaryChart');
  if (!box || !svg) return;

  const st = computeDiaryStats();
  const medPct = Math.min(100, Math.round((st.medDays / 15) * 100));
  const medColor = st.medDays > 15 ? 'var(--danger)' : (st.medDays > 10 ? 'var(--gold)' : 'var(--accent)');

  box.innerHTML = `
    <div class="insight-card">
      <small>近 30 条平均疼痛 / 峰值</small>
      <strong>${st.last30.length ? st.avgPain.toFixed(1) : '—'} <small>/ 峰值 ${st.last30.length ? st.maxPain : '—'}</small></strong>
      <p>共 ${diaryEntries.length} 条记录</p>
    </div>
    <div class="insight-card">
      <small>本月急性用药天数（安全线 ≤10 天）</small>
      <strong style="color:${medColor}">${st.medDays} <small>天</small></strong>
      <div class="med-meter"><div class="med-meter-fill" style="width:${medPct}%;background:${medColor}"></div></div>
      <p>${st.medDays > 10 ? '⚠ 超过 10 天需警惕药物过度使用性头痛' : '用药频率处于安全范围'}</p>
    </div>
    <div class="insight-card">
      <small>高频关联诱因 TOP 3</small>
      <strong style="font-size:1rem">${st.topTriggers.length ? st.topTriggers.map(x => `${escapeHtml(x[0])}(${x[1]})`).join(' · ') : '数据积累中'}</strong>
      <p>${st.lowAvg && st.goodAvg ? `睡眠<6.5h 时均痛 ${st.lowAvg} vs 充足睡眠 ${st.goodAvg}` : '记录含睡眠时长后将自动对比睡眠与疼痛'}</p>
    </div>`;

  // 双曲线 SVG 图
  const data = st.sortedAsc.slice(-diaryRange);
  const w = 680, h = 180, padL = 32, padR = 18, padT = 18, padB = 28;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  if (!data.length) {
    svg.innerHTML = `<text x="${w / 2}" y="${h / 2}" text-anchor="middle" font-size="13" fill="var(--text-light)">添加第一条疼痛日记后，这里将自动绘制疼痛与情绪双曲线</text>`;
    return;
  }

  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const step = data.length > 1 ? plotW / (data.length - 1) : 0;
  const yOf = v => padT + plotH - (Math.max(0, Math.min(10, v)) / 10) * plotH;

  const painPts = data.map((e, i) => [data.length > 1 ? padL + i * step : w / 2, yOf(e.pain)]);
  const moodPts = data.map((e, i) => [data.length > 1 ? padL + i * step : w / 2, yOf(e.mood ?? 5)]);

  const toPath = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const areaPath = data.length > 1
    ? `${toPath(painPts)} L ${painPts[painPts.length - 1][0].toFixed(1)} ${padT + plotH} L ${painPts[0][0].toFixed(1)} ${padT + plotH} Z`
    : '';

  svg.innerHTML = `
    ${[0, 5, 10].map(v => `
      <line x1="${padL}" y1="${yOf(v).toFixed(1)}" x2="${w - padR}" y2="${yOf(v).toFixed(1)}" stroke="var(--border)" stroke-dasharray="${v === 0 ? '' : '3 4'}" />
      <text x="${padL - 8}" y="${(yOf(v) + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="var(--text-light)">${v}</text>
    `).join('')}
    ${areaPath ? `<path d="${areaPath}" fill="var(--primary)" opacity="0.08" />` : ''}
    ${data.length > 1 ? `<path d="${toPath(moodPts)}" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-dasharray="5 4" opacity="0.85" />` : ''}
    ${data.length > 1 ? `<path d="${toPath(painPts)}" fill="none" stroke="var(--primary)" stroke-width="2.4" />` : ''}
    ${data.map((e, i) => {
      const [px, py] = painPts[i];
      const showLabel = data.length <= 10 || i === 0 || i === data.length - 1 || i % Math.ceil(data.length / 6) === 0;
      return `
        ${e.medicine ? `<rect x="${(px - 3).toFixed(1)}" y="${padT + plotH + 3}" width="6" height="5" rx="1.5" fill="var(--gold)"><title>${e.date} 用药: ${escapeHtml(e.medicine)}</title></rect>` : ''}
        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4" fill="${painColor(e.pain)}" stroke="var(--surface)" stroke-width="1.5">
          <title>${e.date} | 疼痛 ${e.pain}/10 | 情绪 ${e.mood ?? '-'}/10${e.medicine ? ' | 用药: ' + e.medicine : ''}</title>
        </circle>
        ${showLabel ? `<text x="${px.toFixed(1)}" y="${h - 4}" text-anchor="middle" font-size="10" fill="var(--text-light)">${e.date.slice(5)}</text>` : ''}`;
    }).join('')}
  `;
}

function exportDiary() {
  if (!diaryEntries.length) return showToast('还没有可导出的日记数据');
  const header = '日期,疼痛强度(0-10),部位,诱因,用药,睡眠(小时),情绪(0-10),今日小胜利';
  const clean = s => String(s || '').replace(/,/g, '，').replace(/\n/g, ' ');
  const rows = diaryEntries.map(e => [
    e.date, e.pain, clean((e.sites || []).join('、')), clean(e.triggers),
    clean(e.medicine), e.sleep ?? '', e.mood ?? '', clean(e.win)
  ].join(','));
  downloadBlob('\uFEFF' + [header, ...rows].join('\n'), 'text/csv;charset=utf-8', '疼痛日记_' + new Date().toISOString().slice(0, 10) + '.csv');
}

/* ---- 2. 思维记录表（CBT） ---- */
async function addThoughtRecord() {
  const g = id => document.getElementById(id).value.trim();
  const record = {
    id: Date.now(),
    date: new Date().toLocaleDateString('zh-CN'),
    distortions: [...selectedDistortions],
    situation: g('trSituation'),
    thought: g('trThought'),
    emotion: g('trEmotion'),
    before: parseInt(document.getElementById('trIntensityBefore').value, 10),
    after: parseInt(document.getElementById('trIntensityAfter').value, 10),
    evidence: g('trEvidence'),
    alternative: g('trAlternative'),
    result: g('trResult')
  };
  if (!record.situation || !record.thought) return showToast('请至少填写「情境」和「自动想法」');

  thoughtRecords.unshift(record);
  await window.myAPI.saveThoughtRecords(JSON.stringify(thoughtRecords));
  ['trSituation', 'trThought', 'trEmotion', 'trEvidence', 'trAlternative', 'trResult'].forEach(id => { document.getElementById(id).value = ''; });
  selectedDistortions.clear();
  document.querySelectorAll('#distortionChips .tag-chip').forEach(c => c.classList.remove('selected'));
  renderThoughtRecords();
  showToast('思维记录已保存 ✓');
}

async function deleteThoughtRecord(id) {
  thoughtRecords = thoughtRecords.filter(r => r.id !== id);
  await window.myAPI.saveThoughtRecords(JSON.stringify(thoughtRecords));
  renderThoughtRecords();
  showToast('已删除该条思维记录');
}

function renderThoughtRecords() {
  const wrap = document.getElementById('thoughtRecords');
  if (!wrap) return;
  if (!thoughtRecords.length) {
    wrap.innerHTML = '<p style="color:var(--text-light);font-size:0.9rem">还没有思维记录。当某个念头让你格外焦虑或绝望时，试着把它写下来检验一番。</p>';
    return;
  }
  wrap.innerHTML = thoughtRecords.map(r => `
    <div class="thought-card">
      <div class="thought-head">
        <div>
          <b>${escapeHtml(r.date || new Date(r.id).toLocaleDateString('zh-CN'))}</b>
          ${typeof r.before === 'number' && typeof r.after === 'number'
            ? `<span class="thought-shift">情绪强度 ${r.before}% → ${r.after}%</span>` : ''}
        </div>
        <button class="btn-icon" onclick="deleteThoughtRecord(${r.id})">✕</button>
      </div>
      ${r.distortions && r.distortions.length ? `<div style="margin-bottom:6px">${r.distortions.map(d => `<span class="mini-tag">${escapeHtml(d)}</span>`).join('')}</div>` : ''}
      <p><b>情境：</b>${escapeHtml(r.situation)}</p>
      <p><b>自动想法：</b>${escapeHtml(r.thought)}</p>
      ${r.emotion ? `<p><b>情绪：</b>${escapeHtml(r.emotion)}</p>` : ''}
      ${r.evidence ? `<p><b>证据检验：</b>${escapeHtml(r.evidence)}</p>` : ''}
      ${r.alternative ? `<p><b>更平衡的想法：</b>${escapeHtml(r.alternative)}</p>` : ''}
      ${r.result ? `<p><b>身体/感受变化：</b>${escapeHtml(r.result)}</p>` : ''}
    </div>`).join('');
}

/* ---- 3. 八周 CBT × 正念伴行计划 ---- */
function renderPlanGrid() {
  const wrap = document.getElementById('planGrid');
  const pill = document.getElementById('planProgressPill');
  if (!wrap) return;

  const total = EIGHT_WEEK_PLAN.reduce((s, w) => s + w.tasks.length, 0);
  const done = Object.values(userProgress.planTasks).filter(Boolean).length;
  if (pill) pill.textContent = `已完成 ${done} / ${total} 项（${Math.round((done / total) * 100)}%）`;

  wrap.innerHTML = EIGHT_WEEK_PLAN.map(w => {
    const wDone = w.tasks.filter(t => userProgress.planTasks[t.id]).length;
    const allDone = wDone === w.tasks.length;
    return `
      <div class="plan-week ${allDone ? 'done' : ''}">
        <div class="plan-week-head">
          <b>${w.title}</b>
          <span>${wDone} / ${w.tasks.length}</span>
        </div>
        <div class="plan-week-goal">${w.goal}</div>
        ${w.tasks.map(t => {
          const checked = !!userProgress.planTasks[t.id];
          return `
            <label class="plan-task ${checked ? 'checked' : ''}">
              <input type="checkbox" ${checked ? 'checked' : ''} onchange="togglePlanTask('${t.id}', this.checked)">
              <span>${t.text}</span>
            </label>`;
        }).join('')}
      </div>`;
  }).join('');
}

async function togglePlanTask(taskId, checked) {
  userProgress.planTasks[taskId] = checked;
  await saveUserProgress();
  renderPlanGrid();
  renderHomeDashboard();
}

/* ---- 4. 正念练习计时器（升级版） ---- */
const timer = { total: 600, left: 600, running: false, id: null, phase: '准备好了再开始' };
const TIMER_TIPS = {
  '安顿下来': '允许身体沉在椅子或床上，轻轻放松下巴、眉心和双肩。',
  '正念呼吸': '把注意力像羽毛一样轻放在呼吸的进出上，走神了就温柔带回来。',
  '身体扫描': '从脚底到头顶依次扫过身体，去感受温暖、沉重或发紧的地方。',
  '观察疼痛': '如果此刻有痛感，不必推开它——像观察天气一样留意它的形状与起伏。',
  '回到当下': '听听周围的声音，轻轻动动手指和脚趾，带着这份平稳回到生活里。'
};

function setTimerPreset(mins) {
  document.getElementById('timerMinutes').value = mins;
  document.querySelectorAll('.timer-presets .chip-btn').forEach(b => b.classList.toggle('active', b.textContent.startsWith(mins + ' ')));
  timerReset();
}

function timerStart() {
  if (timer.running) return;
  const mins = Math.max(1, parseInt(document.getElementById('timerMinutes').value, 10) || 10);
  if (timer.left <= 0 || timer.total !== mins * 60) {
    timer.total = mins * 60;
    timer.left = timer.total;
  }
  timer.running = true;
  timer.phase = '安顿下来';
  document.getElementById('timerAura')?.classList.add('breathing');
  updateTimerUI();
  playChime(false);

  timer.id = setInterval(() => {
    timer.left--;
    const elapsed = timer.total - timer.left;
    timer.phase = elapsed < 30 ? '安顿下来'
      : (elapsed < timer.total * 0.25 ? '正念呼吸'
        : (elapsed < timer.total * 0.6 ? '身体扫描'
          : (elapsed < timer.total * 0.9 ? '观察疼痛' : '回到当下')));
    updateTimerUI();
    if (timer.left === Math.floor(timer.total / 3) || timer.left === Math.floor(timer.total * 2 / 3)) playChime(false);
    if (timer.left <= 0) {
      clearInterval(timer.id);
      timer.running = false;
      timer.phase = '练习完成';
      document.getElementById('timerAura')?.classList.remove('breathing');
      playChime(true);
      updateTimerUI();
      showToast('正念练习完成，辛苦了');
    }
  }, 1000);
}

function timerPause() {
  if (!timer.running) return;
  clearInterval(timer.id);
  timer.running = false;
  timer.phase = '已暂停';
  document.getElementById('timerAura')?.classList.remove('breathing');
  updateTimerUI();
}

function timerReset() {
  clearInterval(timer.id);
  timer.running = false;
  const mins = Math.max(1, parseInt(document.getElementById('timerMinutes')?.value, 10) || 10);
  timer.total = mins * 60;
  timer.left = timer.total;
  timer.phase = '准备好了再开始';
  document.getElementById('timerAura')?.classList.remove('breathing');
  updateTimerUI();
}

function updateTimerUI() {
  const t = document.getElementById('timerDisplay');
  const p = document.getElementById('timerPhase');
  const ring = document.getElementById('timerRing');
  const tip = document.getElementById('timerGuideTip');
  if (!t) return;
  const m = Math.floor(Math.abs(timer.left) / 60), s = Math.abs(timer.left) % 60;
  t.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  p.textContent = timer.phase;
  if (tip && TIMER_TIPS[timer.phase]) tip.textContent = TIMER_TIPS[timer.phase];
  const pct = timer.total ? (timer.total - timer.left) / timer.total : 0;
  const C = 2 * Math.PI * 98;
  ring.style.strokeDashoffset = C * (1 - pct);
}

function playChime(long) {
  const enabled = document.getElementById('timerSound');
  if (enabled && !enabled.checked) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = long ? 432 : 528;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (long ? 3.2 : 1.4));
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + (long ? 3.2 : 1.4));
  } catch (e) { /* ignore autoplay restriction */ }
}

/* ---- 5. 睡眠效率测试 ---- */
function calcSleep() {
  const t1 = document.getElementById('sleepTime').value;
  const t2 = document.getElementById('wakeTime').value;
  const fall = parseFloat(document.getElementById('sleepFall').value) || 0;
  const awake = parseFloat(document.getElementById('sleepAwake').value) || 0;
  const result = document.getElementById('sleepResult');
  if (!t1 || !t2) { result.innerHTML = '<p style="margin-top:12px">请填写上床和起床时间。</p>'; return; }
  const [h1, m1] = t1.split(':').map(Number);
  const [h2, m2] = t2.split(':').map(Number);
  let bed = (h2 * 60 + m2) - (h1 * 60 + m1);
  if (bed <= 0) bed += 24 * 60;
  const sleepMin = Math.max(0, bed - fall - awake);
  const eff = bed > 0 ? Math.round((sleepMin / bed) * 100) : 0;
  let advice = eff >= 85
    ? '睡眠效率良好（≥85%）。继续固定早晨起床时间，这是稳定痛觉阈值最省力的锚点。'
    : (eff >= 75
      ? '睡眠效率略低。试试 CBT-I 刺激控制法：困了再上床、躺 20 分钟没睡着就起床做点无聊的暗光活动、固定每天起床时间。'
      : '睡眠效率明显偏低，失眠与慢性疼痛会双向放大。建议精读《运动与作息》睡眠节，必要时到睡眠门诊/心理科评估。');
  result.innerHTML = `
    <div class="sleep-metrics">
      <div class="metric"><div class="metric-num">${Math.floor(bed / 60)}<span>时${bed % 60}分</span></div><div class="metric-label">在床时间</div></div>
      <div class="metric"><div class="metric-num">${Math.floor(sleepMin / 60)}<span>时${sleepMin % 60}分</span></div><div class="metric-label">估计睡眠</div></div>
      <div class="metric"><div class="metric-num">${eff}<span>%</span></div><div class="metric-label">睡眠效率</div></div>
    </div>
    <div class="callout callout-info" style="margin-top:14px"><p style="margin:0">${advice}</p></div>`;
}

/* ---- 6. 一键就诊沟通单 ---- */
function buildDoctorReportData() {
  const st = computeDiaryStats();
  const latestBy = id => (assessRecords || []).find(r => r.formId === id) || null;
  const bpi = latestBy('pain');
  const phq = latestBy('phq9');
  const gad = latestBy('gad7');
  const goal = (document.getElementById('repGoal')?.value || '').trim();
  const history = (document.getElementById('repHistory')?.value || '').trim();
  return { st, bpi, phq, gad, goal, history, today: new Date().toLocaleDateString('zh-CN') };
}

function renderDoctorReport() {
  const sheet = document.getElementById('doctorReportSheet');
  if (!sheet) return;
  const { st, bpi, phq, gad, goal, history, today } = buildDoctorReportData();

  sheet.innerHTML = `
    <div class="report-header">
      <h4>慢性疼痛 / 头痛 就诊沟通摘要</h4>
      <span style="font-size:0.84rem;color:var(--text-light)">生成日期：${today}</span>
    </div>

    <div class="report-section">
      <h5>一、近 30 条疼痛日记统计</h5>
      <div class="report-kv">
        <div class="report-box"><small>记录条数</small><b>${st.last30.length} 天</b></div>
        <div class="report-box"><small>平均 / 峰值疼痛</small><b>${st.last30.length ? `${st.avgPain.toFixed(1)} / ${st.maxPain} 分` : '暂无日记'}</b></div>
        <div class="report-box"><small>本月急性止痛药天数</small><b style="${st.medDays > 10 ? 'color:var(--danger)' : ''}">${st.medDays} 天${st.medDays > 10 ? '（偏高）' : ''}</b></div>
        <div class="report-box"><small>高频诱因</small><b>${st.topTriggers.length ? st.topTriggers.map(x => x[0]).join('、') : '未标注'}</b></div>
      </div>
    </div>

    <div class="report-section">
      <h5>二、最近一次标准化自评量表</h5>
      <table class="data-table">
        <thead><tr><th>量表</th><th>结果</th><th>等级</th><th>日期</th></tr></thead>
        <tbody>
          <tr><td>简明疼痛量表 (BPI)</td><td>${bpi ? escapeHtml(bpi.scoreText) : '未填写'}</td><td>${bpi ? escapeHtml(bpi.level) : '—'}</td><td>${bpi ? new Date(bpi.ts).toLocaleDateString('zh-CN') : '—'}</td></tr>
          <tr><td>抑郁筛查 (PHQ-9)</td><td>${phq ? escapeHtml(phq.scoreText) : '未填写'}</td><td>${phq ? escapeHtml(phq.level) : '—'}</td><td>${phq ? new Date(phq.ts).toLocaleDateString('zh-CN') : '—'}</td></tr>
          <tr><td>焦虑筛查 (GAD-7)</td><td>${gad ? escapeHtml(gad.scoreText) : '未填写'}</td><td>${gad ? escapeHtml(gad.level) : '—'}</td><td>${gad ? new Date(gad.ts).toLocaleDateString('zh-CN') : '—'}</td></tr>
        </tbody>
      </table>
    </div>

    ${history ? `<div class="report-section"><h5>三、既往检查与规律用药</h5><p style="white-space:pre-line;font-size:0.92rem">${escapeHtml(history)}</p></div>` : ''}
    ${goal ? `<div class="report-section"><h5>本次最希望与医生讨论的问题</h5><p style="white-space:pre-line;font-size:0.92rem">${escapeHtml(goal)}</p></div>` : ''}

    <p style="margin-top:18px;font-size:0.78rem;color:var(--text-light);border-top:1px dashed var(--border);padding-top:10px">
      注：本摘要由患者使用「慢性疼痛自助站」根据个人本地记录自动汇总，仅作就诊沟通辅助参考。
    </p>`;
}

async function copyDoctorReport() {
  const { st, bpi, phq, gad, goal, history, today } = buildDoctorReportData();
  const text = [
    `【慢性疼痛就诊沟通摘要 · ${today}】`,
    `1. 疼痛日记（近 ${st.last30.length} 条）：平均疼痛 ${st.last30.length ? st.avgPain.toFixed(1) : '无'}/10，峰值 ${st.last30.length ? st.maxPain : '无'}/10；本月急性用药 ${st.medDays} 天；常见诱因：${st.topTriggers.map(x => x[0]).join('、') || '无'}。`,
    `2. 最近自评量表：`,
    `   - BPI 疼痛：${bpi ? bpi.scoreText + '（' + bpi.level + '）' : '未测'}`,
    `   - PHQ-9 抑郁：${phq ? phq.scoreText + '（' + phq.level + '）' : '未测'}`,
    `   - GAD-7 焦虑：${gad ? gad.scoreText + '（' + gad.level + '）' : '未测'}`,
    history ? `3. 既往检查与用药：${history}` : '',
    goal ? `4. 本次想问医生的问题：${goal}` : ''
  ].filter(Boolean).join('\n');

  try {
    await navigator.clipboard.writeText(text);
    showToast('已复制就诊摘要文本，可直接粘贴发送 ✓');
  } catch (e) {
    showToast('浏览器限制剪贴板，请直接点击「打印 / 存为 PDF」');
  }
}

/* ---------------- 全量备份与恢复 (JSON) ---------------- */
function downloadBlob(content, mime, filename) {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

function exportAllBackup() {
  const payload = {
    version: '2.0',
    exportedAt: new Date().toISOString(),
    diary: diaryEntries,
    thoughts: thoughtRecords,
    assessments: assessRecords || [],
    progress: userProgress
  };
  downloadBlob(JSON.stringify(payload, null, 2), 'application/json;charset=utf-8', '慢性疼痛自助站_备份_' + new Date().toISOString().slice(0, 10) + '.json');
  showToast('已导出全量 JSON 备份 ✓');
}

function triggerImportBackup() {
  document.getElementById('backupFileInput')?.click();
}

async function importAllBackup(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (Array.isArray(data.diary)) {
      diaryEntries = data.diary;
      await window.myAPI.saveDiary(JSON.stringify(diaryEntries));
    }
    if (Array.isArray(data.thoughts)) {
      thoughtRecords = data.thoughts;
      await window.myAPI.saveThoughtRecords(JSON.stringify(thoughtRecords));
    }
    if (Array.isArray(data.assessments)) {
      assessRecords = data.assessments;
      await window.myAPI.saveAssessments(JSON.stringify(assessRecords));
    }
    if (data.progress && typeof data.progress === 'object') {
      userProgress = {
        readArticles: Array.isArray(data.progress.readArticles) ? data.progress.readArticles : [],
        planTasks: data.progress.planTasks || {}
      };
      await saveUserProgress();
    }
    initTools();
    renderHomeDashboard();
    showToast('备份已成功恢复 ✓');
  } catch (e) {
    showToast('备份文件格式无法识别，请确认是本站导出的 JSON');
  } finally {
    input.value = '';
  }
}

/* ---------------- 应用启动 ---------------- */
(async function boot() {
  initComfort();
  await loadAllLocalState();
  renderExperienceList();
  renderBooks();

  const hash = location.hash.slice(1);
  if (hash) {
    const [page, ...rest] = hash.split('/');
    const id = rest.length ? decodeURIComponent(rest.join('/')) : null;
    if (PAGES.includes(page)) {
      openPage(page, id);
      return;
    }
  }
  openPage('home');
})();
