# Deploy COSMOS

## Vercel (Web)
1. Import repo in Vercel → set **Root Directory** to `/apps/web`
2. Add env: `COSMOS_API_URL=https://<api-host>`
3. Deploy

## Render (API)
1. Create a **Web Service** from `/services/cosmos-api`
2. Start command: `uvicorn app.main:app --host 0.0.0.0 --port 8011`
3. Add envs as needed.

Tip: Allow CORS from your Vercel domain in the API.
