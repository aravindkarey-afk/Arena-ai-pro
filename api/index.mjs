// Vercel Serverless Function entry for every `/api/*` request.
//
// Used when the Vercel project's Root Directory is the repository root: the app
// itself lives in `My_AI_Arena/`, and the root `vercel.json` builds it there
// and serves `My_AI_Arena/dist/client` as the static output.
//
// See `My_AI_Arena/api/index.mjs` for how the bundle behaves under Vercel and
// why the function must stay a single `index` rather than a `[...path]`
// catch-all.
import app from '../My_AI_Arena/dist/server.bundle.mjs';

export default app;
