import { configureStore } from '@reduxjs/toolkit';
import chatReducer from './chatSlicer';
import keysReducer from './keysSlicer';

export const store = configureStore({
    reducer: {
        chat: chatReducer,
        keys: keysReducer,
    },
});