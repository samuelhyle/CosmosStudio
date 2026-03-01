
'use client';
export default function Toolbox({ onAdd }:{ onAdd: (type:string)=>void }){
  const items = [
    ["input:text", "Input: Text"],
    ["llm:prompt", "LLM: Prompt"],
    ["gen:image:mock", "Gen: Image (mock)"],
    ["gen:image:sdxl", "Gen: Image (SDXL mock)"],
    ["gen:audio:mock", "Gen: Audio (mock)"],
    ["mix:pack", "Mix: Pack"],
    ["output", "Output"],
  ] as const;

  return (
    <div className="card p-3 space-y-2">
      <div className="text-sm text-white/70">Nodes</div>
      {items.map(([t, label])=> (
        <button key={t} className="btn w-full text-left" onClick={()=>onAdd(t)}>{label}</button>
      ))}
    </div>
  );
}
