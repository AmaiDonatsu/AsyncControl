import { createSlice } from '@reduxjs/toolkit';

export const keysSlicer = createSlice({
  name: 'keys',
  initialState: {
    reservedKeys: [],
    loading: false,
    error: null,
  },
  reducers: {
    fetchReservedKeysStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchReservedKeysSuccess: (state, action) => {
      state.loading = false;
      state.reservedKeys = action.payload;
    },
    fetchReservedKeysFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const {
  fetchReservedKeysStart,
  fetchReservedKeysSuccess,
  fetchReservedKeysFailure,
} = keysSlicer.actions;

export default keysSlicer.reducer;
