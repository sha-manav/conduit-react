import type { RouteObject } from 'react-router-dom';
import { HomePage } from './HomePage';

const routes: RouteObject[] = [
  { index: true, element: <HomePage /> },
  { path: 'tag/:tag', element: <HomePage /> },
];

export default routes;
