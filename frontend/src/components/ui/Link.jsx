import { Link as RouterLink } from 'react-router-dom';

// Every link in the app moves between pages with the same transition.
const Link = (props) => <RouterLink viewTransition {...props} />;

export default Link;
