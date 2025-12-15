import { app, BrowserWindow } from 'electron';
import path from 'path';
import updater from 'electron-updater';
const { autoUpdater } = updater;

import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import log from 'electron-log'; 

const DEBUG = false;


autoUpdater.logger = log;
autoUpdater.logger.transports.file.level = "info";

function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    icon: path.join(__dirname, 'icon.ico'),
    autoHideMenuBar: true, 
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false, 
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } 
  else if (!app.isPackaged) {
    win.loadURL("http://localhost:5173/");
  
  } 
  else {
    win.loadFile('dist/index.html');
  }

  if (app.isPackaged) {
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