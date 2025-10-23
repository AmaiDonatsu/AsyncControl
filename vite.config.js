import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Configuración para que funcione correctamente en Electron
  base: './', // Rutas relativas para que funcionen en el sistema de archivos local
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  }
})
