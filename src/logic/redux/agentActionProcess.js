import { createSlice } from "@reduxjs/toolkit";
import { updateOrAddByKeyId, createStep } from "../utils/reduxHelpers";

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
            const step = createStep("agentClassifier", { classificationResult, status });
            updateOrAddByKeyId(state.agentActions, keyId, step);
        },
        stepAgentSummarizer: (state, action) => {
            const { keyId, summary, status } = action.payload;
            const step = createStep("agentSummarizer", { summary, status });
            updateOrAddByKeyId(state.agentActions, keyId, step);
        },
        stepAgentChatSummarizer: (state, action) => {
            const { keyId, summary, status } = action.payload;
            const step = createStep("agentChatSummarizer", { summary, status });
            updateOrAddByKeyId(state.agentActions, keyId, step);
        },
        stepAgentCommandsGenerator: (state, action) => {
            const { keyId, commands } = action.payload;
            const step = createStep("agentCommandsGenerator", { commands });
            updateOrAddByKeyId(state.agentActions, keyId, step);
        },
        stepAgentVerifier: (state, action) => {
            const { keyId, completed } = action.payload;
            const step = createStep("agentVerifier", { completed });
            updateOrAddByKeyId(state.agentActions, keyId, step);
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
            const step = createStep("getCurrentFrame", { status }, visible !== undefined ? visible : true);
            updateOrAddByKeyId(state.environActions, keyId, step);
        },

        getCurrentUIStep: (state, action) => {
            const { keyId, status } = action.payload;
            const step = createStep("getCurrentUI", { status });
            updateOrAddByKeyId(state.environActions, keyId, step);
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