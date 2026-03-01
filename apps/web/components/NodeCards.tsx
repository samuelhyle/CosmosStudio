
import { Handle, Position } from 'reactflow';

export function NodeShell({ title, children }:{ title:string; children?:React.ReactNode }){
  return (
    <div className="card w-64 p-3">
      <div className="mb-2 text-sm text-white/70">{title}</div>
      {children}
    </div>
  );
}

export function InputTextNode({ data }:{ data:any }){
  return (
    <NodeShell title="Input: Text">
      <textarea defaultValue={data.text||''} onChange={(e)=>data.onChange({text:e.target.value})} className="w-full rounded-xl border border-white/15 bg-black/20 p-2 text-xs outline-none"/>
      <Handle type="source" position={Position.Right} id="out" />
    </NodeShell>
  );
}

export function PromptNode({ data }:{ data:any }){
  return (
    <NodeShell title="LLM: Prompt">
      <input defaultValue={data.style||'default'} onChange={(e)=>data.onChange({style:e.target.value})} className="w-full rounded-xl border border-white/15 bg-black/20 p-2 text-xs outline-none"/>
      <Handle type="target" position={Position.Left} id="in" />
      <Handle type="source" position={Position.Right} id="out" />
    </NodeShell>
  );
}

export function ImageMockNode({ data }:{ data:any }){
  return (
    <NodeShell title="Gen: Image (mock)">
      <input type="number" defaultValue={data.seed||0} onChange={(e)=>data.onChange({seed:parseInt(e.target.value)})} className="w-full rounded-xl border border-white/15 bg-black/20 p-2 text-xs outline-none"/>
      <Handle type="target" position={Position.Left} id="in" />
      <Handle type="source" position={Position.Right} id="out" />
    </NodeShell>
  );
}

export function SDXLImageNode({ data }:{ data:any }){
  return (
    <NodeShell title="Gen: Image (SDXL mock)">
      <input defaultValue={data.prompt||''} onChange={(e)=>data.onChange({prompt:e.target.value})} placeholder="image prompt" className="w-full rounded-xl border border-white/15 bg-black/20 p-2 text-xs outline-none"/>
      <button onClick={data.onGenerate} className="mt-2 w-full rounded-full border border-white/15 px-3 py-1 text-xs hover:bg-white/5">Generate</button>
      {data.preview && <img src={data.preview} alt="preview" className="mt-2 h-24 w-full rounded-md object-cover" />}
      <Handle type="source" position={Position.Right} id="out" />
      <Handle type="target" position={Position.Left} id="in" />
    </NodeShell>
  );
}

export function AudioMockNode({ data }:{ data:any }){
  return (
    <NodeShell title="Gen: Audio (mock)">
      <input type="number" defaultValue={data.tempo||100} onChange={(e)=>data.onChange({tempo:parseInt(e.target.value)})} className="w-full rounded-xl border border-white/15 bg-black/20 p-2 text-xs outline-none"/>
      <Handle type="target" position={Position.Left} id="in" />
      <Handle type="source" position={Position.Right} id="out" />
    </NodeShell>
  );
}

export function PackNode(){
  return (
    <NodeShell title="Mix: Pack">
      <div className="badge">collects inputs</div>
      <Handle type="target" position={Position.Left} id="in1" />
      <Handle type="target" position={Position.Left} id="in2" style={{ top: 40 }} />
      <Handle type="source" position={Position.Right} id="out" />
    </NodeShell>
  );
}

export function OutputNode(){
  return (
    <NodeShell title="Output">
      <div className="badge">terminal</div>
      <Handle type="target" position={Position.Left} id="in" />
    </NodeShell>
  );
}
