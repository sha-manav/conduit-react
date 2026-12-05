import type { RouteObject } from 'react-router-dom';
import { GuestOnly } from '../../shared/auth';
import { AuthPage } from './AuthPage';

const routes: RouteObject[] = [
  {
    path: 'login',
    element: (
      <GuestOnly>
        <AuthPage mode="login" />
      </GuestOnly>
    ),
  },
  {
    path: 'register',
    element: (
      <GuestOnly>
        <AuthPage mode="register" />
      </GuestOnly>
    ),
  },
];

export default routes;
