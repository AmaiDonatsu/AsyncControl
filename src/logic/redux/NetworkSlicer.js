import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    logs: [], // Array to hold network logs
};
// object keys: logId, method, description, keyId, payload, response, status, timestamp, type: server || IArequest

const networkSlice = createSlice(
    { 
        name: 'network',
        initialState,
        reducers: {
            addLog: (state, action) => {
                state.logs.push(action.payload);
            },
            updateLog: (state, action) => {
                const { logId, response, status } = action.payload;
                const logIndex = state.logs.findIndex(log => log.logId === logId);
                if (logIndex !== -1) {
                    state.logs[logIndex] = { ...state.logs[logIndex], response, status };
                }
            },
            clearLogs: (state) => {
                state.logs = [];
            },
        },
    },
);

export const { addLog, updateLog, clearLogs } = networkSlice.actions;
export default networkSlice.reducer;