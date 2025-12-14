import { app, BrowserWindow } from 'electron';

import updater from 'electron-updater';
const { autoUpdater } = updater;

import log from 'electron-log'; 

const DEBUG = false;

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

  if (DEBUG) {
    console.log("Cargando desde el servidor de desarrollo...");
    win.loadURL("http://localhost:5173/");
  }

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    win.loadFile('dist/index.html');
  }

  if (!process.env.VITE_DEV_SERVER_URL) {
     win.once('ready-to-show', () => {
        autoUpdater.checkForUpdatesAndNotify();
     });
  }
}

app.whenReady().then(createWindow);

autoUpdater.on('update-available', () => {
  log.info('Actualización disponible...');
});

autoUpdater.on('update-downloaded', () => {
  log.info('Actualización descargada...');
});