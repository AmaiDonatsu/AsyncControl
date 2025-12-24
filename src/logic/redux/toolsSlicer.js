import { createSlice } from "@reduxjs/toolkit";
import { add } from "dexie";

const initialState = {
    activeTools: [],
};

// example tool object: {tool: '', keyId: 'keyId'}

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
    },
});

export const { addTool, removeTool } = toolsSlice.actions;

export default toolsSlice.reducer;