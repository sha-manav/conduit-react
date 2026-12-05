import type { RouteObject } from 'react-router-dom';
import { RequireAuth } from '../../shared/auth';
import { EditorPage } from './EditorPage';

const routes: RouteObject[] = [
  {
    path: 'editor',
    element: (
      <RequireAuth>
        <EditorPage />
      </RequireAuth>
    ),
  },
  {
    path: 'editor/:slug',
    element: (
      <RequireAuth>
        <EditorPage />
      </RequireAuth>
    ),
  },
];

export default routes;
