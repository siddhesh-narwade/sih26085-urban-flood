# Deploying the dashboard with Vercel

The frontend is deployed to Vercel and the FastAPI backend runs as a Render web
service. This keeps the existing dashboard and API behavior while avoiding
serverless execution for the simulation backend.

## 1. Deploy the backend to Render

1. In Render, create a Blueprint from this repository and use the root
   `render.yaml`.
2. Wait for the service health check to pass.
3. Copy the service's public origin, for example
   `https://sih26085-urban-flood-api.onrender.com`.
4. If live MOSDAC syncing is needed, add `MOSDAC_USERNAME` and
   `MOSDAC_PASSWORD` as secret environment variables on the Render service.
   Do not add these credentials to the repository or to Vercel.

The checked-in simulation datasets are deployed with the backend. On Render's
free plan, the service may spin down when idle, and files downloaded by live
MOSDAC syncing are not guaranteed to persist across restarts. Persistent live
data storage requires a persistent disk or external storage.

## 2. Deploy the frontend to Vercel

1. Import the same repository into Vercel.
2. Set the project **Root Directory** to `frontend`.
3. Use the build command `npm run build` and output directory `dist`.
4. Add the environment variable `VITE_API_BASE_URL` with the Render service
   origin only (no trailing slash and no `/api`), for example
   `https://sih26085-urban-flood-api.onrender.com`.
5. Redeploy after setting the environment variable.

The frontend appends `/api` automatically. Without this variable, the existing
local `/api` behavior is preserved and Vite continues to proxy API requests to
the local backend during development.

## Verify

- Open `https://<render-service>.onrender.com/api/data/health` and confirm it
  returns the backend health response.
- Open the Vercel deployment and check that the map, scenarios, and API-backed
  panels load.
