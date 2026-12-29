import usePageTitle from '../../hooks/usePageTitle.js';
import BusStop from '../shared/BusStop.jsx';

// The form on one side, and the bus stop on the other. `view` and `words` are for the stop.
const AuthPage = ({ title, pageTitle, lead, view, words, children }) => {
  usePageTitle(pageTitle);
  return (
    <section className="split">
      <div className="pane">
        <div>
          <h1 className="text-section">{title}</h1>
          <p className="mt-4 mb-8 text-lead text-muted">{lead}</p>
          {children}
        </div>
      </div>
      <BusStop view={view} words={words} half className="tone-deep" />
    </section>
  );
};

export default AuthPage;
