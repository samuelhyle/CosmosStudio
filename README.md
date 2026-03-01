
# COSMOS — Visual Pipeline Studio (Starter)

Now with **SDXL mock image node** and **project export/import + local save**.

## Structure
- `services/cosmos-api` — FastAPI mock runner
  - `POST /run` (execute pipeline)
  - `POST /node/sdxl` (generate SDXL mock PNG)
- `apps/web` — Next.js + React Flow editor
  - SDXL node with in-node **Generate** button
  - Export/Import pipeline JSON
  - Save/Load local projects (localStorage)

## Local Dev
1) API
```
cd services/cosmos-api
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8011
```
2) Web
```
cd apps/web
npm install
COSMOS_API_URL=http://localhost:8011 npm run dev
```
Open http://localhost:3001/studio
