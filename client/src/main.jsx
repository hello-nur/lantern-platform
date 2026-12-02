import '@fontsource/cormorant-garamond/latin-400.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-600-italic.css';
import '@fontsource/eb-garamond/latin-400.css';
import '@fontsource/eb-garamond/latin-400-italic.css';
import '@fontsource/eb-garamond/latin-500.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import './theme.css';
import { lazy, StrictMode, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, MemoryRouter, Route, Routes } from 'react-router-dom';
import { DEMO } from './api.js';
import Site from './site/Site.jsx';

const Admin = lazy(() => import('./admin/Admin.jsx'));

// The preview is one hosted page, so the admin opens at #admin instead of /admin.
function DemoRouter({ children }) {
  const [admin, setAdmin] = useState(() => location.hash === '#admin');
  useEffect(() => {
    const f = () => setAdmin(location.hash === '#admin');
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return <MemoryRouter key={String(admin)} initialEntries={[admin ? '/admin' : '/']}>{children}</MemoryRouter>;
}
const Router = DEMO ? DemoRouter : BrowserRouter;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/admin/*" element={<Admin />} />
          <Route path="*" element={<Site />} />
        </Routes>
      </Suspense>
    </Router>
  </StrictMode>,
);
