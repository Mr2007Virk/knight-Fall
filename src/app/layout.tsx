import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://knight-fall.vercel.app"),
  title: "Knight-Fall: Autonomous Multi-Agent Adaptive RPG Engine",
  description: "Twilight-to-Patala 60fps isometric action-RPG driven by a 3-Agent Autonomous Game Director, 30-polarity world synthesis, and 1.5x realm inversion.",
  openGraph: { images: ["/knight-fall-og.png"] }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">{children}</body>
    </html>
  );
}
