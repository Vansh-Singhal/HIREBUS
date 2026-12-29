import { Suspense, useEffect, useRef } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { LoadingRows } from '../ui/States.jsx';
import Toasts from '../ui/Toasts.jsx';
import Footer from './Footer.jsx';
import Header from './Header.jsx';
import WakeNotice from './WakeNotice.jsx';

// Every page opened by its address has the key "default", so those go by address. Otherwise one
// page would open at the place where another was left.
const scrollKey = ({ key, pathname, search }) => (key === 'default' ? pathname + search : key);

const Layout = ({ children = <Outlet /> }) => {
  const { pathname } = useLocation();
  const main = useRef(null);
  const previous = useRef(pathname);

  // Moving to another page puts the keyboard and screen reader at its start.
  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    main.current.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only z-50 rounded-control bg-signal px-4 py-3 font-bold text-on-signal focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <Header />
      <WakeNotice />
      {/* Fills the screen, so the footer never moves into view and out again while a page loads. */}
      <main id="main" ref={main} tabIndex={-1} className="min-h-[calc(100dvh-4rem)] grow outline-none">
        <Suspense fallback={<div className="wrap pt-12"><LoadingRows /></div>}>
          {children}
        </Suspense>
      </main>
      <Footer />
      <Toasts />
      <ScrollRestoration getKey={scrollKey} />
    </div>
  );
};

export default Layout;
