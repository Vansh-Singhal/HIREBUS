import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import RequireRole from './components/auth/RequireRole.jsx';
import Home from './components/Pages/Home/Home.jsx';
import Jobs from './components/Pages/Jobs/Jobs.jsx';
import NotFound from './components/Pages/NotFound.jsx';
import RouteError from './components/Pages/RouteError.jsx';
import Layout from './components/shared/Layout.jsx';
import { LoadingRows } from './components/ui/States.jsx';
import { setRouter } from './utils/navigation.js';

// Loads a page's code when it is first opened.
const page = (load, name = 'default') => async () => ({ Component: (await load())[name] });

// The two pages that most visits start on come with the app.
const router = createBrowserRouter([
  {
    element: <Layout />,
    // While the first page's code downloads.
    hydrateFallbackElement: <Layout><div className="wrap pt-12"><LoadingRows /></div></Layout>,
    // Only if the header or footer itself fails.
    errorElement: <main><RouteError /></main>,
    // A page that fails leaves the header and footer working.
    children: [{ errorElement: <RouteError />, children: [
      { path: '/', element: <Home /> },
      { path: '/login', lazy: page(() => import('./components/auth/Login.jsx')) },
      { path: '/signup', lazy: page(() => import('./components/auth/Signup.jsx')) },
      { path: '/jobs', element: <Jobs /> },
      { path: '/job/:id', lazy: page(() => import('./components/Pages/JobPage/JobPage.jsx')) },
      { path: '/browse', lazy: page(() => import('./components/Pages/Company/Companies.jsx')) },
      { path: '/company/:id', lazy: page(() => import('./components/Pages/Company/CompanyPage.jsx')) },
      { path: '/about', lazy: page(() => import('./components/Pages/About/About.jsx')) },
      {
        element: <RequireRole />,
        children: [
          { path: '/profile', lazy: page(() => import('./components/Pages/Profile/Profile.jsx')) },
          { path: '/profile/edit', lazy: page(() => import('./components/Pages/Profile/ProfileEdit.jsx')) },
        ],
      },
      {
        element: <RequireRole role="student" />,
        children: [
          { path: '/saved', lazy: page(() => import('./components/Pages/Applications/Saved.jsx')) },
          { path: '/applications', lazy: page(() => import('./components/Pages/Applications/Applications.jsx')) },
        ],
      },
      {
        element: <RequireRole role="recruiter" />,
        children: [
          { path: '/admin/jobs', lazy: page(() => import('./components/Pages/AdminPages/MyJobs.jsx')) },
          { path: '/admin/job/create', lazy: page(() => import('./components/Pages/AdminPages/JobForm.jsx')) },
          { path: '/admin/job/:id/edit', lazy: page(() => import('./components/Pages/AdminPages/JobForm.jsx')) },
          { path: '/admin/job/applications/:job', lazy: page(() => import('./components/Pages/AdminPages/Applicants.jsx')) },
          { path: '/admin/company', lazy: page(() => import('./components/Pages/AdminPages/MyCompanies.jsx')) },
          { path: '/admin/company/create', lazy: page(() => import('./components/Pages/AdminPages/CompanyForm.jsx'), 'CreateCompany') },
          { path: '/admin/company/:id/edit', lazy: page(() => import('./components/Pages/AdminPages/CompanyForm.jsx'), 'EditCompany') },
        ],
      },
      { path: '*', element: <NotFound /> },
    ] }],
  },
]);

setRouter(router);

const App = () => <RouterProvider router={router} />;

export default App;
