// Vercel serverless entrypoint for the existing Express-compatible chat handler.
// Keeping the implementation in src/server/api/chat/POST.ts lets local dev and
// production deployments share the same provider streaming logic.
export { default } from '../src/server/api/chat/POST';
