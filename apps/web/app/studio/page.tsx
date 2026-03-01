
'use client';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import ReactFlow, { Background, Controls, MiniMap, addEdge, Connection, Edge, Node, NodeTypes } from 'reactflow';
import 'reactflow/dist/style.css';
import Toolbox from '@/components/Toolbox';
import { InputTextNode, PromptNode, ImageMockNode, SDXLImageNode, AudioMockNode, PackNode, OutputNode } from '@/components/NodeCards';

type GNode = Node & { data: any };

const nodeTypes: NodeTypes = {
  'input:text': InputTextNode,
  'llm:prompt': PromptNode,
  'gen:image:mock': ImageMockNode,
  'gen:image:sdxl': SDXLImageNode,
  'gen:audio:mock': AudioMockNode,
  'mix:pack': PackNode,
  'output': OutputNode,
};

function makeNode(type:string, id:string, x:number, y:number, data:any={}): GNode {
  return { id, type, position: { x, y }, data };
}

function download(filename: string, content: string){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
  a.download = filename; a.click();
}

export default function Studio(){
  const api = process.env.COSMOS_API_URL as string;
  const [nodes, setNodes] = useState<GNode[]>([
    makeNode('input:text','n1',0,0,{ text:'neon rain in tokyo', onChange:(d:any)=>updateParams('n1',d)}),
    makeNode('llm:prompt','n2',250,0,{ style:'cinematic', onChange:(d:any)=>updateParams('n2',d)}),
    makeNode('gen:image:sdxl','n3',520,-80,{ prompt:'night city, neon bokeh', preview:null, onChange:(d:any)=>updateParams('n3',d), onGenerate:()=>generateSDXL('n3') }),
    makeNode('gen:audio:mock','n4',520,120,{ tempo:100, onChange:(d:any)=>updateParams('n4',d)}),
    makeNode('mix:pack','n5',800,20,{}),
    makeNode('output','n6',1050,20,{}),
  ]);
  const [edges, setEdges] = useState<Edge[]>([
    { id:'e1', source:'n1', target:'n2' },
    { id:'e2', source:'n2', target:'n3' },
    { id:'e3', source:'n2', target:'n4' },
    { id:'e4', source:'n3', target:'n5' },
    { id:'e5', source:'n4', target:'n5' },
    { id:'e6', source:'n5', target:'n6' },
  ]);
  const [logs, setLogs] = useState<string[]>([]);
  const [outputs, setOutputs] = useState<any>({});

  function updateParams(id:string, patch:any){
    setNodes(ns => ns.map(n => n.id===id ? ({...n, data:{...n.data, ...patch, onChange:n.data.onChange, onGenerate:n.data.onGenerate}}) : n));
  }

  const onConnect = useCallback((conn: Connection) => setEdges((eds) => addEdge({ ...conn, id: `${conn.source}-${conn.target}` } as Edge, eds)), []);

  async function generateSDXL(id: string){
    const n = nodes.find(x=>x.id===id);
    const prompt = n?.data.prompt || '';
    const res = await fetch(`${api}/node/sdxl`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ prompt, width: 768, height: 432 })});
    const data = await res.json();
    if(data.image_png_b64){
      const url = `data:image/png;base64,${data.image_png_b64}`;
      updateParams(id, { preview: url, image: url });
    }
  }

  async function run(){
    setLogs(["running…"]);
    const body = {
      nodes: nodes.map(n=>({ id:n.id, type:n.type, params: Object.fromEntries(Object.entries(n.data).filter(([k])=>!['onChange','onGenerate','preview'].includes(k))) })),
      edges: edges.map(e=>({ source:e.source, target:e.target }))
    };
    const res = await fetch(`${api}/run`,{ method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
    const data = await res.json();
    setLogs(data.logs || []);
    setOutputs(data.outputs || {});
  }

  function exportJSON(){
    const payload = {
      nodes: nodes.map(n=>({ id:n.id, type:n.type, position:n.position, data: Object.fromEntries(Object.entries(n.data).filter(([k])=>!['onChange','onGenerate'].includes(k))) })),
      edges
    };
    download('cosmos-pipeline.json', JSON.stringify(payload, null, 2));
  }

  function importJSON(e: React.ChangeEvent<HTMLInputElement>){
    const file = e.target.files?.[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const obj = JSON.parse(String(reader.result));
      setNodes((obj.nodes||[]).map((n:any)=> ({
        ...n,
        data: { ...n.data, onChange:(d:any)=>updateParams(n.id,d), ...(n.type==='gen:image:sdxl'? { onGenerate:()=>generateSDXL(n.id)} : {}) }
      })));
      setEdges(obj.edges||[]);
    };
    reader.readAsText(file);
  }

  function saveLocal(name:string){
    const payload = {
      nodes: nodes.map(n=>({ id:n.id, type:n.type, position:n.position, data: Object.fromEntries(Object.entries(n.data).filter(([k])=>!['onChange','onGenerate'].includes(k))) })),
      edges
    };
    const key = 'cosmos_projects';
    const list = JSON.parse(localStorage.getItem(key) || '[]');
    const next = [...list.filter((p:any)=>p.name!==name), { name, payload }];
    localStorage.setItem(key, JSON.stringify(next));
  }

  function loadLocal(name:string){
    const key = 'cosmos_projects';
    const list = JSON.parse(localStorage.getItem(key) || '[]');
    const item = list.find((p:any)=>p.name===name);
    if(item){
      const obj = item.payload;
      setNodes((obj.nodes||[]).map((n:any)=> ({
        ...n,
        data: { ...n.data, onChange:(d:any)=>updateParams(n.id,d), ...(n.type==='gen:image:sdxl'? { onGenerate:()=>generateSDXL(n.id)} : {}) }
      })));
      setEdges(obj.edges||[]);
    }
  }

  return (
    <main className="grid grid-cols-4 gap-4 p-4">
      <div className="col-span-3 card p-2">
        <ReactFlow
          nodeTypes={nodeTypes}
          nodes={nodes}
          edges={edges}
          onNodesChange={(changes)=>setNodes(ns=>ns.map(n=>{
            const posChange = (changes as any[]).find((c)=>c.id===n.id && c.type==='position');
            return posChange ? {...n, position: posChange.position} : n;
          }))}
          onConnect={onConnect}
          fitView
          minZoom={0.2}
          className="rounded-xl"
        >
          <Background />
          <Controls />
          <MiniMap pannable zoomable />
        </ReactFlow>
      </div>
      <div className="col-span-1 space-y-3">
        <Toolbox onAdd={(type)=>{
          const id = `n${Math.random().toString(36).slice(2,7)}`;
          const base = { onChange:(d:any)=>updateParams(id,d) };
          const defaults: any = {
            'input:text':{text:''},
            'llm:prompt':{style:'default'},
            'gen:image:mock':{seed:0},
            'gen:image:sdxl':{prompt:'', preview:null},
            'gen:audio:mock':{tempo:100}
          };
          const data:any = { ...(defaults[type]||{}), ...base };
          if(type==='gen:image:sdxl'){ data.onGenerate = ()=>generateSDXL(id); }
          setNodes(ns=>[...ns, makeNode(type, id, 200, 200, data)]);
        }}/>
        <div className="card p-3 space-y-2">
          <button onClick={run} className="btn w-full">Run Pipeline</button>
          <button onClick={exportJSON} className="btn w-full">Export JSON</button>
          <label className="btn w-full text-center cursor-pointer">
            Import JSON
            <input type="file" className="hidden" accept="application/json" onChange={importJSON}/>
          </label>
          <div className="mt-2 flex gap-2">
            <button onClick={()=>saveLocal(prompt || 'Pipeline')} className="btn flex-1">Save Local</button>
            <button onClick={()=>loadLocal(prompt || 'Pipeline')} className="btn flex-1">Load Local</button>
          </div>
        </div>
        <div className="card p-3 max-h-64 overflow-auto">
          <div className="text-sm text-white/70 mb-2">Logs</div>
          <pre className="whitespace-pre-wrap text-xs">{(logs||[]).join('\n')}</pre>
        </div>
        <div className="card p-3 max-h-64 overflow-auto">
          <div className="text-sm text-white/70 mb-2">Outputs</div>
          <pre className="whitespace-pre-wrap text-xs">{JSON.stringify(outputs, null, 2)}</pre>
        </div>
      </div>
    </main>
  );
}
