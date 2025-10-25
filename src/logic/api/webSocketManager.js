class WebSocketManager {
    constructor() {
        this.connections = new Map();
    };

    connect(keyId, url, dispatch) {
        if (this.connections.has(keyId)) {
            console.warn(`WebSocket for keyId ${keyId} already exists.`);
            return;
        }

        const ws = new WebSocket(url);

        ws.onopen = () => {
            dispatch({ type: "connections/connect", payload: keyId });
        };
        ws.onmessage = (event) => {
            dispatch({ type: "connections/messageReceived", payload: { keyId, data: event.data }});
        };
        ws.onerror = (error) => {
            console.error(`WebSocket error for keyId ${keyId}:`, error);
            dispatch({ type: "connections/error", payload: { keyId, error }});
        };
        ws.onclose = () => {
            dispatch({ type: "connections/disconnect", payload: keyId });
            this.connections.delete(keyId);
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

    send(keyId, data) {
        const ws = this.connections.get(keyId);
        if (ws) {
            ws.send(data);
        }
    }
}

const webSocketManager = new WebSocketManager();
export default webSocketManager;