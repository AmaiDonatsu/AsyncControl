import { createSlice } from "@reduxjs/toolkit";
const signalsInterComponentsSlice = createSlice({
  name: "signalsInterComponents",
  initialState: {
    signalToMonitor: "",
    signalToConsole: "",
  },
  reducers: {
    setSignalToMonitor: (state, action) => {
      state.signalToMonitor = action.payload;
    },
    setSignalToConsole: (state, action) => {
      state.signalToConsole = action.payload;
    },
  },
},);

export const { setSignalToMonitor, setSignalToConsole } = signalsInterComponentsSlice.actions;
export default signalsInterComponentsSlice.reducer;