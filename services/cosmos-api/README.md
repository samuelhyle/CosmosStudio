# COSMOS API (FastAPI)
Mock pipeline runner for the COSMOS node editor.

## Run
```bash
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8011
```
- `POST /run` accepts a simple graph, returns logs + outputs.
