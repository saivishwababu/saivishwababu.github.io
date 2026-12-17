import type { Metadata } from "next";
import "./globals.css";
import { basePath, person } from "@/data/portfolio";

const origin = "https://saivishwababu.github.io";
const siteUrl = `${origin}${basePath}`;

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: "Sai Vishwa Babu — AI Engineer & ML Researcher",
  description: "AI Engineer and Machine Learning Researcher at Saarland University. Projects in RAG, AI agents, machine learning and computer vision.",
  applicationName: "Sai Vishwa Babu — Portfolio",
  alternates: { canonical: siteUrl },
  openGraph: {
    type: "website", url: siteUrl, title: "Sai Vishwa Babu — AI Engineer & ML Researcher",
    description: "Selected work in local RAG, multi-agent LLM systems, computer vision and applied machine learning.",
    siteName: "Sai Vishwa Babu", images: [{ url: `${siteUrl}/og-card.png`, width: 1200, height: 630, alt: "Sai Vishwa Babu — AI Engineer and Machine Learning Researcher" }],
  },
  twitter: { card: "summary_large_image", title: "Sai Vishwa Babu — AI Engineer & ML Researcher", description: "Projects in RAG, AI agents, machine learning and computer vision.", images: [`${siteUrl}/og-card.png`] },
  icons: { icon: `${basePath}/monogram.svg`, shortcut: `${basePath}/monogram.svg` },
  other: { "color-scheme": "light dark", "format-detection": "telephone=no" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('svb-theme')==='light')document.documentElement.dataset.theme='light'}catch{}" }} /></head><body>{children}</body></html>;
}
