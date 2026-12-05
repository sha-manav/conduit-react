import type { RouteObject } from 'react-router-dom';
import { ProfilePage } from './ProfilePage';

const routes: RouteObject[] = [
  { path: 'profile/:username', element: <ProfilePage favorites={false} /> },
  { path: 'profile/:username/favorites', element: <ProfilePage favorites={true} /> },
];

export default routes;
