import usePageTitle from '../../../hooks/usePageTitle.js';
import useUser from '../../../hooks/useUser.js';
import CandidateDetails, { ContactLinks } from '../../shared/CandidateDetails.jsx';
import Avatar from '../../ui/Avatar.jsx';
import Button from '../../ui/Button.jsx';

const Profile = () => {
  usePageTitle('Profile');
  const { user, isStudent } = useUser();

  return (
    <div className="wrap page">
      <header className="mb-16 flex flex-wrap items-center gap-x-9 gap-y-6">
        <div style={{ viewTransitionName: 'avatar' }}><Avatar name={user.fullname} sizes={user.profile.photo} size="xl" /></div>
        <div className="min-w-0 grow basis-72">
          <h1 className="w-fit text-section" style={{ viewTransitionName: 'person' }}>{user.fullname}</h1>
          <div className="mt-4"><ContactLinks person={user} /></div>
        </div>
        <Button variant="soft" to="/profile/edit">Edit profile</Button>
      </header>
      {isStudent
        ? <CandidateDetails person={user} emptyText="Nothing here yet. Recruiters see this when you apply." />
        : (
          <div className="flex flex-wrap gap-2">
            <Button to="/admin/jobs">Your jobs</Button>
            <Button variant="soft" to="/admin/company">Your companies</Button>
          </div>
        )}
    </div>
  );
};

export default Profile;
