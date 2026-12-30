const { parentPort, workerData } = require('worker_threads');
const fs = require('fs');

const wasmBytes = fs.readFileSync(workerData.wasmPath);
const mod = new WebAssembly.Module(wasmBytes);
const inst = new WebAssembly.Instance(mod, {
  env: { now: () => performance.now() },
});
const x = inst.exports;

const decoder = new TextDecoder();
const encoder = new TextEncoder();

function mem() {
  return new Uint8Array(x.memory.buffer);
}

function str(ptr) {
  if (!ptr) return '';
  const m = mem();
  let end = ptr;
  while (m[end]) end++;
  return decoder.decode(m.subarray(ptr, end));
}

function put(bytes) {
  const ptr = x.tinyasr_alloc(bytes.length);
  mem().set(bytes, ptr);
  return [ptr, bytes.length];
}

function cstr(s) {
  return put(encoder.encode(`${s || ''}\0`));
}

function free([ptr, len]) {
  if (ptr) x.tinyasr_dealloc(ptr, len);
}

let loadedPackKey = null;
let loadedModelPtr = 0;

function ensureLoaded({ pack, asrPath, vadPath, paraPath }) {
  const key = `${pack}|${asrPath}|${vadPath}|${paraPath || ''}`;
  if (loadedModelPtr && loadedPackKey === key) return loadedModelPtr;
  if (loadedModelPtr) {
    x.tinyasr_free(loadedModelPtr);
    loadedModelPtr = 0;
    loadedPackKey = null;
  }

  const asrBytes = fs.readFileSync(asrPath);
  const vadBytes = fs.readFileSync(vadPath);
  const a = put(asrBytes);
  const v = put(vadBytes);
  const errPtr = x.tinyasr_alloc(512);
  mem()[errPtr] = 0;

  const m = x.tinyasr_load(a[0], a[1], v[0], v[1], errPtr, 512);
  free(a);
  free(v);
  const errMsg = str(errPtr);
  x.tinyasr_dealloc(errPtr, 512);
  if (!m) {
    throw new Error(errMsg || 'Failed to load TinyASR model');
  }

  if (paraPath && fs.existsSync(paraPath)) {
    const paraBytes = fs.readFileSync(paraPath);
    const pb = put(paraBytes);
    const pe = x.tinyasr_alloc(512);
    mem()[pe] = 0;
    x.tinyasr_set_para(m, pb[0], pb[1], pe, 512);
    free(pb);
    x.tinyasr_dealloc(pe, 512);
  }

  loadedModelPtr = m;
  loadedPackKey = key;
  return m;
}

function buildSegmentsAndText(words) {
  if (!words.length) {
    return { paragraphs: [], segments: [], text: '' };
  }

  // Build paragraph blocks using tinypar newline tokens
  const paragraphs = [];
  let pTokens = [];
  for (const w of words) {
    const raw = w.text || '';
    if (raw === '\n' || raw === '\n\n') {
      if (pTokens.length) {
        paragraphs.push(pTokens.join(' '));
        pTokens = [];
      }
      continue;
    }
    const trimmed = raw.trim();
    if (trimmed) pTokens.push(trimmed);
  }
  if (pTokens.length) paragraphs.push(pTokens.join(' '));

  // Build timed segments for SRT & interactive transcript view
  const segments = [];
  let cur = [];
  let curStart = null;
  let prevEnd = null;
  let sawNl = false;

  const flush = () => {
    if (!cur.length) return;
    const text = cur.join(' ').trim();
    if (text) {
      segments.push({
        start: Math.max(0, curStart),
        end: Math.max(curStart + 0.3, prevEnd ?? curStart + 0.5),
        text,
      });
    }
    cur = [];
    curStart = null;
  };

  for (const w of words) {
    const raw = w.text || '';
    const t = raw.trim();
    if (!t) {
      if (raw.includes('\n')) sawNl = true;
      continue;
    }
    const start = Number(w.start || 0);
    const end = Number(w.end || start);
    if (cur.length) {
      const prev = cur[cur.length - 1];
      const pause = start - (prevEnd ?? start);
      const endPunct = /[.؟?!…]$/.test(prev);
      if (
        sawNl ||
        (endPunct && cur.length >= 3) ||
        (pause >= 1.2 && cur.length >= 4) ||
        (cur.length >= 16 && prev.endsWith('،')) ||
        cur.length >= 22
      ) {
        flush();
      }
    }
    sawNl = false;
    if (curStart === null) curStart = start;
    cur.push(t);
    prevEnd = end;
  }
  flush();

  return {
    paragraphs,
    segments,
    text: paragraphs.join('\n\n'),
  };
}

parentPort.on('message', (job) => {
  const { id, pcmBuffer, lang, beam, ctxTitle, ctxDesc, modelInfo } = job;
  try {
    const t0 = performance.now();
    const m = ensureLoaded(modelInfo);
    const pcm = new Float32Array(pcmBuffer);
    const totalSec = pcm.length / 16000;

    const lPtr = cstr(lang);
    const errPtr = x.tinyasr_alloc(512);
    mem()[errPtr] = 0;
    const f = x.tinyasr_file_new(m, lPtr[0], beam || 4, errPtr, 512);
    free(lPtr);
    const errMsg = str(errPtr);
    x.tinyasr_dealloc(errPtr, 512);
    if (!f) {
      throw new Error(errMsg || `Could not start recognition for lang "${lang}"`);
    }

    if ((ctxTitle && ctxTitle.trim()) || (ctxDesc && ctxDesc.trim())) {
      const ct = cstr(ctxTitle || '');
      const cd = cstr(ctxDesc || '');
      const cc = cstr('');
      x.tinyasr_file_set_context(f, ct[0], cd[0], cc[0], 0);
      free(ct);
      free(cd);
      free(cc);
    }

    const words = [];
    const drain = () => {
      for (let r; (r = x.tinyasr_file_next(f));) {
        const chunkWords = JSON.parse(str(r));
        words.push(...chunkWords);
      }
    };

    const CHUNK = 80000; // 5s at 16kHz
    let lastReport = 0;
    for (let off = 0; off < pcm.length; off += CHUNK) {
      const slice = pcm.subarray(off, Math.min(off + CHUNK, pcm.length));
      const ptr = x.tinyasr_alloc(slice.length * 4);
      new Float32Array(x.memory.buffer, ptr, slice.length).set(slice);
      x.tinyasr_file_push(f, ptr, slice.length);
      x.tinyasr_dealloc(ptr, slice.length * 4);
      drain();

      const now = performance.now();
      if (now - lastReport > 200) {
        const pos = x.tinyasr_file_position(f);
        const pct = totalSec > 0 ? Math.min(0.99, Math.max(off / pcm.length, pos / totalSec)) : 0.5;
        parentPort.postMessage({ type: 'progress', id, progress: pct });
        lastReport = now;
      }
    }

    x.tinyasr_file_finish(f);
    drain();
    x.tinyasr_file_free(f);

    const elapsedSec = (performance.now() - t0) / 1000;
    const { paragraphs, segments, text } = buildSegmentsAndText(words);

    parentPort.postMessage({
      type: 'done',
      id,
      result: {
        words,
        paragraphs,
        segments,
        text,
        durationSec: totalSec,
        elapsedSec,
        rtf: totalSec > 0 ? totalSec / elapsedSec : 0,
      },
    });
  } catch (err) {
    parentPort.postMessage({
      type: 'error',
      id,
      error: err && err.message ? err.message : String(err),
    });
  }
});
