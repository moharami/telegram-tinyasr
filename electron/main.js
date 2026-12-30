const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { Worker } = require('worker_threads');
const { ensurePackReady, getCatalogWithStatus } = require('./models');
const { createDocxBuffer, createSrtText } = require('./docx');

const MEDIA_EXTS = new Set([
  '.ogg', '.oga', '.opus', '.mp3', '.m4a', '.aac', '.wav', '.flac',
  '.mp4', '.mov', '.mkv', '.webm', '.amr', '.wma',
]);

let mainWindow = null;
let asrWorker = null;
const pendingJobs = new Map();
let nextJobId = 1;

function getModelsDir() {
  return path.join(app.getPath('userData'), 'models');
}

function getWasmPath() {
  return path.join(__dirname, '..', 'assets', 'wasm', 'tinyasr-relaxed.wasm');
}

function ensureWorker() {
  if (asrWorker) return asrWorker;
  asrWorker = new Worker(path.join(__dirname, 'asr-worker.js'), {
    workerData: { wasmPath: getWasmPath() },
  });
  asrWorker.on('message', (msg) => {
    const entry = pendingJobs.get(msg.id);
    if (!entry) return;
    if (msg.type === 'progress') {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('asr:progress', {
          jobTag: entry.jobTag,
          progress: msg.progress,
        });
      }
      return;
    }
    pendingJobs.delete(msg.id);
    if (msg.type === 'done') {
      entry.resolve(msg.result);
    } else {
      entry.reject(new Error(msg.error || 'Worker error'));
    }
  });
  asrWorker.on('error', (err) => {
    for (const [, entry] of pendingJobs) {
      entry.reject(err);
    }
    pendingJobs.clear();
    asrWorker = null;
  });
  return asrWorker;
}

function runWorkerJob(payload, transferList, jobTag) {
  const worker = ensureWorker();
  const id = nextJobId++;
  return new Promise((resolve, reject) => {
    pendingJobs.set(id, { resolve, reject, jobTag });
    worker.postMessage({ id, ...payload }, transferList || []);
  });
}

function collectMediaFiles(inputPaths) {
  const found = [];
  const seen = new Set();

  function walk(target) {
    let st;
    try {
      st = fs.statSync(target);
    } catch {
      return;
    }
    if (st.isDirectory()) {
      for (const entry of fs.readdirSync(target)) {
        if (entry.startsWith('.')) continue;
        walk(path.join(target, entry));
      }
    } else if (st.isFile()) {
      const ext = path.extname(target).toLowerCase();
      if (MEDIA_EXTS.has(ext) && !seen.has(target)) {
        seen.add(target);
        found.push({
          path: target,
          name: path.basename(target),
          dir: path.dirname(target),
          size: st.size,
          ext,
        });
      }
    }
  }

  for (const p of inputPaths) walk(p);
  return found;
}

function decodeWithFfmpeg(filePath) {
  return new Promise((resolve, reject) => {
    const proc = spawn('ffmpeg', [
      '-v', 'error',
      '-i', filePath,
      '-ar', '16000',
      '-ac', '1',
      '-f', 'f32le',
      '-',
    ]);
    const chunks = [];
    let errText = '';
    proc.stdout.on('data', (d) => chunks.push(d));
    proc.stderr.on('data', (d) => { errText += d.toString(); });
    proc.on('error', (err) => {
      reject(new Error(`FFmpeg not found (${err.message}). Install ffmpeg for .amr/.wma files.`));
    });
    proc.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(errText.trim() || `FFmpeg exited with code ${code}`));
        return;
      }
      const buf = Buffer.concat(chunks);
      const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
      resolve(ab);
    });
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1120,
    height: 780,
    minWidth: 820,
    minHeight: 600,
    title: 'Telegram TinyASR',
    backgroundColor: '#0f1722',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  mainWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (asrWorker) {
    asrWorker.terminate();
    asrWorker = null;
  }
  if (process.platform !== 'darwin') app.quit();
});

// IPC Handlers
ipcMain.handle('app:info', () => ({
  platform: process.platform,
  arch: process.arch,
  modelsDir: getModelsDir(),
}));

ipcMain.handle('models:list', () => getCatalogWithStatus(getModelsDir()));

ipcMain.handle('models:ensure', async (_ev, packName) => {
  const resolved = await ensurePackReady(getModelsDir(), packName, (progress) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('models:download-progress', progress);
    }
  });
  return {
    resolved,
    catalog: getCatalogWithStatus(getModelsDir()),
  };
});

ipcMain.handle('files:pick', async (_ev, mode) => {
  const properties = mode === 'folder'
    ? ['openDirectory', 'multiSelections']
    : ['openFile', 'multiSelections'];
  const filters = mode === 'folder'
    ? undefined
    : [{
        name: 'Audio & Video',
        extensions: ['ogg', 'oga', 'opus', 'mp3', 'm4a', 'aac', 'wav', 'flac', 'mp4', 'mov', 'mkv', 'webm', 'amr', 'wma'],
      }];
  const res = await dialog.showOpenDialog(mainWindow, { properties, filters });
  if (res.canceled) return [];
  return collectMediaFiles(res.filePaths);
});

ipcMain.handle('files:scan', (_ev, paths) => collectMediaFiles(paths || []));

ipcMain.handle('files:readBytes', (_ev, filePath) => {
  const buf = fs.readFileSync(filePath);
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
});

ipcMain.handle('audio:decodeFfmpeg', async (_ev, filePath) => {
  return decodeWithFfmpeg(filePath);
});

ipcMain.handle('asr:transcribePcm', async (_ev, opts) => {
  const { jobTag, pcmArrayBuffer, pack, lang, beam, ctxTitle, ctxDesc } = opts;
  const modelsDir = getModelsDir();
  const resolved = await ensurePackReady(modelsDir, pack, (progress) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('models:download-progress', progress);
    }
  });

  const modelInfo = {
    pack,
    asrPath: resolved[`${pack}.tzf`],
    vadPath: resolved['silero_vad.onnx'],
    paraPath: resolved['tinypar.tpar'],
  };

  return runWorkerJob(
    {
      pcmBuffer: pcmArrayBuffer,
      lang,
      beam: Number(beam) || 4,
      ctxTitle: ctxTitle || '',
      ctxDesc: ctxDesc || '',
      modelInfo,
    },
    [pcmArrayBuffer],
    jobTag
  );
});

ipcMain.handle('export:save', async (_ev, opts) => {
  const { sourcePath, format, result, customDir } = opts;
  const dir = customDir || path.dirname(sourcePath);
  const base = path.basename(sourcePath, path.extname(sourcePath));
  const outPath = path.join(dir, `${base}.${format}`);

  if (format === 'txt') {
    fs.writeFileSync(outPath, `${result.text || ''}\n`, 'utf8');
  } else if (format === 'docx') {
    const docxBuf = createDocxBuffer(path.basename(sourcePath), result.paragraphs || [result.text || '']);
    fs.writeFileSync(outPath, docxBuf);
  } else if (format === 'srt') {
    const srt = createSrtText(result.segments || []);
    fs.writeFileSync(outPath, srt, 'utf8');
  } else if (format === 'json') {
    fs.writeFileSync(outPath, JSON.stringify({
      file: path.basename(sourcePath),
      durationSec: result.durationSec,
      text: result.text,
      segments: result.segments,
      words: result.words,
    }, null, 2), 'utf8');
  } else {
    throw new Error(`Unsupported format: ${format}`);
  }
  return outPath;
});

ipcMain.handle('files:pickOutputDir', async () => {
  const res = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory', 'createDirectory'],
  });
  if (res.canceled) return null;
  return res.filePaths[0] || null;
});

ipcMain.handle('shell:showInFolder', (_ev, targetPath) => {
  if (targetPath && fs.existsSync(targetPath)) {
    shell.showItemInFolder(targetPath);
    return true;
  }
  return false;
});

ipcMain.handle('shell:openPath', async (_ev, targetPath) => {
  if (targetPath && fs.existsSync(targetPath)) {
    await shell.openPath(targetPath);
    return true;
  }
  return false;
});
