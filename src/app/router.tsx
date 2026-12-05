import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { Layout } from '../shared/layout';

const modules = import.meta.glob<{ default: RouteObject[] }>('../features/*/routes.tsx', {
  eager: true,
});

const children = Object.values(modules).flatMap((m) => m.default);

export const router = createBrowserRouter([{ path: '/', element: <Layout />, children }]);
