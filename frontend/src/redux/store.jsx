import { combineReducers, configureStore } from '@reduxjs/toolkit';
import applicationSlice from './applicationSlice.jsx';
import authSlice, { setUser } from './authSlice.jsx';
import companySlice from './companySlice.jsx';
import jobSlice from './jobSlice.jsx';

const appReducer = combineReducers({
    auth: authSlice,
    jobs: jobSlice,
    company: companySlice,
    application: applicationSlice,
});

// Signing out clears everything, so the next person sees nothing from this one.
const rootReducer = (state, action) => {
    const signedOut = setUser.match(action) && action.payload === null;
    return appReducer(signedOut ? undefined : state, action);
};

const store = configureStore({ reducer: rootReducer });

export default store;
