import { createSlice } from '@reduxjs/toolkit';

const controlDeviceSlice = createSlice({
    name: 'controlDevice',
    initialState: {
        newCommandsTray: [],
        commandsHistory: [],
        commandsInProgress: [],
        filteredCommands: [],
        newCommand: null,
    },
    reducers: {
        addNewCommand: (state, action) => {
        state.newCommandsTray.push(action.payload);
        },
        commandSent: (state, action) => {
            state.commandsInProgress.push(action.payload);
            state.newCommandsTray = state.newCommandsTray.filter(
            cmd => cmd.id !== action.payload.id
            );
        },
        commandAcknowledged: (state, action) => {
            const index = state.commandsInProgress.findIndex(cmd => cmd.id === action.payload.id);
            if (index !== -1) {
                const command = state.commandsInProgress[index];
                command.status = 'acknowledged';
                state.commandsHistory.push(command);
                state.commandsInProgress.splice(index, 1);
            };
        },
        commandFailed: (state, action) => {
        const index = state.commandsInProgress.findIndex(cmd => cmd.id === action.payload.id);
            if (index !== -1) {
                const command = state.commandsInProgress[index];
                command.status = 'failed';
                state.commandsHistory.push(command);
                state.commandsInProgress.splice(index, 1);
            };
        },
        addFilteredCommand: (state, action) => {
            state.filteredCommands.push(action.payload);
        },
    },
});

export const { commandSent, commandAcknowledged, commandFailed, addNewCommand, addFilteredCommand } = controlDeviceSlice.actions;
export default controlDeviceSlice.reducer;

// ejemplo de comando
// {
// command: {
// "type": "command",
// "id": "test-swipe",
// "command": "swipe",
// "startX": 500,
// "startY": 800,
// "endX": 500,
// "endY": 400,
// "duration": 500
// },
// status: 'sent' | 'acknowledged' | 'failed',
// id: '123',
// keyId: 'device123',
// timestamp: 1234567890
//}