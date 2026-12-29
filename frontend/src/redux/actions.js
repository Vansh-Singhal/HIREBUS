import { createAction } from '@reduxjs/toolkit';

// The session ended, because the person signed out or because it expired.
export const signedOut = createAction('auth/signedOut');
