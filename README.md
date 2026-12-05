# conduit-react

Conduit (RealWorld) rewritten in React + TypeScript + Vite.

## Run

```sh
npm install
npm run dev        # http://localhost:3000
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server on port 3000 |
| `npm run build` | Type-check and production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run typecheck` | `tsc -b --noEmit` |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npx playwright test` | RealWorld e2e suite in `e2e/` (starts `npm run dev` if needed) |

## Layout

- `src/app`: router and providers. Routes are discovered from `src/features/*/routes.tsx`.
- `src/shared`: typed API client, auth, UI pieces, layout and markdown.
- `src/features/<name>`: one folder per page group. Each exports `RouteObject[]` from `routes.tsx`.

The API base URL is `https://api.realworld.show/api` (override with `VITE_API_URL`).
