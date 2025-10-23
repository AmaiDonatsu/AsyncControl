// Preload script para Electron
// Este script se ejecuta antes de que se cargue el renderer process
// Proporciona un contexto seguro entre Node.js y el navegador

const { contextBridge, ipcRenderer } = require('electron');

// Exponer APIs seguras al renderer process
contextBridge.exposeInMainWorld('electron', {
  // Aquí puedes exponer funciones seguras
  // Ejemplo:
  // sendMessage: (message) => ipcRenderer.send('message', message),
  // onReply: (callback) => ipcRenderer.on('reply', callback)
  
  platform: process.platform,
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron
  }
});
