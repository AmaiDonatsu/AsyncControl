import { createSlice } from '@reduxjs/toolkit';

const connectionsSlice = createSlice({
  name: 'connections',
  initialState: {
    activeConnections: [],
    connectionStatus: 'disconnected',
    loadingConnections: [],
    frames: {},
    frameStatus: {},
    messages: {},
  },
  reducers: {
    connect: (state, action) => {
      state.activeConnections.push(action.payload);
      state.loadingConnections = state.loadingConnections.filter(
        conn => conn !== action.payload
      );
      state.connectionStatus = 'connected';
    },
    disconnect: (state, action) => {
      const keyId = action.payload;
      
      // Revocar URL del frame si existe para evitar memory leak
      if (state.frames[keyId]) {
        URL.revokeObjectURL(state.frames[keyId]);
        delete state.frames[keyId];
      }
      
      // Limpiar estado del frame
      delete state.frameStatus[keyId];
      delete state.messages[keyId];
      
      state.activeConnections = state.activeConnections.filter(
        conn => conn !== keyId
      );
      state.connectionStatus = state.activeConnections.length > 0 ? 'connected' : 'disconnected';
    },
    setLoading: (state, action) => {
      state.loadingConnections.push(action.payload);
    },
    frameReceived: (state, action) => {
      const { keyId, frame, size, timestamp } = action.payload;
      
      // Revocar URL anterior si existe para prevenir memory leaks
      if (state.frames[keyId]) {
        URL.revokeObjectURL(state.frames[keyId]);
      }
      
      state.frames[keyId] = frame;
      state.frameStatus[keyId] = {
        size,
        lastUpdate: timestamp
      };
    },
    frameStatusUpdated: (state, action) => {
      const { keyId, status } = action.payload;
      state.frameStatus[keyId] = status;
    },
    messageReceived: (state, action) => {
      const { keyId, message } = action.payload;
      state.messages[keyId] = message;
    },
  },
});

export const { connect, disconnect, setLoading, frameReceived, frameStatusUpdated, messageReceived } = connectionsSlice.actions;

export default connectionsSlice.reducer;
