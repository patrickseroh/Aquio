"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { type HistoryItem, deleteCheck, getHistory, imageUrl } from "@/lib/api";
import { CLASS_LABEL, LEVEL_STYLE, formatDate } from "@/lib/labels";

export default function HistoryList() {
  const [items, setItems] = useState<HistoryItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getHistory().then(setItems).catch((e) => setError(e.message));
  }, []);

  async function remove(id: string) {
    if (!confirm("Hapus pemeriksaan ini dari riwayat?")) return;
    try {
      await deleteCheck(id);
      setItems((xs) => xs?.filter((x) => x.id !== id) ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menghapus");
    }
  }

  if (error) return <p className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>;
  if (!items) return <p className="text-slate-500">Memuat riwayat…</p>;
  if (items.length === 0)
    return (
      <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
        Belum ada pemeriksaan di perangkat ini.{" "}
        <Link href="/" className="text-cyan-700 underline">Periksa air sekarang</Link>
      </div>
    );

    return (
    <ul className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0 xl:grid-cols-3">
      {items.map((it) => {
        const st = LEVEL_STYLE[it.overall];
        return (
          <li key={it.id} className="flex items-center gap-3 panel p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl(it.id)} alt="" className="h-16 w-16 rounded-lg bg-slate-100 object-cover lg:h-20 lg:w-20" />
            <Link href={`/hasil/${it.id}`} className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${st.dot}`} />
                <span className="font-medium">{it.title}</span>
              </span>
              <span className="block text-sm text-slate-500">
                Foto: {CLASS_LABEL[it.label] ?? it.label} · {formatDate(it.created_at)}
              </span>
            </Link>
            <button onClick={() => remove(it.id)} className="px-2 text-sm text-slate-400 hover:text-red-600" aria-label="Hapus">
              ✕
            </button>
          </li>
        );
      })}
    </ul>
  );
}