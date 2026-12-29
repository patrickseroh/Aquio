import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--f-display", display: "swap" });
const body = Figtree({ subsets: ["latin"], variable: "--f-body", display: "swap" });

export const metadata: Metadata = {
  title: "Aquio – Cek Awal Kualitas Air",
  description: "Pemeriksaan awal kualitas air dari foto dan kuesioner singkat.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0c2530" };

// Garis kontur ala peta kedalaman air, dipakai sebagai hiasan di tepi halaman
function Contours({ id, className }: { id: string; className: string }) {
  const steps = [0.18, 0.34, 0.5, 0.66, 0.82, 1];
  return (
    <svg aria-hidden viewBox="0 0 560 560" className={className}>
      <defs>
        <path
          id={id}
          vectorEffect="non-scaling-stroke"
          d="M280 70C370 60 470 130 490 230C510 330 450 440 350 480C250 520 120 470 80 370C40 270 90 150 170 100C205 78 240 72 280 70Z"
        />
      </defs>
      <g fill="none" stroke="#147583" strokeWidth="1.5">
        {steps.map((s, i) => (
          <use
            key={s}
            href={`#${id}`}
            strokeOpacity={0.3 - i * 0.04}
            transform={`rotate(${i * 9} 280 280) translate(280 280) scale(${s}) translate(-280 -280)`}
          />
        ))}
      </g>
    </svg>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`h-full antialiased ${display.variable} ${body.variable}`}>
      <body className="min-h-full flex flex-col bg-mist text-slate-900">
        {/* Latar: garis gelombang halus + kontur di tepi (kontur hanya di layar laptop) */}
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <svg className="absolute inset-0 h-full w-full">
            <defs>
              <pattern id="waves" width="160" height="48" patternUnits="userSpaceOnUse">
                <g fill="none" stroke="#0f6070" strokeOpacity="0.1" strokeWidth="1.5">
                  <path d="M0 16Q40 2 80 16T160 16" />
                  <path d="M0 40Q40 26 80 40T160 40" />
                </g>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#waves)" />
          </svg>
          <Contours id="contour-left" className="absolute -left-56 top-[8%] hidden h-[560px] w-[560px] lg:block" />
          <Contours id="contour-right" className="absolute -right-56 top-[52%] hidden h-[560px] w-[560px] rotate-90 lg:block" />
        </div>

        <header className="bg-slate-900 text-white">
          <nav className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3 lg:max-w-7xl lg:px-8 lg:py-4">
            <Link href="/" className="flex items-center gap-2 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight">
              <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6 text-cyan-300" fill="currentColor">
                <path d="M12 2.5C15.2 6.6 18.5 10.1 18.5 13.9a6.5 6.5 0 0 1-13 0C5.5 10.1 8.8 6.6 12 2.5Z" />
              </svg>
              Aquio
            </Link>
            <div className="flex gap-5 text-sm lg:gap-7 lg:text-base">
              <Link href="/" className="text-cyan-100 underline-offset-8 hover:text-white hover:underline">Periksa</Link>
              <Link href="/riwayat" className="text-cyan-100 underline-offset-8 hover:text-white hover:underline">Riwayat</Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 lg:max-w-7xl lg:px-8 lg:py-10">{children}</main>
        <footer className="mx-auto max-w-2xl px-4 pb-6 text-center text-xs text-slate-500 lg:max-w-7xl lg:px-8">
          Pemeriksaan awal, bukan pengganti uji laboratorium. Acuan: Permenkes RI No. 2 Tahun 2023.
        </footer>
      </body>
    </html>
  );
}