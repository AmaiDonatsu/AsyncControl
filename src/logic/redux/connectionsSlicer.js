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
    ui: {},
    keyCurrentWatching: null,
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
      
      // avoid memory leak
      if (state.frames[keyId]?.url) {
        URL.revokeObjectURL(state.frames[keyId].url);
        delete state.frames[keyId];
      }
      
      // clean up other related state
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
      const { keyId, frame, blob, size, timestamp, width, height } = action.payload;
      
      // avoid memory leaks
      if (state.frames[keyId]?.url) {
        URL.revokeObjectURL(state.frames[keyId].url);
      }
      
      state.frames[keyId] = {
        url: frame,
        blob: blob,
        width: width,
        height: height
      };
      state.frameStatus[keyId] = {
        size,
        width,
        height,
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
    uiReceived: (state, action) => {
      const { keyId, ui } = action.payload;
      state.ui[keyId] = ui;
    },
    select: (state, action) => {
      state.keyCurrentWatching = action.payload;
    }
  },
});

export const { connect, disconnect, setLoading, frameReceived, frameStatusUpdated, messageReceived, uiReceived, select } = connectionsSlice.actions;
export default connectionsSlice.reducer;
