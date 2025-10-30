import { lazy, Suspense, useMemo } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from './layout/Layout';
import { LoadingScreen } from './components/LoadingScreen';
import { useWebsocket } from './hooks/useWebsocket';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Users = lazy(() => import('./pages/Users'));
const Templates = lazy(() => import('./pages/Templates'));
const Roles = lazy(() => import('./pages/Roles'));
const Clients = lazy(() => import('./pages/Clients'));
const Org = lazy(() => import('./pages/Org'));

function App() {
  const location = useLocation();
  useWebsocket();
  const routes = useMemo(
    () => (
      <Routes location={location}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="users" element={<Users />} />
          <Route path="templates" element={<Templates />} />
          <Route path="roles" element={<Roles />} />
          <Route path="clients" element={<Clients />} />
          <Route path="org" element={<Org />} />
        </Route>
      </Routes>
    ),
    [location]
  );

  return <Suspense fallback={<LoadingScreen />}>{routes}</Suspense>;
}

export default App;
