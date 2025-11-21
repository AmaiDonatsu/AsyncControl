import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    theme: "light",
    modelEmbedder: "google", // "google" o "openai"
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
    }
});

export const { setTheme, setModelEmbedder } = systemSettingsSlice.actions;
export default systemSettingsSlice.reducer;