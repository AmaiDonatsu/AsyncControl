import { app, BrowserWindow } from 'electron';

// --- CORRECCIÓN AQUÍ ---
// En lugar de importar { autoUpdater }, importamos todo el objeto y lo desestructuramos
import updater from 'electron-updater';
const { autoUpdater } = updater;

import log from 'electron-log'; 
// -----------------------

// Configuración básica de logs
autoUpdater.logger = log;
autoUpdater.logger.transports.file.level = "info";

function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false, 
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    win.loadFile('dist/index.html');
  }

  if (!process.env.VITE_DEV_SERVER_URL) {
     win.once('ready-to-show', () => {
        // Ahora sí, autoUpdater funcionará
        autoUpdater.checkForUpdatesAndNotify();
     });
  }
}

app.whenReady().then(createWindow);

autoUpdater.on('update-available', () => {
  log.info('Actualización disponible...'); // Es bueno loguear esto
});

autoUpdater.on('update-downloaded', () => {
  log.info('Actualización descargada...');
});