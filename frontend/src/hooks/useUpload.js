import { useState } from 'react';
import { prepareFile } from '../utils/files.js';

// Checks and compresses a file, sends it, and reports how far it is.
// `send(file, onProgress)` does the request. `run` resolves to true when it worked.
const useUpload = (kinds) => {
  const [state, setState] = useState({ busy: false, value: 0, label: '', error: '' });

  const run = async (original, send) => {
    setState({ busy: true, value: 0, label: 'Preparing', error: '' });
    try {
      const file = await prepareFile(original, kinds);
      await send(file, (value) => setState({
        // The server still has to store the file after the last byte arrives.
        busy: true, value, label: value < 1 ? `Uploading ${Math.round(value * 100)}%` : 'Saving', error: '',
      }));
      setState({ busy: false, value: 1, label: 'Done', error: '' });
      return true;
    } catch (error) {
      setState({ busy: false, value: 0, label: '', error: error.message });
      return false;
    }
  };

  const fail = (error) => setState({ busy: false, value: 0, label: '', error });
  return { ...state, run, fail };
};

export default useUpload;
