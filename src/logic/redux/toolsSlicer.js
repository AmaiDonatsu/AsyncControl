import { createSlice } from "@reduxjs/toolkit";
import { add } from "dexie";

const initialState = {
    activeTools: [],
    toolWorking: [],

    triggerWorking: [],
};

// example tool object: {tool: '', keyId: 'keyId'};
// example working: {tool: '', keyId: 'keyId' , id:'', toolState: 'to-do' || 'in-progress' || 'done'};
// example triggerWorking: {keyid: '', id: '', toolId: '', triggers: [], currentEnviroment: []}; // the toolId is to link with toolWorking id

const toolsSlice = createSlice({
    name: "tools",
    initialState,
    reducers: {
        addTool: (state, action) => {
            state.activeTools.push(action.payload);
        },
        removeTool: (state, action) => {
            const toolToRemove = action.payload;
            state.activeTools = state.activeTools.filter(
                (tool) => tool.keyId !== toolToRemove.keyId || tool.tool !== toolToRemove.tool
            );
        },

        toolToDo: (state, action) => {
            const { tool, keyId, id } = action.payload;
            const existingToolIndex = state.toolWorking.findIndex(
                (t) => t.tool === tool && t.keyId === keyId
            );
            if (existingToolIndex !== -1) {
                state.toolWorking[existingToolIndex].toolState = 'to-do';
                if (id) state.toolWorking[existingToolIndex].id = id;
            } else {
                state.toolWorking.push({ tool, keyId, id, toolState: 'to-do' });
            }
        },
        toolInProgress: (state, action) => {
            const { tool, keyId } = action.payload;
            const existingToolIndex = state.toolWorking.findIndex(
                (t) => t.tool === tool && t.keyId === keyId
            );
            if (existingToolIndex !== -1) {
                state.toolWorking[existingToolIndex].toolState = 'in-progress';
            } else {
                state.toolWorking.push({ tool, keyId, toolState: 'in-progress' });
            }
        },

        finishTool: (state, action) => {
            const { tool, keyId } = action.payload;
            const existingToolIndex = state.toolWorking.findIndex(
                (t) => t.tool === tool && t.keyId === keyId
            );
            if (existingToolIndex !== -1) {
                state.toolWorking[existingToolIndex].toolState = 'done';
            } else {
                state.toolWorking.push({ tool, keyId, toolState: 'done' });
            }
        },

        addTriggerWorking: (state, action) => {
            const {keyId, id, toolId, triggers, currentEnviroment} = action.payload;
            if (!state.triggerWorking.find(tw => tw.id === id && tw.keyId === keyId)) {
                state.triggerWorking.push({keyId, id, toolId, triggers, currentEnviroment});
            };
        },
        removeTriggerWorking: (state, action) => {
            const { keyId, id } = action.payload;
            state.triggerWorking = state.triggerWorking.filter(
                (tw) => tw.keyId !== keyId || tw.id !== id
            );
        },

        putInTriggerWorking: (state, action) => {
            const { keyId, id, triggers, currentEnviroment } = action.payload;
            const existingTriggerIndex = state.triggerWorking.findIndex(
                (tw) => tw.keyId === keyId && tw.id === id
            );
            if (existingTriggerIndex !== -1) {
                state.triggerWorking[existingTriggerIndex].triggers = triggers;
                state.triggerWorking[existingTriggerIndex].currentEnviroment = currentEnviroment;
            }
        },
    }

});

export const { addTool, removeTool, toolToDo, toolInProgress, finishTool, addTriggerWorking, removeTriggerWorking, putInTriggerWorking } = toolsSlice.actions;
export default toolsSlice.reducer;