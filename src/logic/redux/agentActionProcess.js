import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    agentActions: [],
    environActions: [],

    awaitingActions: [
        
    ],

    highThinkingSignal: "",
};

const agentActionProcessSlice = createSlice({
    name: "agentActionProcess",
    initialState,
    reducers: {
        stepAgentClassifier: (state, action) => {
            const { keyId, classificationResult, status } = action.payload;
            const existingIndex = state.agentActions.findIndex(
                (item) => item.keyId === keyId
            );
            const step = {
                classificationResult,
                status,
                visible: true,
                step: "agentClassifier",
            };

            if (existingIndex !== -1) {
                state.agentActions[existingIndex].step = step;
            } else {
                state.agentActions.push({ keyId, step});
            }
        },
        stepAgentSummarizer: (state, action) => {
            const { keyId, summary, status } = action.payload;
            const existingIndex = state.agentActions.findIndex(
                (item) => item.keyId === keyId
            );

            const step = {
                    summary,
                    status,
                    step:"agentSummarizer",
                    visible: true,
                }

            if (existingIndex !== -1) {    
                state.agentActions[existingIndex].step = step;
            } else {
                state.agentActions.push({ keyId, step });
            }
        },
        stepAgentChatSummarizer: (state, action) => {
            const { keyId, summary, status } = action.payload;
            const existingIndex = state.agentActions.findIndex(
                (item) => item.keyId === keyId
            );

            const step = {
                    summary,
                    status,
                    step:"agentChatSummarizer",
                    visible: true,
                }

            if (existingIndex !== -1) {    
                state.agentActions[existingIndex].step = step;
            } else {
                state.agentActions.push({ keyId, step });
            }
        },
        stepAgentCommandsGenerator: (state, action) => {
            const { keyId, commands } = action.payload;
            const existingIndex = state.agentActions.findIndex(
                (item) => item.keyId === keyId
            );
            const step = { commands, 
                    step: "agentCommandsGenerator",
                    visible: true,
            };

            if (existingIndex !== -1) {
                
                state.agentActions[existingIndex].step = step;
            } else {
                state.agentActions.push({ keyId, step });
            }
        },
        stepAgentVerifier: (state, action) => {
            const { keyId, completed } = action.payload;
            const existingIndex = state.agentActions.findIndex(
                (item) => item.keyId === keyId
            );
            
            const step = {
                    completed,
                    step: "agentVerifier",
                    visible: true,
            };

            if (existingIndex !== -1) {
                state.agentActions[existingIndex].step = step;
            } else {
                state.agentActions.push({ keyId, step });
            }
        },

        setVisibleAgentAction: (state, action) => {
            const { keyId, visible } = action.payload;
            const existingIndex = state.agentActions.findIndex(
                (item) => item.keyId === keyId
            );
            if (existingIndex !== -1) {
                state.agentActions[existingIndex].step.visible = visible;
            }
        },

        //environ process
        getCurrentFrameStep: (state, action) => {
            const { keyId, status, visible } = action.payload;
            const existingIndex = state.environActions.findIndex(
                (item) => item.keyId === keyId
            );
            const step = {
                status,
                step: "getCurrentFrame",
                visible: visible || true,
            };
            if (existingIndex !== -1) {
                state.environActions[existingIndex].step = step;
            } else {
                state.environActions.push({ keyId, step });
            }
        },

        getCurrentUIStep: (state, action) => {
            const { keyId, status } = action.payload;
            const existingIndex = state.environActions.findIndex(
                (item) => item.keyId === keyId
            );
            const step = {
                status,
                step: "getCurrentUI",
                visible: true,
            };

            if (existingIndex !== -1) {
                state.environActions[existingIndex].step = step;
            } else {
                state.environActions.push({ keyId, step });
            }
        },

        alertHighThinking: (state, action) => {
            const signalRandom = Math.random().toString(36).substring(7);
            const signal = `high_thinking_${signalRandom}`;
            state.highThinkingSignal = signal;
        },

        setAwaitingActions: (state, action) => {
            const { keyId, awaiting } = action.payload;
            if (state.awaitingActions.some(item => item.keyId === keyId)) {
                state.awaitingActions.map((item) => {
                    if (item.keyId === keyId) {
                        item.awaiting = awaiting;
                    }
                    return item;
                })
            } else {
                state.awaitingActions.push({ keyId, awaiting });
            }
           
        },
    },
});

export const { stepAgentClassifier, stepAgentSummarizer, stepAgentChatSummarizer, stepAgentCommandsGenerator, stepAgentVerifier, setVisibleAgentAction, getCurrentFrameStep, getCurrentUIStep, alertHighThinking, setAwaitingActions } = agentActionProcessSlice.actions;
export default agentActionProcessSlice.reducer;