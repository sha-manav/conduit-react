import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { Layout } from '../shared/layout';
import { PlaceholderSettings } from './PlaceholderSettings';

const modules = import.meta.glob<{ default: RouteObject[] }>('../features/*/routes.tsx', {
  eager: true,
});

const children = Object.values(modules).flatMap((m) => m.default);

if (!children.some((route) => route.path === 'settings')) {
  children.push({ path: 'settings', element: <PlaceholderSettings /> });
}

export const router = createBrowserRouter([{ path: '/', element: <Layout />, children }]);
