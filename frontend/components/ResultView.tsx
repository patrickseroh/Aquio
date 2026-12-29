"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { type CheckResult, getCheck, imageUrl } from "@/lib/api";
import { CLASS_LABEL, LEVEL_STYLE, QUESTIONS, formatDate } from "@/lib/labels";

const NOTE_STYLE: Record<string, string> = {
  info: "border-sky-200 bg-sky-50 text-sky-900",
  perhatian: "border-amber-200 bg-amber-50 text-amber-900",
  tidak_disarankan: "border-red-200 bg-red-50 text-red-900",
};

export default function ResultView({ id }: { id: string }) {
  const [data, setData] = useState<CheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCheck(id).then(setData).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>;
  if (!data) return <p className="text-slate-500">Memuat hasil…</p>;

  const st = LEVEL_STYLE[data.overall.level];
  const v = data.visual;
  const probs = Object.entries(v.probabilities).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-5">
      {/* Status utama, lebar penuh */}
      <div className={`rounded-xl border-2 p-5 ${st.box}`}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className={`flex h-10 w-10 items-center justify-center rounded-full text-xl font-bold text-white ${st.dot}`}>
              {st.icon}
            </span>
            <div>
              <p className="text-sm opacity-80">Hasil pemeriksaan awal</p>
              <h1 className="text-xl font-bold lg:text-2xl">{data.overall.title}</h1>
            </div>
          </div>
          <p className="hidden text-sm opacity-70 lg:block">{formatDate(data.created_at)}</p>
        </div>
        <p className="mt-2 text-xs opacity-70 lg:hidden">{formatDate(data.created_at)}</p>
      </div>

      <div className="space-y-5 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6 lg:space-y-0">
        {/* Kolom kiri: analisis foto + saran */}
        <div className="space-y-5">
          <section className="panel">
            <h2 className="font-semibold">Analisis foto</h2>
            <div className="mt-3 flex flex-col gap-4 sm:flex-row">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl(data.id)} alt="Foto air yang dianalisis"
                className="h-44 w-full rounded-lg bg-slate-100 object-contain sm:w-44 lg:h-56 lg:w-56" />
              <div className="flex-1 space-y-2 text-sm">
                <p>
                  <b>{v.uncertain ? "Kemungkinan: " : ""}{v.title}</b>{" "}
                  <span className="text-slate-500">({Math.round(v.confidence * 100)}% yakin)</span>
                </p>
                <p className="text-slate-600">{v.turbidity_hint}</p>
                {v.uncertain && (
                  <p className="rounded bg-slate-100 p-2 text-slate-700">
                    Model kurang yakin dengan foto ini, jadi hasil foto tidak dipakai untuk menentukan status.
                  </p>
                )}
                <div className="space-y-1 pt-1">
                  {probs.map(([cls, p]) => (
                    <div key={cls} className="flex items-center gap-2">
                      <span className="w-16 text-xs text-slate-600">{CLASS_LABEL[cls] ?? cls}</span>
                      <div className="h-2 flex-1 rounded bg-slate-100">
                        <div className="h-2 rounded bg-cyan-600" style={{ width: `${p * 100}%` }} />
                      </div>
                      <span className="w-10 text-right text-xs tabular-nums text-slate-600">{Math.round(p * 100)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="panel">
            <h2 className="font-semibold">Saran tindak lanjut</h2>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
              {data.recommendations.map((r, i) => <li key={i}>{r}</li>)}
            </ol>
          </section>
        </div>

        {/* Kolom kanan: catatan, baku mutu, jawaban */}
        <div className="space-y-5">
          {data.notes.length > 0 && (
            <section className="space-y-2">
              <h2 className="font-semibold">Catatan dari jawaban Anda</h2>
              {data.notes.map((n, i) => (
                <p key={i} className={`rounded-lg border p-3 text-sm ${NOTE_STYLE[n.level] ?? NOTE_STYLE.info}`}>{n.text}</p>
              ))}
            </section>
          )}

          {data.parameters.length > 0 && (
            <section className="panel">
              <h2 className="font-semibold">Perbandingan dengan baku mutu</h2>
              <table className="mt-2 w-full text-sm">
                <thead className="text-left text-slate-500">
                  <tr><th className="py-1">Parameter</th><th>Nilai</th><th>Baku mutu</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {data.parameters.map((p) => (
                    <tr key={p.name} className="border-t border-slate-100">
                      <td className="py-1.5">{p.name}</td>
                      <td>{p.value} {p.unit}</td>
                      <td>{p.standard}</td>
                      <td className={p.meets ? "text-emerald-700" : "text-amber-700"}>{p.meets ? "✓ Memenuhi" : "! Tidak memenuhi"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          <details className="panel text-sm">
            <summary className="cursor-pointer font-semibold">Jawaban kuesioner</summary>
            <ul className="mt-2 space-y-1">
              {QUESTIONS.map((q) => (
                <li key={q.key}>
                  <span className="text-slate-500">{q.label}</span>{" "}
                  <b>{q.options.find(([val]) => val === data.answers[q.key])?.[1] ?? "-"}</b>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>

      <p className="text-xs text-slate-500">{data.disclaimer}</p>

      <div className="grid grid-cols-2 gap-3 lg:mx-auto lg:max-w-md">
        <a href="/" className="rounded-lg bg-cyan-700 py-3 text-center font-medium text-white">
          Periksa lagi
        </a>
        <Link href="/riwayat" className="rounded-lg border border-cyan-700 py-3 text-center font-medium text-cyan-800">
          Riwayat
        </Link>
      </div>
    </div>
  );
}