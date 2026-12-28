import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import axios from 'axios';
import { Provider } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import App from './App.jsx';
import './index.css';
import { setUser } from './redux/authSlice.jsx';
import store from './redux/store.jsx';
import { USER_API_ENDPOINT } from './utils/constant.jsx';

// Older versions kept the whole store here, including applicants' details.
localStorage.removeItem('persist:root');

try {
  const { data } = await axios.get(`${USER_API_ENDPOINT}/me`);
  store.dispatch(setUser(data.user));
} catch {
  // The server can't be reached. The app opens signed out.
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
    <ToastContainer hideProgressBar={true} theme="colored" />
  </StrictMode>
);
