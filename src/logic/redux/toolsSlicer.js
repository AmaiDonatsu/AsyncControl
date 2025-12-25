import { createSlice } from "@reduxjs/toolkit";
import { add } from "dexie";

const initialState = {
    activeTools: [],
    toolWorking: [],
};

// example tool object: {tool: '', keyId: 'keyId'};
// example working: {tool: '', keyId: 'keyId' , id:'', toolState: 'to-do' || 'in-progress' || 'done'};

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
    },
});

export const { addTool, removeTool, toolToDo, toolInProgress, finishTool } = toolsSlice.actions;

export default toolsSlice.reducer;