import { configureStore } from '@reduxjs/toolkit';
import agentActionProcessReducer from './agentActionProcess';
import chatReducer from './chatSlicer';
import keysReducer from './keysSlicer';
import connectionsReducer from './connectionsSlicer';
import controlDeviceReducer from './controlDeviceSlicer';
import signalsInterComponentsReducer from './signalsInterComponentsSlicer';
import systemSettingsReducer from './systemSettingsSlice';
import networkReducer from './NetworkSlicer';
import toolsReducer from './toolsSlicer';

export const store = configureStore({
    reducer: {
        chat: chatReducer,
        keys: keysReducer,
        connections: connectionsReducer,
        controlDevice: controlDeviceReducer,
        signalsInterComponents: signalsInterComponentsReducer,
        agentActionProcess: agentActionProcessReducer,
        systemSettings: systemSettingsReducer,
        network: networkReducer,
        tools: toolsReducer,
    },
});