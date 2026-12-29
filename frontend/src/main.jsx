import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App.jsx';
import './index.css';
import store from './redux/store.js';
import userApi from './redux/userApi.js';
import startPointerEffects from './utils/pointer.js';
import { applyTheme, savedTheme } from './utils/theme.js';

applyTheme(savedTheme());
startPointerEffects();

try {
  // Older versions kept the whole store here, including applicants' details.
  localStorage.removeItem('persist:root');
} catch {
  // Storage is blocked, so there is nothing to remove.
}

// The page appears straight away. The answer to "who is signed in?" fills in after it.
store.dispatch(userApi.endpoints.me.initiate(undefined, { subscribe: false }));

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
