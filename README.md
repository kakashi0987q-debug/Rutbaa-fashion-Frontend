# Rutbaa Fashion frontend

React + Vite customer-facing site. It calls the backend only through `VITE_API_BASE_URL`; it contains no database connection string, JWT secret, or privileged credential.

## Local development

1. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL=http://localhost:3000`.
2. Run `npm install`, then `npm run dev`.

## Deploy to Vercel

Import this **frontend** folder as a Vercel project. Set `VITE_API_BASE_URL` to the public URL of the separately deployed backend, then redeploy. Build command: `npm run build`; output directory: `dist`.

Products are deliberately empty until an authorized store owner adds real inventory through the API. No placeholder products or reviews are shipped.
