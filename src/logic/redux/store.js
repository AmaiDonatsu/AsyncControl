import { configureStore } from '@reduxjs/toolkit';
import chatReducer from './chatSlicer';
import keysReducer from './keysSlicer';
import connectionsReducer from './connectionsSlicer';
import controlDeviceReducer from './controlDeviceSlicer';
import signalsInterComponentsReducer from './signalsInterComponentsSlicer';
import agentActionProcessReducer from './agentActionProcess';

export const store = configureStore({
    reducer: {
        chat: chatReducer,
        keys: keysReducer,
        connections: connectionsReducer,
        controlDevice: controlDeviceReducer,
        signalsInterComponents: signalsInterComponentsReducer,
        agentActionProcess: agentActionProcessReducer
    },
});