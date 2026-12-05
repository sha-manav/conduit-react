import type { RouteObject } from 'react-router-dom';
import { RequireAuth, useAuth } from '../../shared/auth';
import { SettingsPage } from './SettingsPage';

// In 'unavailable' mode (user fetch failed with 5xx/network) the page still renders.
function SettingsRoute() {
  const { status } = useAuth();
  if (status === 'unavailable') return <SettingsPage />;
  return (
    <RequireAuth>
      <SettingsPage />
    </RequireAuth>
  );
}

const routes: RouteObject[] = [{ path: 'settings', element: <SettingsRoute /> }];

export default routes;
