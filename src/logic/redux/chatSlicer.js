import { createSlice} from '@reduxjs/toolkit';

const initialState = {
    messages: [     
        {
            structure: {
                role: 'assistant',
                content: 'Hello! How can I assist you today?'
            },
            flag: "botResponse"
        }
    ],
    typing: false,
    devicesMonitoring: '',
};

const chatSlice = createSlice({
    name: 'chat',
    initialState,
    reducers: {
        addChat: (state, action) => {
            state.messages.push(action.payload);
        },
        removeChat: (state, action) => {
            //state.messages = state.messages.filter(chat => chat.id !== action.payload.id);
        },
        setTyping: (state, action) => {
            state.typing = action.payload;
        },
        setMessages: (state, action) => {
            state.messages = action.payload;
        },
        ///
        setDevicesMonitoring: (state, action) => {
            state.devicesMonitoring = action.payload;
        },
        ///
    },
});

export const { addChat, removeChat, setTyping, setMessages, setDevicesMonitoring } = chatSlice.actions;
export default chatSlice.reducer;
