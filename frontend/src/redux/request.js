import axios from 'axios';
import { signedOut } from './actions.js';
import { serverReady, serverSlow } from './serverSlice.js';

const SLOW_AFTER = 2500;
const RETRY_EVERY = 3000;
// A sleeping free server can need a minute to start.
const GIVE_UP_AFTER = 80000;

const wait = (ms, signal) => new Promise((resolve) => {
  const timer = setTimeout(resolve, ms);
  signal.addEventListener('abort', () => {
    clearTimeout(timer);
    resolve();
  }, { once: true });
});

const toError = ({ response }) => {
  const body = response?.data;
  // A proxy in front of a stopped server answers with a web page, not JSON.
  const fromApi = typeof body?.message === 'string';
  if (!fromApi) {
    return { status: 0, message: 'We can’t reach the server. Check your connection and try again.' };
  }
  return { status: response.status, message: body.message, fields: body.errors };
};

const send = async ({ url, method = 'get', data, params, onProgress }, signal) => {
  try {
    const response = await axios.request({
      url,
      method,
      data,
      params,
      signal,
      onUploadProgress: onProgress && (({ loaded, total }) => onProgress(total ? loaded / total : 0)),
    });
    if (typeof response.data !== 'object') throw { response };
    return { data: response.data };
  } catch (error) {
    return { error: toError(error) };
  }
};

// How RTK Query talks to the API. Reads wait for a server that is still starting.
const request = async (args, { signal, dispatch, getState }) => {
  const isRead = !args.method || args.method === 'get';
  const started = Date.now();
  const slowTimer = setTimeout(() => {
    if (getState().server !== 'ready') dispatch(serverSlow());
  }, SLOW_AFTER);

  let result = await send(args, signal);
  while (
    result.error?.status === 0 && isRead && getState().server !== 'ready'
    && Date.now() - started < GIVE_UP_AFTER && !signal.aborted
  ) {
    await wait(RETRY_EVERY, signal);
    result = await send(args, signal);
  }
  clearTimeout(slowTimer);

  // Any answer from the API, even an error, means that it is awake.
  if (result.error?.status !== 0 && getState().server !== 'ready') dispatch(serverReady());
  if (result.error?.status === 401 && getState().auth.user) {
    if (isRead) dispatch(signedOut());
    // Stay on the page after a failed save, so nothing they typed is lost.
    else result.error.message = 'Your session has ended. Sign in again in a new tab, then come back and try once more.';
  }
  return result;
};

export default request;
