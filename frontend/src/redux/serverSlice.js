import { createSlice } from '@reduxjs/toolkit';

// 'unknown' until the API first answers, 'slow' if that takes a while, then 'ready'.
const serverSlice = createSlice({
  name: 'server',
  initialState: 'unknown',
  reducers: {
    serverSlow: () => 'slow',
    serverReady: () => 'ready',
  },
});

export const { serverSlow, serverReady } = serverSlice.actions;
export default serverSlice.reducer;
