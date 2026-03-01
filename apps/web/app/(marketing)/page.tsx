import Link from "next/link";

export default function Landing(){
  return (
    <main className="mx-auto max-w-5xl px-6 py-20">
      <header className="flex items-center justify-between">
        <div className="text-2xl font-semibold"><span className="gradient bg-clip-text text-transparent">COSMOS</span></div>
        <nav className="flex gap-4 text-sm text-white/80">
          <a href="#why">Why COSMOS</a>
          <a href="#templates">Templates</a>
          <Link href="/studio" className="btn">Open Studio</Link>
        </nav>
      </header>

      <section className="mt-16 grid items-center gap-8 md:grid-cols-2">
        <div>
          <h1 className="text-5xl sm:text-6xl font-medium leading-tight">
            The operating system for <span className="gradient bg-clip-text text-transparent">creative AI pipelines</span>.
          </h1>
          <p className="mt-4 text-white/80">Compose nodes. Connect models. Ship ideas faster.</p>
          <div className="mt-6 flex gap-3">
            <Link href="/studio" className="btn">Try the Studio →</Link>
            <a href="#why" className="btn">Learn more</a>
          </div>
        </div>
        <div className="card p-3">
          <div className="aspect-video w-full rounded-2xl border border-white/10 bg-black/30" />
          <p className="mt-2 text-xs text-white/60 px-1">Node editor preview area</p>
        </div>
      </section>

      <section id="why" className="mt-16 grid gap-4 sm:grid-cols-3">
        {[
          ["Visual pipelines", "React Flow editor with typed nodes (mock)."],
          ["API runner", "FastAPI executes graphs and returns logs."],
          ["Shareable", "Export/import JSON and local saves."],
        ].map(([title, body]) => (
          <div key={String(title)} className="card p-5">
            <div className="text-lg font-medium">{title}</div>
            <p className="mt-2 text-white/70 text-sm">{body}</p>
          </div>
        ))}
      </section>

      <section id="templates" className="mt-16 card p-6">
        <h3 className="text-xl font-medium">Templates</h3>
        <ul className="mt-3 list-disc pl-5 text-white/80 text-sm space-y-1">
          <li>Text → Prompt → SDXL Image → Output</li>
          <li>Text → Prompt → Audio (MusicGen) → Output</li>
          <li>Image → Variation → Pack → Output</li>
        </ul>
      </section>

      <footer className="mt-20 py-8 text-center text-xs text-white/50">
        © {new Date().getFullYear()} Astro Labs — COSMOS
      </footer>
    </main>
  );
}
