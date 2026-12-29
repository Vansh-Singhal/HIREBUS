import { initials } from '../../utils/format.js';
import Photo from './Photo.jsx';

// Where a job or a company has no picture, or it has gone, its initials take the place.
export const NoPicture = ({ name = '', ...props }) => <span aria-hidden="true" className="no-picture" {...props}>{initials(name)}</span>;

// The company picture that goes with a job.
const JobPicture = ({ job, style, ...props }) => (job.picture
  ? <Photo key={job.picture._id} item={job.picture} alt="" style={style} fallback={<NoPicture name={job.company?.name} style={style} />} {...props} />
  : <NoPicture name={job.company?.name} style={style} />);

export default JobPicture;
