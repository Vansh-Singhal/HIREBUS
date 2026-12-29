import { plural } from '../../utils/format.js';
import Photo from '../media/Photo.jsx';
import Avatar from '../ui/Avatar.jsx';
import Link from '../ui/Link.jsx';

const CompanyCard = ({ company }) => (
  <li className="company-card group relative flex flex-col overflow-hidden rounded-panel border-2 border-hairline bg-surface">
    {company.cover ? (
      <div className="media-tile overflow-hidden">
        <Photo item={company.cover} alt="" sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="aspect-video w-full object-cover" />
      </div>
    ) : (
      <div aria-hidden="true" className="flex aspect-video items-center bg-sunken">
        <span className="h-1.5 w-full bg-hairline" />
      </div>
    )}
    <div className="flex grow gap-4 p-5">
      <Avatar name={company.name} sizes={company.logo} shape="company" className="relative -mt-12" />
      <div className="min-w-0">
        <h2 className="text-lead leading-tight font-extrabold break-words">
          <Link to={`/company/${company._id}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
            {company.name}
          </Link>
        </h2>
        <p className="mt-1 text-small text-muted">{company.location}</p>
        <p className="mt-2 text-small font-bold">{company.jobCount ? plural(company.jobCount, 'open job') : 'No open jobs'}</p>
      </div>
    </div>
  </li>
);

export default CompanyCard;
