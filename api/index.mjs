// Vercel Serverless Function entry for `/api` and, through the
// `/api/(.*) -> /api` rewrite in vercel.json, for every `/api/*` request.
//
// Same handler as `api/[...path].mjs`; this file exists so the API still
// resolves if the catch-all route is not picked up. Vercel routes `/api/...`
// to the catch-all first, so this one normally only serves `/api` itself.
//
// Used when the Vercel project's Root Directory is the repository root.
import app from '../My_AI_Arena/dist/server.bundle.mjs';

export default app;
