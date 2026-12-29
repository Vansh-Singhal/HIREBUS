import { createSlice, isAnyOf } from '@reduxjs/toolkit';
import { signedOut } from './actions.js';
import userApi from './userApi.js';

const {
  me, login, register, updateProfile, deletePhoto, deleteResume, addPortfolioItem, updatePortfolioItem,
  reorderPortfolio, deletePortfolioItem,
} = userApi.endpoints;

// `ready` turns true once we know whether somebody is signed in.
const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, ready: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(signedOut, (state) => {
        state.user = null;
        state.ready = true;
      })
      .addMatcher(me.matchRejected, (state) => {
        state.ready = true;
      })
      .addMatcher(isAnyOf(login.matchFulfilled, register.matchFulfilled), (state, { payload }) => {
        state.user = payload.user;
        state.ready = true;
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
