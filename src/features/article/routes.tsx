import type { RouteObject } from 'react-router-dom';
import { ArticlePage } from './ArticlePage';

const routes: RouteObject[] = [{ path: 'article/:slug', element: <ArticlePage /> }];

export default routes;
