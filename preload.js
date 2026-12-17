// The only bridge between the window and your computer. Nothing else is exposed.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('globosDesktop', {
  openDialog: () => ipcRenderer.invoke('file:open-dialog'),
  saveDialog: suggested => ipcRenderer.invoke('file:save-dialog', suggested),
  readFile: file => ipcRenderer.invoke('file:read', file),
  writeFile: (file, data) => ipcRenderer.invoke('file:write', file, data),
  exportFile: (name, data) => ipcRenderer.invoke('file:export', name, data),
  setTitle: t => ipcRenderer.send('win:title', t),
  setEdited: (dirty, file) => ipcRenderer.send('win:edited', dirty, file),
  confirmClose: () => ipcRenderer.send('app:confirm-close'),
  aiStatus: () => ipcRenderer.invoke('ai:status'),
  aiSetKey: (key, model, provider) => ipcRenderer.invoke('ai:set-key', key, model, provider),
  aiAsk: prompt => ipcRenderer.invoke('ai:ask', prompt),
  on: (channel, fn) => {
    const ok = ['menu', 'file:open-path', 'app:request-close'];
    if (ok.includes(channel)) ipcRenderer.on(channel, (_e, ...a) => fn(...a));
  },
});
