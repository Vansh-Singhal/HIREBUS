import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import useStop from '../../hooks/useStop.js';
import { useGetJobsQuery } from '../../redux/jobApi.js';
import { city, jobPreview } from '../../utils/format.js';

// The home page asks for the same jobs, so this is usually no extra request.
const NEWEST = { limit: 10 };

// The 3D bus stop, or a picture of it on computers that can't draw it. See scene/busStop.js
// for the views. `words` go on the board and the bus in place of the newest jobs.
const BusStop = ({ view = 'hero', half = false, words, className = '' }) => {
  const stage = useRef(null);
  const stop = useStop();
  const navigate = useNavigate();
  // At the door there is no board to read.
  const { data } = useGetJobsQuery(NEWEST, { skip: !stop || view === 'door' });

  // The newest jobs are the buses, and the rows on the departure board.
  useEffect(() => {
    if (!stop || !data) return;
    const buses = data.jobs.map((job) => ({ ...job, place: city(job.location) }));
    stop.setJobs(buses, (job) => navigate(`/job/${job._id}`, { viewTransition: true, state: { preview: jobPreview(job) } }));
  }, [stop, data, navigate]);

  useEffect(() => stop?.mount(stage.current), [stop]);
  useEffect(() => stop?.setView(view, stage.current), [stop, view]);
  useEffect(() => {
    if (words) stop?.setWords(words);
  }, [stop, words]);

  return (
    <div
      ref={stage}
      aria-hidden="true"
      data-view={view}
      data-half={half || undefined}
      className={`stage ${stop === null ? 'is-still' : ''} ${className}`}
    />
  );
};

export default BusStop;
