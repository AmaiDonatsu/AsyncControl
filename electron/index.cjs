const { app, BrowserWindow } = require('electron');
const path = require('path');

// Detectar si estamos en modo desarrollo
const isDev = process.env.NODE_ENV === 'development' || 
              process.argv.includes('--dev') ||
              !app.isPackaged;

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false, // Seguridad: deshabilitar node en el renderer
      contextIsolation: true,  // Seguridad: aislar contexto
      // devTools: isDev // Opcional: solo DevTools en desarrollo
    }
  });

  if (isDev) {
    // Modo desarrollo: cargar desde el servidor de Vite7

    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools(); // Abrir DevTools automáticamente
  } else {
    // Modo producción: cargar el build estático
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // Manejar la creación de nuevas ventanas
  mainWindow.webContents.setWindowOpenHandler(() => {
    return { action: 'deny' };
  });
}

// Crear ventana cuando la app esté lista
app.whenReady().then(createWindow);

// Salir cuando todas las ventanas estén cerradas (excepto en macOS)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// En macOS, recrear la ventana cuando se hace click en el dock
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
