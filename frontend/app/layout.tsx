import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aquio – Cek Awal Kualitas Air",
  description: "Pemeriksaan awal kualitas air dari foto dan kuesioner singkat.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0e7490" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <header className="bg-cyan-700 text-white">
          <nav className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-semibold tracking-tight">
              💧 Aquio
            </Link>
            <div className="flex gap-4 text-sm">
              <Link href="/" className="hover:underline">Periksa</Link>
              <Link href="/riwayat" className="hover:underline">Riwayat</Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">{children}</main>
        <footer className="mx-auto max-w-2xl px-4 pb-6 text-center text-xs text-slate-500">
          Pemeriksaan awal, bukan pengganti uji laboratorium. Acuan: Permenkes RI No. 2 Tahun 2023.
        </footer>
      </body>
    </html>
  );
}
