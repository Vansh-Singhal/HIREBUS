import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { signedOut } from './actions.js';
import api from './api.js';
import auth from './authSlice.js';
import server from './serverSlice.js';

// Drops everything that was fetched, so the next person sees nothing from this one.
const listener = createListenerMiddleware();
listener.startListening({
  actionCreator: signedOut,
  effect: (action, { dispatch }) => dispatch(api.util.resetApiState()),
});

const store = configureStore({
  reducer: { auth, server, [api.reducerPath]: api.reducer },
  middleware: (getDefault) => getDefault().prepend(listener.middleware).concat(api.middleware),
});

setupListeners(store.dispatch);

export default store;
