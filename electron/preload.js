const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('tinyasrApi', {
  getAppInfo: () => ipcRenderer.invoke('app:info'),
  listModels: () => ipcRenderer.invoke('models:list'),
  ensureModel: (pack) => ipcRenderer.invoke('models:ensure', pack),
  pickFiles: (mode) => ipcRenderer.invoke('files:pick', mode),
  scanFiles: (paths) => ipcRenderer.invoke('files:scan', paths),
  readFileBytes: (filePath) => ipcRenderer.invoke('files:readBytes', filePath),
  decodeWithFfmpeg: (filePath) => ipcRenderer.invoke('audio:decodeFfmpeg', filePath),
  transcribePcm: (opts) => ipcRenderer.invoke('asr:transcribePcm', opts),
  saveExport: (opts) => ipcRenderer.invoke('export:save', opts),
  pickOutputDir: () => ipcRenderer.invoke('files:pickOutputDir'),
  showInFolder: (targetPath) => ipcRenderer.invoke('shell:showInFolder', targetPath),
  openPath: (targetPath) => ipcRenderer.invoke('shell:openPath', targetPath),
  getDroppedFilePath: (file) => webUtils.getPathForFile(file),
  onProgress: (cb) => ipcRenderer.on('asr:progress', (_ev, data) => cb(data)),
  onModelDownloadProgress: (cb) => ipcRenderer.on('models:download-progress', (_ev, data) => cb(data)),
});
