import { useState } from 'react';

// The job that was opened last, so that its row is the chosen one after going back.
let lastOpened = null;
export const rememberJob = (id) => {
  lastOpened = id;
};

// Which job of a list is pointed at.
const useChosenJob = (jobs = []) => {
  const [id, setId] = useState(lastOpened);
  return [jobs.find((job) => job._id === id) ?? jobs[0], setId];
};

export default useChosenJob;
