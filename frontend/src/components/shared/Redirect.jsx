import { useEffect } from 'react';
import { useLocation, useNavigate, useNavigation } from 'react-router-dom';
import { isLeaving } from '../../utils/navigation.js';
import { LoadingRows } from '../ui/States.jsx';

// Sends people on, unless they have just chosen another page themselves.
const Redirect = ({ to, from }) => {
  const navigate = useNavigate();
  // Asks again when the other page has opened, if this is still on screen then.
  const { state } = useNavigation();
  const { key, pathname } = useLocation();

  useEffect(() => {
    if (!isLeaving(pathname)) navigate(to, { replace: true, state: from && { from } });
  }, [navigate, to, from, state, key, pathname]);

  return <div className="wrap pt-12"><LoadingRows /></div>;
};

export default Redirect;
