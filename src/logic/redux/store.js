import { configureStore } from '@reduxjs/toolkit';
import chatReducer from './chatSlicer';

export const store = configureStore({
    reducer: {
        chat: chatReducer,
    },
});