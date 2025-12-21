import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    theme: "light",
    modelEmbedder: "google", // "google" o "openai"
    apikeyEmbedder: "",
};
const systemSettingsSlice = createSlice({
    name: "systemSettings",
    initialState,
    reducers: {
        setTheme: (state, action) => {},
        setModelEmbedder: (state, action) => {
            console.log("Setting model embedder to:", action.payload);
            state.modelEmbedder = action.payload;
        },
        setApikeyEmbedder: (state, action) => {
            console.log("Setting API key embedder to:", action.payload);
            state.apikeyEmbedder = action.payload;
        },
    }
});

export const { setTheme, setModelEmbedder, setApikeyEmbedder } = systemSettingsSlice.actions;
export default systemSettingsSlice.reducer;