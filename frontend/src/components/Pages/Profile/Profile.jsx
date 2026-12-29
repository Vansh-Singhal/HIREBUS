import { useState } from 'react';
import { LuFileText, LuPencil } from 'react-icons/lu';
import usePageTitle from '../../../hooks/usePageTitle.js';
import useUser from '../../../hooks/useUser.js';
import ResumePreview from '../../media/ResumePreview.jsx';
import CandidateDetails, { ContactLinks } from '../../shared/CandidateDetails.jsx';
import Avatar from '../../ui/Avatar.jsx';
import Button from '../../ui/Button.jsx';

const Profile = () => {
  usePageTitle('Profile');
  const { user, isStudent } = useUser();
  const [showResume, setShowResume] = useState(false);

  return (
    <div className="wrap max-w-4xl">
      <header className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-5 pt-8 sm:pt-12">
        <Avatar name={user.fullname} sizes={user.profile.photo} size="lg" />
        <div className="min-w-0 grow basis-64">
          <h1 className="text-title break-words">{user.fullname}</h1>
          <div className="mt-2"><ContactLinks person={user} /></div>
        </div>
        <Button icon={LuPencil} to="/profile/edit">Edit profile</Button>
      </header>
      {isStudent ? (
        <CandidateDetails
          person={user}
          emptyText="Nothing here yet. Recruiters see this when you apply."
          resume={showResume
            ? <ResumePreview userId={user._id} name={user.fullname} />
            : <Button icon={LuFileText} onClick={() => setShowResume(true)}>Preview {user.profile.resume?.name}</Button>}
        />
      ) : (
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" to="/admin/jobs">Your jobs</Button>
          <Button to="/admin/company">Your companies</Button>
        </div>
      )}
    </div>
  );
};

export default Profile;
