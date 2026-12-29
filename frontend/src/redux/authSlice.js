import { createSlice, isAnyOf } from '@reduxjs/toolkit';
import { signedOut } from './actions.js';
import userApi from './userApi.js';

const {
  me, login, register, updateProfile, deletePhoto, deleteResume, addPortfolioItem, updatePortfolioItem,
  reorderPortfolio, deletePortfolioItem,
} = userApi.endpoints;

// `ready` turns true once we know whether somebody is signed in. `error` holds the reason
// when the API couldn't say. That is not the same as being signed out.
const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, ready: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(signedOut, (state) => {
        state.user = null;
        state.ready = true;
      })
      .addMatcher(me.matchPending, (state) => {
        state.error = null;
      })
      .addMatcher(me.matchRejected, (state, { payload }) => {
        if (payload?.status === 401) state.ready = true;
        else if (payload) state.error = payload;
      })
      .addMatcher(isAnyOf(login.matchFulfilled, register.matchFulfilled), (state, { payload }) => {
        state.user = payload.user;
        state.ready = true;
        state.error = null;
      })
      .addMatcher(
        isAnyOf(
          me.matchFulfilled, updateProfile.matchFulfilled, deletePhoto.matchFulfilled, deleteResume.matchFulfilled,
          addPortfolioItem.matchFulfilled, updatePortfolioItem.matchFulfilled, reorderPortfolio.matchFulfilled,
          deletePortfolioItem.matchFulfilled,
        ),
        (state, { payload }) => {
          state.user = payload;
          state.ready = true;
        },
      );
  },
});

export default authSlice.reducer;
