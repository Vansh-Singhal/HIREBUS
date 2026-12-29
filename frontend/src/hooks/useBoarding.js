import { useState } from 'react';
import useStop from './useStop.js';

// Signing in opens the doors of the bus before the next page. `isBoarding` is true from the
// request until the doors are open.
const useBoarding = (request) => {
  const stop = useStop();
  const [isBoarding, setIsBoarding] = useState(false);
  const board = async (values) => {
    setIsBoarding(true);
    try {
      await request(values);
      await stop?.openDoors();
    } finally {
      setIsBoarding(false);
    }
  };
  return { isBoarding, board };
};

export default useBoarding;
