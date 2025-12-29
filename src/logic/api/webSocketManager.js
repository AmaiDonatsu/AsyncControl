import { store } from "../redux/store";
import { addLog, updateLog } from "../redux/NetworkSlicer";

class WebSocketManager {
  constructor() {
    this.connections = new Map();
    this.pendingRequests = new Map(); // Para almacenar callbacks de peticiones pendientes
  }

  getImageDimensions(blob) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();

      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve({ width: img.width, height: img.height });
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve({ width: 0, height: 0 });
      };

      img.src = url;
    });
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
      console.log('Tipo:', typeof event.data || "");
      console.log('Constructor:', event.data.constructor.name);


      if (typeof event.data === 'string') {
        console.log('📨 Mensaje JSON recibido');
        try {
          const parsed = JSON.parse(event.data);
          console.log('Tipo de mensaje:', parsed.type);
          console.log('Contenido completo:', parsed);

          if (parsed.type === "ping") {
            console.log('🏓 Ping recibido, enviando pong...');
            ws.send(JSON.stringify({ type: 'pong', sequence: parsed.sequence || 0, timestamp: new Date().toISOString() }));
          }

          if (parsed.type === 'viewer_connected') {
            console.log('✅ Confirmación: Conectado al stream');
            console.log('⏳ Esperando que el dispositivo envíe frames...');
          }

          // Manejar respuestas de peticiones pendientes (como getUI)
          if (parsed.id && this.pendingRequests.has(parsed.id)) {
            const { resolve, reject } = this.pendingRequests.get(parsed.id);
            this.pendingRequests.delete(parsed.id);

            if (parsed.type === 'ui_data') {
              console.log('✅ UI data recibida');
              resolve(parsed);
            } else if (parsed.type === 'error') {
              console.error('❌ Error en respuesta:', parsed.message);
              reject(new Error(parsed.message || 'Unknown error'));
            } else {
              resolve(parsed);
            }
          }

          dispatch({
            type: "connections/messageReceived",
            payload: { keyId, message: parsed }
          });

          // Manejar respuestas del agente del servidor
          if (parsed.type === 'agent_response') {
            console.log('🤖 Respuesta del agente recibida:', parsed);
            dispatch({
              type: 'chat/addChat',
              payload: {
                structure: {
                  role: 'assistant',
                  content: parsed.content || parsed.message || ''
                },
                flag: 'botResponse'
              }
            });
            dispatch({ type: 'chat/setTyping', payload: false });
          }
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

        this.getImageDimensions(blob).then(({ width, height }) => {
          dispatch({
            type: "connections/frameReceived",
            payload: {
              keyId,
              frame: imageUrl,
              blob: blob,
              size: event.data.byteLength,
              width: width,
              height: height,
              timestamp: Date.now()
            }
          });
        });
      }
      // Si es Blob
      else if (event.data instanceof Blob) {
        console.log(`🖼️ Frame Blob recibido: ${event.data.size} bytes`);
        const imageUrl = URL.createObjectURL(event.data);

        this.getImageDimensions(event.data).then(({ width, height }) => {
          dispatch({
            type: "connections/frameReceived",
            payload: {
              keyId,
              frame: imageUrl,
              blob: event.data,
              size: event.data.size,
              width: width,
              height: height,
              timestamp: Date.now()
            }
          });
        });
      }
    };

    ws.onerror = (error) => {
      console.error('❌ WebSocket error:', error);
      dispatch({ type: "connections/error", payload: { keyId, error } });
    };

    ws.onclose = (event) => {
      console.log('WebSocket cerrado:', event.code, event.reason);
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

      // PATCH: Detectar inputText y aplicar lógica de reintento
      try {
        const parsed = JSON.parse(message);
        if (parsed.command === 'inputText') {
          console.log(`📝 Detectado inputText, activando modo persistente (Patch)`);
          this.sendInputTextWithRetry(keyId, message, id, dispatch, 5);
          return;
        }
      } catch (e) {
        // ignore parse error
      }

      const res = ws.send(message);
      if (res !== undefined) {
        console.log('Mensaje enviado correctamente');
        dispatch({ type: "controlDevice/commandAcknowledged", payload: { id } });
      }
    }
  }

  sendInputTextWithRetry(keyId, message, id, dispatch, retries) {
    const ws = this.connections.get(keyId);
    if (!ws || ws.readyState !== WebSocket.OPEN) return;

    // Usamos pendingRequests para interceptar la respuesta
    this.pendingRequests.set(id, {
      resolve: (data) => {
        // Verificar si la respuesta indica error de aplicación
        if (data.status === 'error') {
          console.warn(`⚠️ inputText respuesta con error: ${data.message || data.error}`);
          if (retries > 0) {
            console.log(`⏳ Reintentando inputText en 200ms... (${retries} restantes)`);
            setTimeout(() => {
              this.sendInputTextWithRetry(keyId, message, id, dispatch, retries - 1);
            }, 200);
          } else {
            console.error(`❌ inputText falló definitivamente.`);
          }
        } else {
          console.log(`✅ inputText confirmado: ${id}`);
          dispatch({ type: "controlDevice/commandAcknowledged", payload: { id } });
        }
      },
      reject: (err) => {
        console.warn(`⚠️ inputText falló (protocol error): ${err.message}`);
        if (retries > 0) {
          console.log(`⏳ Reintentando inputText en 200ms... (${retries} restantes)`);
          setTimeout(() => {
            this.sendInputTextWithRetry(keyId, message, id, dispatch, retries - 1);
          }, 200);
        }
      }
    });

    ws.send(message);
    console.log(`📤 Enviando inputText (intentos restantes: ${retries})`);
  }

  waitForCommandResponse(keyId, commandId, timeout = 5000) {
    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        if (this.pendingRequests.has(commandId)) {
          this.pendingRequests.delete(commandId);
          console.warn(`Timeout waiting for command response: ${commandId}`);
          resolve(null);
        }
      }, timeout);

      this.pendingRequests.set(commandId, {
        resolve: (data) => {
          clearTimeout(timeoutId);
          resolve(data);
        },
        reject: (error) => {
          clearTimeout(timeoutId);
          reject(error);
        }
      });
    });
  }

  getUI(keyId, dispatch, timeout = 10000) {
    const logId = `log-ws-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const timestamp = new Date().toISOString();

    store.dispatch(addLog({
      logId,
      method: "WS",
      description: `Get UI for ${keyId}`,
      keyId,
      payload: JSON.stringify({ command: "getUI", timeout }),
      response: null,
      status: "pending",
      timestamp,
      type: "WebSocketRequest"
    }));

    return new Promise((resolve, reject) => {
      const ws = this.connections.get(keyId);

      if (!ws) {
        const errorMsg = `No hay conexión WebSocket para keyId: ${keyId}`;
        store.dispatch(updateLog({
          logId,
          response: JSON.stringify({ error: errorMsg }),
          status: "error"
        }));
        reject(new Error(errorMsg));
        return;
      }

      if (ws.readyState !== WebSocket.OPEN) {
        const errorMsg = `WebSocket no está abierto para keyId: ${keyId}`;
        store.dispatch(updateLog({
          logId,
          response: JSON.stringify({ error: errorMsg }),
          status: "error"
        }));
        reject(new Error(errorMsg));
        return;
      }

      const requestId = `get-ui-${Date.now()}-${Math.random().toString(36).substring(7)}`;

      const command = {
        type: "command",
        id: requestId,
        command: "getUI"
      };

      const timeoutId = setTimeout(() => {
        if (this.pendingRequests.has(requestId)) {
          this.pendingRequests.delete(requestId);
          const errorMsg = `Timeout esperando respuesta de getUI (${timeout}ms)`;
          store.dispatch(updateLog({
            logId,
            response: JSON.stringify({ error: errorMsg }),
            status: "error"
          }));
          reject(new Error(errorMsg));
        }
      }, timeout);

      this.pendingRequests.set(requestId, {
        resolve: (data) => {
          clearTimeout(timeoutId);

          console.log('✅ Respuesta getUI recibida:', data);

          store.dispatch(updateLog({
            logId,
            response: JSON.stringify(data),
            status: "completed"
          }));

          if (data.hierarchy && dispatch) {
            console.log('📦 Guardando UI en Redux para keyId:', keyId);
            dispatch({
              type: "connections/uiReceived",
              payload: {
                keyId,
                ui: {
                  ...data,
                  timestamp: Date.now()
                }
              }
            });
          } else {
            console.warn('⚠️ Respuesta UI sin hierarchy:', data);
          }

          resolve(data);
        },
        reject: (error) => {
          clearTimeout(timeoutId);
          console.error('❌ Error en getUI:', error);
          store.dispatch(updateLog({
            logId,
            response: JSON.stringify({ error: error.message || error }),
            status: "error"
          }));
          reject(error);
        }
      });

      try {
        ws.send(JSON.stringify(command));
        console.log(`📤 Comando getUI enviado con id: ${requestId}`);
      } catch (error) {
        this.pendingRequests.delete(requestId);
        clearTimeout(timeoutId);
        store.dispatch(updateLog({
          logId,
          response: JSON.stringify({ error: `Error enviando comando getUI: ${error.message}` }),
          status: "error"
        }));
        reject(new Error(`Error enviando comando getUI: ${error.message}`));
      }
    });
  }

  /**
   * Envía un mensaje del usuario al servidor para que el agente lo procese
   * @param {string} keyId - ID de la conexión/dispositivo
   * @param {string} message - Mensaje del usuario
   * @param {function} dispatch - Dispatch de Redux
   */
  sendAgentMessage(keyId, message, dispatch) {
    const ws = this.connections.get(keyId);

    if (!ws) {
      console.error(`❌ No hay conexión WebSocket para keyId: ${keyId}`);
      return;
    }

    if (ws.readyState !== WebSocket.OPEN) {
      console.error(`❌ WebSocket no está abierto para keyId: ${keyId}`);
      return;
    }

    const payload = {
      type: "agent_message",
      id: `agent-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      content: message,
      timestamp: new Date().toISOString()
    };

    try {
      ws.send(JSON.stringify(payload));
      console.log('📤 Mensaje del agente enviado:', payload);

      // Indicar que estamos esperando respuesta
      dispatch({ type: 'chat/setTyping', payload: true });
    } catch (error) {
      console.error('❌ Error enviando mensaje del agente:', error);
      dispatch({ type: 'chat/setTyping', payload: false });
    }
  }
}

const webSocketManager = new WebSocketManager();
export default webSocketManager;