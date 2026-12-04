import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { metadataBase: new URL("https://knight-fall.vercel.app"), title: "Knight-Fall - Subterranean Patala Action-RPG", description: "Modular dark-fantasy action-RPG with a 30-preference world-shifting engine and polar realm inversion.", openGraph: { images: ["/knight-fall-og.png"] } };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="en" className="dark"><body className="min-h-screen bg-slate-950 text-slate-100 antialiased">{children}</body></html>; }
