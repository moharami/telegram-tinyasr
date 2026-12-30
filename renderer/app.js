const I18N = {
  en: {
    subtitle: 'Offline Speech-to-Text · ~34 MB models · 75 languages',
    uiToggle: 'فارسی',
    modelLang: 'Language / Model Pack',
    accuracy: 'Accuracy',
    accurate: 'High Accuracy (Beam 4)',
    fast: 'Fast (Beam 1)',
    context: 'Custom names / keywords (optional)',
    contextPh: 'e.g. Delaram, Amir, technical terms...',
    autoSave: 'Auto-save next to file:',
    sameDir: 'Same folder as audio',
    customDir: 'Custom folder...',
    chooseDir: 'Choose Folder',
    dropTitle: 'Drop audio / video files or folders here',
    dropHint: 'Supports .ogg, .mp3, .m4a, .wav, .mp4, .aac, .opus, .flac',
    addFiles: 'Add Files',
    addFolder: 'Add Folder',
    runAll: 'Transcribe All',
    clear: 'Clear',
    emptyTitle: 'Ready for Offline Transcription',
    emptyDesc: 'Add Telegram voice messages, recordings, or video files. Models (~34 MB) download once and run 100% locally on your Mac or Windows PC.',
    copy: 'Copy',
    copied: 'Copied!',
    saveDocx: 'Save .docx',
    saveTxt: 'Save .txt',
    saveSrt: 'Save .srt',
    revealSrc: 'Show Source',
    tabText: 'Clean Text',
    tabSegments: 'Timestamps',
    pending: 'Pending',
    decoding: 'Decoding audio...',
    transcribing: 'Transcribing',
    done: 'Done',
    failed: 'Error',
    noSpeech: '(No speech detected)',
    downloading: 'Downloading',
    showInFolder: 'Open Folder',
    filesLabel: (n) => `${n} file(s)`,
  },
  fa: {
    subtitle: 'تبدیل آفلاین صدا به متن · مدل‌های ~۳۴ مگابایتی · ۷۵ زبان',
    uiToggle: 'English',
    modelLang: 'زبان / بسته‌ی مدل',
    accuracy: 'دقت تبدیل',
    accurate: 'دقت بالا (Beam 4)',
    fast: 'سریع (Beam 1)',
    context: 'اسامی خاص / کلیدواژه‌ها (اختیاری)',
    contextPh: 'مثلاً: علی، سارا، اصطلاحات تخصصی...',
    autoSave: 'ذخیره خودکار کنار فایل:',
    sameDir: 'در همان پوشه‌ی فایل صوتی',
    customDir: 'پوشه‌ی دلخواه...',
    chooseDir: 'انتخاب پوشه',
    dropTitle: 'فایل‌های صوتی/ویدیویی یا پوشه را اینجا رها کنید',
    dropHint: 'پشتیبانی از .ogg، .mp3، .m4a، .wav، .mp4، .aac، .opus، .flac',
    addFiles: 'انتخاب فایل',
    addFolder: 'انتخاب پوشه',
    runAll: 'تبدیل همه',
    clear: 'پاک کردن',
    emptyTitle: 'آماده برای تبدیل آفلاین صدا به متن',
    emptyDesc: 'ویس‌های تلگرام یا فایل‌های صوتی و ویدیویی را اضافه کنید. مدل (~۳۴ مگابایت) فقط یک بار دانلود می‌شود و کاملاً آفلاین روی مک یا ویندوز اجرا می‌شود.',
    copy: 'کپی متن',
    copied: 'کپی شد!',
    saveDocx: 'ذخیره Word',
    saveTxt: 'ذخیره .txt',
    saveSrt: 'ذخیره .srt',
    revealSrc: 'نمایش فایل',
    tabText: 'متن یکپارچه',
    tabSegments: 'زمان‌بندی‌ها',
    pending: 'در صف',
    decoding: 'در حال آماده‌سازی صدا...',
    transcribing: 'در حال تبدیل',
    done: 'انجام شد',
    failed: 'خطا',
    noSpeech: '(گفتاری تشخیص داده نشد)',
    downloading: 'در حال دانلود',
    showInFolder: 'نمایش در پوشه',
    filesLabel: (n) => `${n} فایل`,
  },
};

const state = {
  uiLang: 'fa',
  catalog: [],
  items: [],
  selectedId: null,
  running: false,
  customOutputDir: null,
  activeTab: 'text',
};

const $ = (id) => document.getElementById(id);

function t(key, ...args) {
  const v = I18N[state.uiLang][key];
  return typeof v === 'function' ? v(...args) : v;
}

function applyUiLanguage() {
  document.documentElement.lang = state.uiLang;
  document.documentElement.dir = state.uiLang === 'fa' ? 'rtl' : 'ltr';
  $('subtitle').textContent = t('subtitle');
  $('uiLangBtn').textContent = t('uiToggle');
  $('lblModelLang').textContent = t('modelLang');
  $('lblAccuracy').textContent = t('accuracy');
  $('optAccurate').textContent = t('accurate');
  $('optFast').textContent = t('fast');
  $('lblContext').textContent = t('context');
  $('contextInput').placeholder = t('contextPh');
  $('lblAutoSave').textContent = t('autoSave');
  $('optSameDir').textContent = t('sameDir');
  $('optCustomDir').textContent = t('customDir');
  $('pickDirBtn').textContent = state.customOutputDir || t('chooseDir');
  $('dropTitle').textContent = t('dropTitle');
  $('dropHint').textContent = t('dropHint');
  $('addFilesBtn').textContent = t('addFiles');
  $('addFolderBtn').textContent = t('addFolder');
  $('runAllBtn').textContent = t('runAll');
  $('clearBtn').textContent = t('clear');
  $('emptyTitle').textContent = t('emptyTitle');
  $('emptyDesc').textContent = t('emptyDesc');
  $('copyBtn').textContent = t('copy');
  $('saveDocxBtn').textContent = t('saveDocx');
  $('saveTxtBtn').textContent = t('saveTxt');
  $('saveSrtBtn').textContent = t('saveSrt');
  $('revealSrcBtn').textContent = t('revealSrc');
  $('tabText').textContent = t('tabText');
  $('tabSegments').textContent = t('tabSegments');
  renderQueue();
  renderViewer();
}

function renderCatalog() {
  const prev = $('langSelect').value || 'fa';
  $('langSelect').replaceChildren();
  for (const item of state.catalog) {
    const opt = document.createElement('option');
    opt.value = item.code;
    opt.dataset.pack = item.pack;
    opt.textContent = `${item.downloaded ? '✓ ' : '↓ '}${item.name} (${item.sizeMB} MB)`;
    $('langSelect').appendChild(opt);
  }
  $('langSelect').value = prev;
}

function addMediaEntries(entries) {
  let added = false;
  for (const f of entries) {
    if (state.items.some((x) => x.path === f.path)) continue;
    const item = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      ...f,
      status: 'pending',
      progress: 0,
      error: null,
      result: null,
      exports: [],
    };
    state.items.push(item);
    if (!state.selectedId) state.selectedId = item.id;
    added = true;
  }
  if (added) {
    renderQueue();
    renderViewer();
  }
}

function fmtSize(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function fmtClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function renderQueue() {
  $('queueCount').textContent = t('filesLabel', state.items.length);
  $('runAllBtn').disabled = state.running || !state.items.some((x) => x.status === 'pending' || x.status === 'error');
  $('clearBtn').disabled = state.running || state.items.length === 0;

  const ul = $('queueList');
  ul.replaceChildren();
  for (const item of state.items) {
    const li = document.createElement('li');
    li.className = `queue-item${item.id === state.selectedId ? ' active' : ''}`;
    li.onclick = () => {
      state.selectedId = item.id;
      renderQueue();
      renderViewer();
    };

    const top = document.createElement('div');
    top.className = 'q-top';
    const name = document.createElement('span');
    name.className = 'q-name';
    name.textContent = item.name;

    const status = document.createElement('span');
    status.className = `q-status ${item.status === 'done' ? 'done' : item.status === 'error' ? 'err' : item.status === 'running' ? 'run' : ''}`;
    if (item.status === 'pending') status.textContent = t('pending');
    else if (item.status === 'decoding') status.textContent = t('decoding');
    else if (item.status === 'running') status.textContent = `${t('transcribing')} ${Math.round(item.progress * 100)}%`;
    else if (item.status === 'done') status.textContent = `${t('done')} (${item.result.rtf.toFixed(1)}×)`;
    else status.textContent = t('failed');

    top.append(name, status);

    const sub = document.createElement('div');
    sub.className = 'q-sub';
    const sz = document.createElement('span');
    sz.textContent = item.result ? `${fmtClock(item.result.durationSec)} · ${fmtSize(item.size)}` : fmtSize(item.size);
    sub.appendChild(sz);

    if (item.exports.length) {
      const ex = document.createElement('div');
      ex.className = 'q-exports';
      for (const exp of item.exports) {
        const b = document.createElement('button');
        b.className = 'chip-btn';
        b.type = 'button';
        b.textContent = `.${exp.format} ↗`;
        b.title = exp.path;
        b.onclick = (e) => {
          e.stopPropagation();
          window.tinyasrApi.showInFolder(exp.path);
        };
        ex.appendChild(b);
      }
      sub.appendChild(ex);
    }

    li.append(top, sub);
    if (item.error) {
      const err = document.createElement('div');
      err.className = 'q-status err';
      err.textContent = item.error;
      li.appendChild(err);
    }
    ul.appendChild(li);
  }
}

function renderViewer() {
  const item = state.items.find((x) => x.id === state.selectedId);
  if (!item) {
    $('emptyViewer').classList.remove('hidden');
    $('activeViewer').classList.add('hidden');
    return;
  }
  $('emptyViewer').classList.add('hidden');
  $('activeViewer').classList.remove('hidden');
  $('viewFileName').textContent = item.name;
  $('viewMeta').textContent = item.result
    ? `${fmtClock(item.result.durationSec)} · ${item.result.words.length} words · ${item.result.elapsedSec.toFixed(2)}s`
    : item.path;

  const fileUrl = `file://${encodeURI(item.path.replace(/\\/g, '/'))}`;
  if ($('audioPlayer').dataset.src !== fileUrl) {
    $('audioPlayer').dataset.src = fileUrl;
    $('audioPlayer').src = fileUrl;
  }

  const hasResult = Boolean(item.result);
  $('copyBtn').disabled = !hasResult;
  $('saveDocxBtn').disabled = !hasResult;
  $('saveTxtBtn').disabled = !hasResult;
  $('saveSrtBtn').disabled = !hasResult;

  if (state.activeTab === 'text') {
    $('transcriptText').classList.remove('hidden');
    $('segmentsList').classList.add('hidden');
    $('transcriptText').value = hasResult ? (item.result.text || t('noSpeech')) : '';
  } else {
    $('transcriptText').classList.add('hidden');
    $('segmentsList').classList.remove('hidden');
    const segBox = $('segmentsList');
    segBox.replaceChildren();
    if (hasResult) {
      for (const seg of item.result.segments) {
        const row = document.createElement('div');
        row.className = 'seg-row';
        const btn = document.createElement('button');
        btn.className = 'seg-time';
        btn.type = 'button';
        btn.textContent = fmtClock(seg.start);
        btn.onclick = () => {
          const a = $('audioPlayer');
          a.currentTime = seg.start;
          a.play().catch(() => {});
        };
        const span = document.createElement('span');
        span.textContent = seg.text;
        row.append(btn, span);
        segBox.appendChild(row);
      }
    }
  }
}

async function decodeTo16kMono(filePath) {
  try {
    const ab = await window.tinyasrApi.readFileBytes(filePath);
    const ctx = new AudioContext();
    let decoded;
    try {
      decoded = await ctx.decodeAudioData(ab);
    } finally {
      await ctx.close();
    }
    const targetLen = Math.max(1, Math.ceil(decoded.duration * 16000));
    const offline = new OfflineAudioContext(1, targetLen, 16000);
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.connect(offline.destination);
    src.start(0);
    const rendered = await offline.startRendering();
    const ch = rendered.getChannelData(0);
    const copy = new Float32Array(ch.length);
    copy.set(ch);
    return copy.buffer;
  } catch {
    return window.tinyasrApi.decodeWithFfmpeg(filePath);
  }
}

function selectedExportFormats() {
  const fmts = [];
  if ($('chkTxt').checked) fmts.push('txt');
  if ($('chkDocx').checked) fmts.push('docx');
  if ($('chkSrt').checked) fmts.push('srt');
  if ($('chkJson').checked) fmts.push('json');
  return fmts;
}

async function saveFormatsForItem(item, formats) {
  const customDir = $('saveModeSelect').value === 'custom' ? state.customOutputDir : null;
  for (const format of formats) {
    const outPath = await window.tinyasrApi.saveExport({
      sourcePath: item.path,
      format,
      result: item.result,
      customDir,
    });
    const idx = item.exports.findIndex((e) => e.format === format);
    if (idx >= 0) item.exports[idx] = { format, path: outPath };
    else item.exports.push({ format, path: outPath });
  }
}

async function runQueue() {
  if (state.running) return;
  state.running = true;
  renderQueue();

  const selOpt = $('langSelect').selectedOptions[0];
  const lang = selOpt.value;
  const pack = selOpt.dataset.pack;
  const beam = Number($('beamSelect').value) || 4;
  const ctxTitle = $('contextInput').value.trim();

  try {
    const ensured = await window.tinyasrApi.ensureModel(pack);
    state.catalog = ensured.catalog;
    renderCatalog();
  } finally {
    $('downloadBanner').classList.add('hidden');
  }

  for (const item of state.items) {
    if (item.status !== 'pending' && item.status !== 'error') continue;
    state.selectedId = item.id;
    item.error = null;
    item.status = 'decoding';
    renderQueue();
    renderViewer();

    try {
      const pcmBuffer = await decodeTo16kMono(item.path);
      item.status = 'running';
      item.progress = 0;
      renderQueue();

      const res = await window.tinyasrApi.transcribePcm({
        jobTag: item.id,
        pcmArrayBuffer: pcmBuffer,
        pack,
        lang,
        beam,
        ctxTitle,
        ctxDesc: '',
      });

      item.result = res;
      item.status = 'done';
      item.progress = 1;
      await saveFormatsForItem(item, selectedExportFormats());
    } catch (err) {
      item.status = 'error';
      item.error = err && err.message ? err.message : String(err);
    }
    renderQueue();
    renderViewer();
  }

  state.running = false;
  renderQueue();
}

async function init() {
  const info = await window.tinyasrApi.getAppInfo();
  $('platformBadge').textContent = `${info.platform === 'darwin' ? 'macOS' : info.platform === 'win32' ? 'Windows' : 'Linux'} · ${info.arch}`;
  state.catalog = await window.tinyasrApi.listModels();
  renderCatalog();
  applyUiLanguage();

  window.tinyasrApi.onProgress(({ jobTag, progress }) => {
    const item = state.items.find((x) => x.id === jobTag);
    if (item && item.status === 'running') {
      item.progress = progress;
      renderQueue();
    }
  });

  window.tinyasrApi.onModelDownloadProgress(({ file, percent }) => {
    $('downloadBanner').classList.remove('hidden');
    $('downloadText').textContent = `${t('downloading')} ${file} (${percent}%)`;
    $('downloadBar').style.width = `${percent}%`;
  });

  $('uiLangBtn').onclick = () => {
    state.uiLang = state.uiLang === 'fa' ? 'en' : 'fa';
    applyUiLanguage();
  };

  $('addFilesBtn').onclick = async () => addMediaEntries(await window.tinyasrApi.pickFiles('file'));
  $('addFolderBtn').onclick = async () => addMediaEntries(await window.tinyasrApi.pickFiles('folder'));
  $('runAllBtn').onclick = runQueue;
  $('clearBtn').onclick = () => {
    state.items = [];
    state.selectedId = null;
    renderQueue();
    renderViewer();
  };

  $('saveModeSelect').onchange = () => {
    $('pickDirBtn').classList.toggle('hidden', $('saveModeSelect').value !== 'custom');
  };
  $('pickDirBtn').onclick = async () => {
    const dir = await window.tinyasrApi.pickOutputDir();
    if (dir) {
      state.customOutputDir = dir;
      $('pickDirBtn').textContent = dir;
    }
  };

  document.querySelectorAll('.tab').forEach((tab) => {
    tab.onclick = () => {
      state.activeTab = tab.dataset.tab;
      document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x === tab));
      renderViewer();
    };
  });

  $('transcriptText').oninput = () => {
    const item = state.items.find((x) => x.id === state.selectedId);
    if (item && item.result) {
      item.result.text = $('transcriptText').value;
      item.result.paragraphs = item.result.text.split(/\n\n+/);
    }
  };

  $('copyBtn').onclick = async () => {
    const item = state.items.find((x) => x.id === state.selectedId);
    if (!item || !item.result) return;
    await navigator.clipboard.writeText(item.result.text || '');
    $('copyBtn').textContent = t('copied');
    setTimeout(() => { $('copyBtn').textContent = t('copy'); }, 1200);
  };

  for (const [btnId, fmt] of [['saveDocxBtn', 'docx'], ['saveTxtBtn', 'txt'], ['saveSrtBtn', 'srt']]) {
    $(btnId).onclick = async () => {
      const item = state.items.find((x) => x.id === state.selectedId);
      if (!item || !item.result) return;
      await saveFormatsForItem(item, [fmt]);
      renderQueue();
      const exp = item.exports.find((e) => e.format === fmt);
      if (exp) window.tinyasrApi.showInFolder(exp.path);
    };
  }

  $('revealSrcBtn').onclick = () => {
    const item = state.items.find((x) => x.id === state.selectedId);
    if (item) window.tinyasrApi.showInFolder(item.path);
  };

  const dz = $('dropZone');
  ['dragenter', 'dragover'].forEach((ev) => {
    dz.addEventListener(ev, (e) => {
      e.preventDefault();
      dz.classList.add('dragover');
    });
  });
  ['dragleave', 'drop'].forEach((ev) => {
    dz.addEventListener(ev, (e) => {
      e.preventDefault();
      dz.classList.remove('dragover');
    });
  });
  dz.addEventListener('drop', async (e) => {
    const files = Array.from(e.dataTransfer.files || []);
    const paths = files.map((f) => window.tinyasrApi.getDroppedFilePath(f)).filter(Boolean);
    if (paths.length) {
      addMediaEntries(await window.tinyasrApi.scanFiles(paths));
    }
  });
}

init();
