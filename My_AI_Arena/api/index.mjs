// Vercel Serverless Function entry for every `/api/*` request.
//
// `npm run build` runs `vite build --ssr src/server/entry.ts`, which bundles the
// Express app and all of its dependencies into `dist/server.bundle.mjs`. Vercel
// packages functions after the build command has run, so the bundle exists by
// the time this file is built.
//
// `vercel.json` rewrites `/api/(.*)` to `/api`, and Vercel passes the original
// URL to the function, so Express routes exactly as it does locally. Do not
// replace this with `api/[...path].mjs`: outside Next.js, Vercel compiles that
// as a single dynamic segment (`/api/:path`), so nested routes such as
// `/api/auth/login` never reach it and get Vercel's own 404 instead.
//
// Vercel sets `VERCEL=1`, which makes the bundle skip its long-running server
// boot (SSR template, static file serving, `app.listen()`) and expose only the
// API routes. Pages are served from `dist/client` with an SPA rewrite, so they
// render client-side - see `vercel.json` in this directory.
import app from '../dist/server.bundle.mjs';

export default app;
