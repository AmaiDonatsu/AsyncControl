import { createSlice } from '@reduxjs/toolkit';

const connectionsSlice = createSlice({
  name: 'connections',
  initialState: {
    activeConnections: [],
    connectionStatus: 'disconnected',
    loadingConnections: [],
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
      state.activeConnections = state.activeConnections.filter(
        conn => conn !== action.payload
      );
      state.connectionStatus = state.activeConnections.length > 0 ? 'connected' : 'disconnected';
    },
    setLoading: (state, action) => {
      state.loadingConnections.push(action.payload);
    },
  },
});

export const { connect, disconnect, setLoading } = connectionsSlice.actions;

export default connectionsSlice.reducer;
