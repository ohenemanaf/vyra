'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('vyraDesktop', {
  isDesktop: true,
  platform: process.platform,
  appVersion: '1.0.0',
  initWorkspaceNative: (configJson, projectName) =>
    ipcRenderer.invoke('vyra:init-workspace', { configJson, projectName }),
  saveFileNative: (defaultFilename, content) =>
    ipcRenderer.invoke('vyra:save-file', { defaultFilename, content }),
  openConfigNative: () => ipcRenderer.invoke('vyra:open-config'),
  revealPath: (targetPath) => ipcRenderer.invoke('vyra:reveal-path', targetPath),
});
