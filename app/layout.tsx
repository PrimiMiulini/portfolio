import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Press_Start_2P, Sora } from "next/font/google";
import "./globals.css";
import Backdrop from "@/components/Backdrop";

const sora = Sora({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-sora", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const pixel = Press_Start_2P({ subsets: ["latin"], weight: "400", variable: "--font-pixel", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Muhammad Prama Maulana · Backend Web Developer",
  description:
    "Portofolio Muhammad Prama Maulana: backend web developer (PHP, Laravel, Python, MySQL) dengan minat di security. Lulusan terbaik TI UBSI 2026, BCM Developer Intern di CIMB Niaga.",
  openGraph: {
    title: "Muhammad Prama Maulana · Backend Web Developer",
    description: "Backend web developer (PHP, Laravel, Python) dengan minat di security. Lihat proyek, pengalaman, dan CV.",
    type: "website",
    locale: "id_ID",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaff" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0c1a" },
  ],
};

// Dipasang sebelum halaman tampil: class tema (tanpa kedip) dan penanda JS aktif.
const themeScript = `(function(){try{var d=document.documentElement;d.classList.add('js');var t=null;try{t=localStorage.getItem('theme')}catch(e){}var dark=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;if(dark)d.classList.add('mode-dark')}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${sora.variable} ${inter.variable} ${mono.variable} ${pixel.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Backdrop />
        {children}
      </body>
    </html>
  );
}
