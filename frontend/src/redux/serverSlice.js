import { createSlice } from '@reduxjs/toolkit';

// 'unknown' until the API first answers, 'slow' if that takes a while, then 'ready'.
// It is 'unknown' again after a long pause, when a free server may have gone to sleep.
const serverSlice = createSlice({
  name: 'server',
  initialState: 'unknown',
  reducers: {
    serverUnknown: () => 'unknown',
    serverSlow: () => 'slow',
    serverReady: () => 'ready',
  },
});

export const { serverUnknown, serverSlow, serverReady } = serverSlice.actions;
export default serverSlice.reducer;
