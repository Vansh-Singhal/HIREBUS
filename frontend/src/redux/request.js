import axios from 'axios';
import { signedOut } from './actions.js';
import toast from '../utils/toast.js';
import { serverReady, serverSlow, serverUnknown } from './serverSlice.js';

const SLOW_AFTER = 2500;
const RETRY_EVERY = 3000;
// A sleeping free server can need a minute to start.
const GIVE_UP_AFTER = 80000;
// Without any sign of life for this long, a request has failed. Storing a file takes longer.
const ANSWER_WITHIN = 30000;
const STORE_WITHIN = 100000;

// Render's free server sleeps after 15 minutes without a visit.
const MAY_SLEEP_AFTER = 10 * 60 * 1000;
let lastAnswer = 0;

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

const tooSlow = (method) => ({
  status: 0,
  message: method === 'get'
    ? 'The server is taking too long to answer. Please try again.'
    : 'The server took too long to answer. Check whether your change was saved before you try again.',
});

const hasFile = (data) => data instanceof FormData && [...data.values()].some((value) => value instanceof File);

const send = async ({ url, method = 'get', data, params, onProgress }, { signal, limit, account }) => {
  const silence = new AbortController();
  let timer;
  // Starts again with every part of an upload that leaves, however slow the connection is.
  const expectAnswer = () => {
    clearTimeout(timer);
    timer = setTimeout(() => silence.abort(), limit);
  };
  expectAnswer();
  try {
    const response = await axios.request({
      url,
      method,
      data,
      params,
      // The server refuses the request if somebody else has signed in from another tab.
      headers: account && { 'X-Account': account },
      signal: AbortSignal.any([signal, silence.signal]),
      onUploadProgress: ({ loaded, total }) => {
        expectAnswer();
        onProgress?.(total ? loaded / total : 0);
      },
    });
    if (typeof response.data !== 'object') throw { response };
    return { data: response.data };
  } catch (error) {
    return { error: silence.signal.aborted ? tooSlow(method) : toError(error) };
  } finally {
    clearTimeout(timer);
  }
};

// How RTK Query talks to the API. Reads wait for a server that is still starting.
const request = async (args, { signal, dispatch, getState }) => {
  const isRead = !args.method || args.method === 'get';
  const started = Date.now();
  if (getState().server === 'ready' && started - lastAnswer > MAY_SLEEP_AFTER) dispatch(serverUnknown());
  const slowTimer = setTimeout(() => {
    if (getState().server !== 'ready') dispatch(serverSlow());
  }, SLOW_AFTER);

  const limit = () => {
    const storing = hasFile(args.data);
    if (getState().server !== 'ready') return storing ? GIVE_UP_AFTER + STORE_WITHIN : GIVE_UP_AFTER;
    return storing ? STORE_WITHIN : ANSWER_WITHIN;
  };
  const account = getState().auth.user?._id;
  let result = await send(args, { signal, limit: limit(), account });
  while (
    result.error?.status === 0 && isRead && getState().server !== 'ready'
    && Date.now() - started < GIVE_UP_AFTER && !signal.aborted
  ) {
    await wait(RETRY_EVERY, signal);
    result = await send(args, { signal, limit: limit(), account });
  }
  clearTimeout(slowTimer);

  // Any answer from the API, even an error, means that it is awake.
  if (result.error?.status !== 0) {
    lastAnswer = Date.now();
    if (getState().server !== 'ready') dispatch(serverReady());
  }
  if (result.error?.status === 401 && getState().auth.user) {
    if (isRead) {
      dispatch(signedOut());
      toast.error('Your session has ended. Please sign in again.');
    }
    // Stay on the page after a failed save, so nothing they typed is lost.
    else result.error.message = 'Your session has ended. Sign in again in a new tab, then come back and try once more.';
  }
  return result;
};

export default request;
