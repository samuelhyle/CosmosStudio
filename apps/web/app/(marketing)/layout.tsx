import "../globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "COSMOS — Visual pipelines for creative AI",
  description: "Connect models with a node editor. Run, log, and share pipelines."
};

export default function MarketingLayout({ children }: { children: React.ReactNode }){
  return <div className="min-h-dvh">{children}</div>;
}
