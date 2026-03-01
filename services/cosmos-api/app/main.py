from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Dict, Any
import time, uuid, random

app = FastAPI(title="COSMOS API", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

class Node(BaseModel):
    id: str
    type: str
    params: Dict[str, Any] = {}

class Edge(BaseModel):
    source: str
    target: str

class Pipeline(BaseModel):
    nodes: List[Node]
    edges: List[Edge]

class RunResponse(BaseModel):
    run_id: str
    logs: List[str]
    outputs: Dict[str, Any]

@app.get("/health")
def health():
    return {"ok": True, "version": "0.1.0"}

@app.post("/run", response_model=RunResponse)
def run_pipeline(p: Pipeline):
    run_id = str(uuid.uuid4())[:8]
    logs = [f"[{run_id}] starting pipeline with {len(p.nodes)} nodes"]
    store = {}

    # simple topological order via input sequence (not robust; demo only)
    id_to_node = {n.id: n for n in p.nodes}
    incoming = {n.id: 0 for n in p.nodes}
    for e in p.edges:
        incoming[e.target] = incoming.get(e.target, 0) + 1
    ready = [nid for nid, deg in incoming.items() if deg == 0]

    visited = set()
    order = []
    while ready:
        nid = ready.pop(0)
        order.append(nid)
        for e in p.edges:
            if e.source == nid:
                incoming[e.target] -= 1
                if incoming[e.target] == 0:
                    ready.append(e.target)

    if len(order) != len(p.nodes):
        logs.append(f"[{run_id}] warning: cycle detected or disconnected graph; using input order")
        order = [n.id for n in p.nodes]

    for nid in order:
        n = id_to_node[nid]
        t = n.type
        logs.append(f"[{run_id}] node {nid} ({t})")
        time.sleep(0.05)

        if t == "input:text":
            store[nid] = n.params.get("text", "")
        elif t == "llm:prompt":
            inp = _first_input(store, p, nid) or ""
            store[nid] = f"Prompt[{n.params.get('style','default')}]: {inp}"
        elif t == "gen:image:mock":
            seed = int(n.params.get("seed", 0) or random.randint(0, 9999))
            store[nid] = {"image": f"data:image/mock;seed={seed}"}
        elif t == "gen:audio:mock":
            tempo = n.params.get("tempo", 100)
            store[nid] = {"audio": f"data:audio/mock;tempo={tempo}"}
        elif t == "mix:pack":
            ins = _all_inputs(store, p, nid)
            store[nid] = {"bundle": ins}
        elif t == "output":
            store[nid] = _first_input(store, p, nid)
        else:
            store[nid] = _first_input(store, p, nid)

    outputs = {n.id: store.get(n.id) for n in p.nodes if n.type == "output"}
    logs.append(f"[{run_id}] finished")
    return RunResponse(run_id=run_id, logs=logs, outputs=outputs)

def _first_input(store, p: Pipeline, nid: str):
    for e in p.edges:
        if e.target == nid and e.source in store:
            return store[e.source]
    return None

def _all_inputs(store, p: Pipeline, nid: str):
    outs = []
    for e in p.edges:
        if e.target == nid and e.source in store:
            outs.append(store[e.source])
    return outs


from pydantic import BaseModel

class SDXLRequest(BaseModel):
    prompt: str
    width: int = 768
    height: int = 432

def _mock_sdxl_image(prompt: str, width: int, height: int) -> str:
    # Create a gradient background with prompt text overlay
    img = Image.new("RGB", (width, height), (5,5,7))
    draw = ImageDraw.Draw(img)
    # radial-ish glow bands
    for r, col in [(int(min(width,height)*0.45),(58,134,255)),
                   (int(min(width,height)*0.30),(139,92,246)),
                   (int(min(width,height)*0.15),(255,94,162))]:
        bbox = [width//2 - r, height//2 - r, width//2 + r, height//2 + r]
        draw.ellipse(bbox, outline=col, width=3)
    # prompt text
    txt = (prompt[:60] + "…") if len(prompt) > 60 else prompt
    draw.text((20, height-40), f"SDXL mock: {txt}", fill=(255,255,255))
    buf = BytesIO()
    img.save(buf, format="PNG")
    return base64.b64encode(buf.getvalue()).decode()

@app.post("/node/sdxl")
def node_sdxl(req: SDXLRequest):
    try:
        b64 = _mock_sdxl_image(req.prompt, req.width, req.height)
        return { "image_png_b64": b64 }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
