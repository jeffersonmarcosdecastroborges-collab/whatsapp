const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('multiDesk', {
  add: name => ipcRenderer.invoke('accounts:add', name),
  activate: id => ipcRenderer.send('accounts:activate', id),
  rename: (id, name) => ipcRenderer.send('accounts:rename', { id, name }),
  close: id => ipcRenderer.send('accounts:close', id),
  reload: id => ipcRenderer.send('accounts:reload', id),
  back: id => ipcRenderer.send('accounts:back', id),
  forward: id => ipcRenderer.send('accounts:forward', id),
  onUpdate: callback => ipcRenderer.on('accounts:update', (_event, data) => callback(data)),
  onError: callback => ipcRenderer.on('account:error', (_event, data) => callback(data))
});
