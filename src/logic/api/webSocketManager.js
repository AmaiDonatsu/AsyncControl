class WebSocketManager {
  constructor() {
    this.connections = new Map();
  }

  connect(keyId, url, dispatch) {
    if (this.connections.has(keyId)) {
      console.log(`Ya existe conexión para ${keyId}`);
      return;
    }

    const ws = new WebSocket(url);
    
    ws.binaryType = 'arraybuffer';
    
    ws.onopen = () => {
      console.log('✅ WebSocket conectado');
      dispatch({ type: "connections/connect", payload: keyId });
      console.log('👁️ Esperando frames del streamer...');
    };

    ws.onmessage = (event) => {
      console.log('🔔 Mensaje recibido');
      console.log('Tipo:', typeof event.data);
      console.log('Constructor:', event.data.constructor.name);
      
      if (typeof event.data === 'string') {
        console.log('📨 Mensaje JSON recibido');
        try {
          const parsed = JSON.parse(event.data);
          console.log('Tipo de mensaje:', parsed.type);
          console.log('Contenido completo:', parsed);
          
          if (parsed.type === 'viewer_connected') {
            console.log('✅ Confirmación: Conectado al stream');
            console.log('⏳ Esperando que el dispositivo envíe frames...');
          }
          
          dispatch({ 
            type: "connections/messageReceived", 
            payload: { keyId, message: parsed }
          });
        } catch (e) {
          console.error('Error parseando JSON:', e);
        }
      } 
      // ArrayBuffer
      else if (event.data instanceof ArrayBuffer) {
        console.log(`🖼️ Frame recibido: ${event.data.byteLength} bytes`);
        
        const bytes = new Uint8Array(event.data);
        const blob = new Blob([bytes], { type: 'image/jpeg' });
        const imageUrl = URL.createObjectURL(blob);
        
        dispatch({ 
          type: "connections/frameReceived", 
          payload: { 
            keyId, 
            frame: imageUrl,
            blob: blob, // Guardar el blob también
            size: event.data.byteLength,
            timestamp: Date.now()
          }
        });
      }
      // Si es Blob
      else if (event.data instanceof Blob) {
        console.log(`🖼️ Frame Blob recibido: ${event.data.size} bytes`);
        const imageUrl = URL.createObjectURL(event.data);
        
        dispatch({ 
          type: "connections/frameReceived", 
          payload: { 
            keyId, 
            frame: imageUrl,
            blob: event.data,
            size: event.data.size,
            timestamp: Date.now()
          }
        });
      }
    };

    ws.onerror = (error) => {
      console.error('❌ WebSocket error:', error);
      dispatch({ type: "connections/error", payload: { keyId, error }});
    };

    ws.onclose = (event) => {
      console.log('� WebSocket cerrado:', event.code, event.reason);
      this.connections.delete(keyId);
      dispatch({ type: "connections/disconnect", payload: keyId });
    };

    this.connections.set(keyId, ws);
  }

  disconnect(keyId) {
    const ws = this.connections.get(keyId);
    if (ws) {
      ws.close(); 
      this.connections.delete(keyId);
    }
  }

  send(keyId, message, id, dispatch) {
    const ws = this.connections.get(keyId);
    if (ws && ws.readyState === WebSocket.OPEN) {
      const res = ws.send(message);
      if (res !== undefined) {
        console.log('Mensaje enviado correctamente');
      }
    }
  }
}

const webSocketManager = new WebSocketManager();
export default webSocketManager;