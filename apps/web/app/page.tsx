import Link from "next/link";
export default function Home(){
  return (
    <main className="mx-auto max-w-4xl px-6 py-20 text-center">
      <h1 className="text-5xl font-medium"><span className="gradient bg-clip-text text-transparent">COSMOS</span></h1>
      <p className="mx-auto mt-3 max-w-xl text-white/80">The operating system for creative AI pipelines.</p>
      <Link href="/studio" className="btn mt-6">Open Studio →</Link>
    </main>
  );
}
