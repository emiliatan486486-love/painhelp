/* =====================================================================
   前端数据接口（三模式自适应：FastAPI 本地服务器 / 线上纯静态托管 / 单文件离线）
   - 单文件离线版：读内嵌 __FILE_STORE__，个人数据存浏览器 localStorage
   - 线上纯静态版（Cloudflare Pages 等）：读 ./data/content.json（回退 ./data/<file>），
     个人数据纯本地存浏览器 localStorage，零后端依赖、零隐私上传
   - 本地服务器版（start.bat / server.py）：自动探测 /api/health，读写本地 JSON 文件
   ===================================================================== */
(function () {
  const STORE = (typeof window.__FILE_STORE__ === 'object' && window.__FILE_STORE__) || null;
  const IS_STANDALONE = location.protocol === 'file:' || !!STORE;
  const IS_LOCAL_HOST =
    location.hostname === 'localhost' ||
    location.hostname === '127.0.0.1' ||
    location.hostname === '[::1]' ||
    /^(?:192\.168\.|10\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(location.hostname);

  const KEYS = {
    diary: { api: '/api/diary', ls: 'pain-v2-diary' },
    thoughts: { api: '/api/thoughts', ls: 'pain-v2-thoughts' },
    assessments: { api: '/api/assessments', ls: 'pain-v2-assessments' },
    progress: { api: '/api/progress', ls: 'pain-v2-progress' }
  };

  const staticTextCache = Object.create(null);
  let apiAvailablePromise = null;
  let staticBundlePromise = null;

  const api = {
    mode: IS_STANDALONE ? 'standalone' : (IS_LOCAL_HOST ? 'server' : 'static'),
    readDataFile,
    readDiary() { return readStore('diary'); },
    saveDiary(c) { return saveStore('diary', c); },
    readThoughtRecords() { return readStore('thoughts'); },
    saveThoughtRecords(c) { return saveStore('thoughts', c); },
    readAssessments() { return readStore('assessments'); },
    saveAssessments(c) { return saveStore('assessments', c); },
    readProgress() { return readStore('progress'); },
    saveProgress(c) { return saveStore('progress', c); }
  };

  async function detectLocalApi() {
    if (IS_STANDALONE || !IS_LOCAL_HOST) return false;
    if (!apiAvailablePromise) {
      apiAvailablePromise = fetch('/api/health', { cache: 'no-store' })
        .then(res => (res.ok ? res.json() : null))
        .then(data => {
          const ok = !!(data && data.ok && data.runtime === 'python');
          api.mode = ok ? 'server' : 'static';
          return ok;
        })
        .catch(() => {
          api.mode = 'static';
          return false;
        });
    }
    return apiAvailablePromise;
  }

  async function getJSON(url) {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }

  async function postJSON(url, content) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }

  async function loadStaticBundle() {
    if (!staticBundlePromise) {
      staticBundlePromise = fetch('./data/content.json')
        .then(res => (res.ok ? res.json() : null))
        .catch(() => null);
    }
    return staticBundlePromise;
  }

  async function readStaticFile(name) {
    if (Object.prototype.hasOwnProperty.call(staticTextCache, name)) {
      return { ok: true, content: staticTextCache[name] };
    }
    const bundle = await loadStaticBundle();
    if (bundle && Object.prototype.hasOwnProperty.call(bundle, name)) {
      staticTextCache[name] = bundle[name];
      return { ok: true, content: bundle[name] };
    }
    const encodedPath = name.split('/').map(encodeURIComponent).join('/');
    const res = await fetch('./data/' + encodedPath);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const text = await res.text();
    staticTextCache[name] = text;
    return { ok: true, content: text };
  }

  async function readContent(name) {
    if (STORE && Object.prototype.hasOwnProperty.call(STORE, name)) {
      return { ok: true, content: STORE[name] };
    }
    if (await detectLocalApi()) {
      const data = await getJSON('/api/file?name=' + encodeURIComponent(name));
      return { ok: true, content: data.content };
    }
    return readStaticFile(name);
  }

  async function readStore(key) {
    const cfg = KEYS[key];
    if (IS_STANDALONE || !(await detectLocalApi())) {
      return { ok: true, content: localStorage.getItem(cfg.ls) || '' };
    }
    try {
      const data = await getJSON(cfg.api);
      return { ok: true, content: data.content || '' };
    } catch (e) {
      return { ok: true, content: localStorage.getItem(cfg.ls) || '' };
    }
  }

  async function saveStore(key, content) {
    const cfg = KEYS[key];
    localStorage.setItem(cfg.ls, content);
    if (IS_STANDALONE || !(await detectLocalApi())) return { ok: true };
    try {
      await postJSON(cfg.api, content);
    } catch (e) {
      /* 离线回退已写入 localStorage */
    }
    return { ok: true };
  }

  async function readDataFile(name) {
    try {
      return await readContent(name);
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  window.myAPI = api;
})();
