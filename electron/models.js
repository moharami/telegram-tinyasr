const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const https = require('https');
const os = require('os');

const MIRRORS = [
  'https://huggingface.co/TelegramMessenger/TinyASR/resolve/main/models',
  'https://raw.githubusercontent.com/dkaraush/tinyasr/master/models',
];

const SUPPORTED_FILES = [
  { key: 'silero_vad', file: 'silero_vad.onnx', gz: 'silero_vad.onnx.gz', sizeMB: 1.9 },
  { key: 'tinypar', file: 'tinypar.tpar', gz: 'tinypar.tpar.gz', sizeMB: 0.7 },
];

// Official TinyASR packs (38 packs covering 75 languages & scripts)
const LANGUAGE_PACKS = [
  { code: 'fa', pack: 'fa', name: 'Persian (فارسی)', sizeMB: 34.2, langs: ['fa'] },
  { code: 'en', pack: 'en-es-it-pt', name: 'English / Spanish / Italian / Portuguese', sizeMB: 30.7, langs: ['en', 'es', 'it', 'pt'] },
  { code: 'en-fa', pack: 'en-fa', name: 'English + Persian (دوزبانه)', sizeMB: 28.7, langs: ['en', 'fa'] },
  { code: 'ar', pack: 'ar', name: 'Arabic (العربية)', sizeMB: 29.8, langs: ['ar'] },
  { code: 'tr', pack: 'tr-az', name: 'Turkish / Azerbaijani (Türkçe)', sizeMB: 29.9, langs: ['tr', 'az'] },
  { code: 'ru', pack: 'en-ru-uk', name: 'English / Russian / Ukrainian', sizeMB: 31.9, langs: ['en', 'ru', 'uk'] },
  { code: 'fr', pack: 'fr-de', name: 'French / German (Français / Deutsch)', sizeMB: 30.8, langs: ['fr', 'de'] },
  { code: 'de', pack: 'fr-de', name: 'German / French (Deutsch / Français)', sizeMB: 30.8, langs: ['de', 'fr'] },
  { code: 'es', pack: 'en-es-it-pt', name: 'Spanish (Español)', sizeMB: 30.7, langs: ['es', 'en', 'it', 'pt'] },
  { code: 'it', pack: 'en-es-it-pt', name: 'Italian (Italiano)', sizeMB: 30.7, langs: ['it', 'en', 'es', 'pt'] },
  { code: 'pt', pack: 'en-es-it-pt', name: 'Portuguese (Português)', sizeMB: 30.7, langs: ['pt', 'en', 'es', 'it'] },
  { code: 'uk', pack: 'en-ru-uk', name: 'Ukrainian (Українська)', sizeMB: 31.9, langs: ['uk', 'en', 'ru'] },
  { code: 'zh', pack: 'zh', name: 'Chinese Mandarin (中文)', sizeMB: 35.5, langs: ['zh'] },
  { code: 'yue', pack: 'yue', name: 'Cantonese (粵語)', sizeMB: 37.9, langs: ['yue'] },
  { code: 'ja', pack: 'ja', name: 'Japanese (日本語)', sizeMB: 37.0, langs: ['ja'] },
  { code: 'ko', pack: 'ko', name: 'Korean (한국어)', sizeMB: 36.0, langs: ['ko'] },
  { code: 'hi', pack: 'hi-mr-ur', name: 'Hindi / Marathi / Urdu', sizeMB: 30.4, langs: ['hi', 'mr', 'ur'] },
  { code: 'ur', pack: 'hi-mr-ur', name: 'Urdu (اردو)', sizeMB: 30.4, langs: ['ur', 'hi', 'mr'] },
  { code: 'ku-Sorani', pack: 'ku', name: 'Kurdish Sorani / Kurmanji (کوردی)', sizeMB: 35.1, langs: ['ku-Sorani', 'ku-Kurmanji'] },
  { code: 'tg', pack: 'tg', name: 'Tajik (Тоҷикӣ)', sizeMB: 35.0, langs: ['tg'] },
  { code: 'uz-Latn', pack: 'uz', name: 'Uzbek (Oʻzbek)', sizeMB: 32.6, langs: ['uz-Latn', 'uz-Cyrl'] },
  { code: 'tk', pack: 'tk', name: 'Turkmen (Türkmen)', sizeMB: 35.1, langs: ['tk'] },
  { code: 'kk', pack: 'kk-ky', name: 'Kazakh / Kyrgyz', sizeMB: 36.0, langs: ['kk', 'ky'] },
  { code: 'he', pack: 'he', name: 'Hebrew (עברית)', sizeMB: 36.0, langs: ['he'] },
  { code: 'hy', pack: 'ka-hy', name: 'Armenian / Georgian', sizeMB: 35.1, langs: ['hy', 'ka'] },
  { code: 'ka', pack: 'ka-hy', name: 'Georgian / Armenian', sizeMB: 35.1, langs: ['ka', 'hy'] },
  { code: 'nl', pack: 'nl-sv-no-da-is-af', name: 'Dutch / Nordic / Afrikaans', sizeMB: 36.5, langs: ['nl', 'sv', 'no', 'da', 'is', 'af'] },
  { code: 'pl', pack: 'pl-cs-sk', name: 'Polish / Czech / Slovak', sizeMB: 30.3, langs: ['pl', 'cs', 'sk'] },
  { code: 'ro', pack: 'ro-sq', name: 'Romanian / Albanian', sizeMB: 35.1, langs: ['ro', 'sq'] },
  { code: 'el', pack: 'el', name: 'Greek (Ελληνικά)', sizeMB: 34.2, langs: ['el'] },
  { code: 'bg', pack: 'bg-sr-hr-bs-sl-mk', name: 'South Slavic (bg/sr/hr/bs/sl/mk)', sizeMB: 35.1, langs: ['bg', 'sr', 'hr', 'bs', 'sl', 'mk'] },
  { code: 'hu', pack: 'hu-fi-et', name: 'Hungarian / Finnish / Estonian', sizeMB: 36.0, langs: ['hu', 'fi', 'et'] },
  { code: 'id', pack: 'id-ms', name: 'Indonesian / Malay', sizeMB: 29.9, langs: ['id', 'ms'] },
  { code: 'vi', pack: 'vi', name: 'Vietnamese (Tiếng Việt)', sizeMB: 35.1, langs: ['vi'] },
  { code: 'th', pack: 'th-lo', name: 'Thai / Lao', sizeMB: 35.1, langs: ['th', 'lo'] },
  { code: 'bn', pack: 'bn', name: 'Bengali (বাংলা)', sizeMB: 34.2, langs: ['bn'] },
  { code: 'ta', pack: 'ta-te-kn-ml', name: 'Tamil / Telugu / Kannada / Malayalam', sizeMB: 37.0, langs: ['ta', 'te', 'kn', 'ml'] },
  { code: 'gu', pack: 'gu-bn-pa-si-or-as', name: 'Gujarati / Punjabi / Sinhala / Odia / Assamese', sizeMB: 36.5, langs: ['gu', 'pa', 'si', 'or', 'as'] },
  { code: 'mn', pack: 'mn', name: 'Mongolian (Монгол)', sizeMB: 35.0, langs: ['mn'] },
  { code: 'be', pack: 'be', name: 'Belarusian (Беларуская)', sizeMB: 35.1, langs: ['be'] },
  { code: 'lt', pack: 'lt-lv', name: 'Lithuanian / Latvian', sizeMB: 35.1, langs: ['lt', 'lv'] },
  { code: 'am', pack: 'am', name: 'Amharic (አማርኛ)', sizeMB: 35.0, langs: ['am'] },
  { code: 'my', pack: 'my', name: 'Burmese (မြန်မာ)', sizeMB: 34.2, langs: ['my'] },
  { code: 'tt', pack: 'tt-ba', name: 'Tatar / Bashkir', sizeMB: 36.0, langs: ['tt', 'ba'] },
  { code: 'km', pack: 'en-km', name: 'Khmer / English', sizeMB: 28.7, langs: ['km', 'en'] },
];

function getLocalSeedDirs() {
  return [
    path.join(os.homedir(), '.local', 'share', 'tinyasr', 'models'),
  ];
}

function resolveModelPath(modelsDir, filename) {
  const target = path.join(modelsDir, filename);
  if (fs.existsSync(target) && fs.statSync(target).size > 1024) {
    return target;
  }
  for (const seedDir of getLocalSeedDirs()) {
    const candidate = path.join(seedDir, filename);
    if (fs.existsSync(candidate) && fs.statSync(candidate).size > 1024) {
      return candidate;
    }
  }
  return null;
}

function fetchToBuffer(url, onProgress, redirects = 0) {
  return new Promise((resolve, reject) => {
    if (redirects > 6) {
      reject(new Error('Too many redirects'));
      return;
    }
    const req = https.get(url, { headers: { 'User-Agent': 'Telegram-TinyASR-Desktop/1.0' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const nextUrl = new URL(res.headers.location, url).href;
        res.resume();
        fetchToBuffer(nextUrl, onProgress, redirects + 1).then(resolve, reject);
        return;
      }
      if (res.statusCode !== 200) {
        res.resume();
        reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        return;
      }
      const total = parseInt(res.headers['content-length'] || '0', 10) || 0;
      const chunks = [];
      let received = 0;
      res.on('data', (chunk) => {
        chunks.push(chunk);
        received += chunk.length;
        if (onProgress) onProgress(received, total);
      });
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    });
    req.setTimeout(60000, () => {
      req.destroy(new Error('Download timed out'));
    });
    req.on('error', reject);
  });
}

async function downloadAndDecompress(gzName, outPath, onProgress) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  let lastErr = null;
  for (const base of MIRRORS) {
    try {
      const gzBuf = await fetchToBuffer(`${base}/${gzName}`, onProgress);
      const raw = zlib.gunzipSync(gzBuf);
      const tmp = `${outPath}.tmp`;
      fs.writeFileSync(tmp, raw);
      fs.renameSync(tmp, outPath);
      return outPath;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error(`Failed to download ${gzName}`);
}

async function ensurePackReady(modelsDir, packName, emitProgress) {
  const needed = [
    ...SUPPORTED_FILES.map((s) => ({ file: s.file, gz: s.gz })),
    { file: `${packName}.tzf`, gz: `${packName}.tzf.gz` },
  ];
  const resolved = {};
  for (const item of needed) {
    let found = resolveModelPath(modelsDir, item.file);
    if (!found) {
      const dst = path.join(modelsDir, item.file);
      await downloadAndDecompress(item.gz, dst, (received, total) => {
        if (emitProgress) {
          emitProgress({
            file: item.file,
            received,
            total,
            percent: total > 0 ? Math.min(100, Math.round((received / total) * 100)) : 0,
          });
        }
      });
      found = dst;
    }
    resolved[item.file] = found;
  }
  return resolved;
}

function getCatalogWithStatus(modelsDir) {
  return LANGUAGE_PACKS.map((p) => ({
    ...p,
    downloaded: Boolean(resolveModelPath(modelsDir, `${p.pack}.tzf`)),
  }));
}

module.exports = {
  LANGUAGE_PACKS,
  SUPPORTED_FILES,
  resolveModelPath,
  ensurePackReady,
  getCatalogWithStatus,
};
