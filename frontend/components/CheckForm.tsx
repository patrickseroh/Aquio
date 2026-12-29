"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { analyze, compressImage } from "@/lib/api";
import { QUESTIONS } from "@/lib/labels";

function StepBadge({ n }: { n: number }) {
  return (
    <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-cyan-700 text-xs font-bold text-white">
      {n}
    </span>
  );
}

const ICON = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export default function CheckForm() {
  const router = useRouter();
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [ph, setPh] = useState("");
  const [tds, setTds] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    try {
      const blob = await compressImage(file);
      setPhoto(blob);
      setPreview(URL.createObjectURL(blob));
    } catch {
      setError("Foto tidak dapat dibaca. Coba foto lain (JPG/PNG).");
    }
  }

  const unanswered = QUESTIONS.filter((q) => !answers[q.key]);
  const phNum = ph === "" ? null : Number(ph);
  const phInvalid = phNum !== null && (isNaN(phNum) || phNum < 0 || phNum > 14);
  const tdsNum = tds === "" ? null : Number(tds);
  const tdsInvalid = tdsNum !== null && (isNaN(tdsNum) || tdsNum < 0);
  const canSubmit = photo && unanswered.length === 0 && !phInvalid && !tdsInvalid && !busy;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!photo || !canSubmit) return;

    setBusy(true);
    setError(null);

    try {
      const res = await analyze({
        image: photo,
        answers,
        ph: ph || undefined,
        tds: tds || undefined,
      });

      // Reset the form before navigating to the result page.
      setPhoto(null);
      setPreview(null);
      setAnswers({});
      setPh("");
      setTds("");
      setError(null);
      setBusy(false);

      if (cameraRef.current) cameraRef.current.value = "";
      if (galleryRef.current) galleryRef.current.value = "";

      router.push(`/hasil/${res.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menganalisis foto");
      setBusy(false);
    }
  }

  const inputCls = (bad: boolean) =>
    `mt-1 w-full rounded-lg border bg-slate-50 px-3 py-2.5 outline-none transition focus:bg-white focus:ring-2 ${
      bad
        ? "border-red-500 focus:ring-red-200"
        : "border-slate-300 focus:border-cyan-600 focus:ring-cyan-200"
    }`;

  return (
    <form onSubmit={onSubmit} className="space-y-6 lg:grid lg:grid-cols-2 lg:gap-6 lg:space-y-0">
      {/* 1. Foto: kiri atas */}
      <section className="panel lg:col-start-1 lg:row-start-1">
        <h2 className="flex items-center font-semibold"><StepBadge n={1} />Foto air</h2>
        <ul className="mt-3 list-disc space-y-0.5 pl-5 text-sm text-slate-600">
          <li>Tuang air ke <b>gelas bening</b>.</li>
          <li>Letakkan di depan <b>latar putih</b> (kertas/dinding).</li>
          <li>Foto di <b>cahaya siang</b>, tanpa lampu kilat, dan pastikan fokus.</li>
        </ul>

        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Pratinjau foto air"
            className="mt-4 max-h-80 w-full rounded-xl bg-slate-100 object-contain ring-1 ring-slate-200 lg:max-h-[26rem]" />
        ) : (
          <button type="button" onClick={() => galleryRef.current?.click()}
            className="mt-4 flex h-40 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-cyan-300 bg-cyan-50/60 text-sm text-cyan-800 transition hover:border-cyan-600 hover:bg-cyan-50 lg:h-64">
            <svg aria-hidden viewBox="0 0 24 24" className="h-9 w-9" {...ICON}>
              <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
              <circle cx="9" cy="10" r="1.5" />
              <path d="M4 17l5-4.5 4 3.5 3-2.500 4 3.500" />
            </svg>
            <span className="font-medium">Belum ada foto</span>
            <span className="text-slate-500">Klik di sini untuk memilih dari galeri</span>
          </button>
        )}

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button type="button" onClick={() => cameraRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-700 px-4 py-3 font-medium text-white transition hover:bg-cyan-800">
            <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" {...ICON}>
              <path d="M4 8h3l1.500-2h7L17 8h3v11H4z" />
              <circle cx="12" cy="13" r="3.500" />
            </svg>
            Ambil foto
          </button>
          <button type="button" onClick={() => galleryRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-cyan-700 bg-white px-4 py-3 font-medium text-cyan-800 transition hover:bg-cyan-50">
            <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" {...ICON}>
              <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
              <circle cx="9" cy="10" r="1.500" />
              <path d="M4 17l5-4.500 4 3.500 3-2.500 4 3.500" />
            </svg>
            Pilih dari galeri
          </button>
        </div>
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
        <input ref={galleryRef} type="file" accept="image/*" hidden onChange={onFile} />
      </section>

      {/* 2. Kuesioner: kanan atas */}
      <section className="panel lg:col-start-2 lg:row-start-1">
        <h2 className="flex items-center font-semibold"><StepBadge n={2} />Pertanyaan singkat</h2>
        <div className="mt-4 space-y-5">
          {QUESTIONS.map((q) => (
            <fieldset key={q.key}>
              <legend className="text-sm font-semibold text-slate-700">{q.label}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {q.options.map(([value, label]) => {
                  const active = answers[q.key] === value;
                  return (
                    <label key={value}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-cyan-500 has-[:focus-visible]:ring-offset-2 ${
                        active
                          ? "border-cyan-700 bg-cyan-700 text-white"
                          : "border-slate-300 bg-slate-50 text-slate-700 hover:border-cyan-600 hover:bg-cyan-50 hover:text-cyan-800"
                      }`}>
                      <input type="radio" name={q.key} value={value} checked={active} className="sr-only"
                        onChange={() => setAnswers((a) => ({ ...a, [q.key]: value }))} />
                      {active && <span aria-hidden>✓</span>}
                      {label}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>
      </section>

      {/* 3. Alat ukur: kiri bawah */}
      <section className="panel lg:col-start-1 lg:row-start-2">
        <h2 className="flex items-center font-semibold">
          <StepBadge n={3} />Hasil alat ukur <span className="ml-1.5 font-normal text-slate-500">(opsional)</span>
        </h2>
        <p className="mt-2 text-sm text-slate-600">Isi jika Anda punya pH meter atau TDS meter.</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="text-sm font-medium text-slate-700">
            pH
            <input inputMode="decimal" value={ph} onChange={(e) => setPh(e.target.value.replace(",", "."))}
              placeholder="mis. 7,2" className={inputCls(phInvalid)} />
          </label>
          <label className="text-sm font-medium text-slate-700">
            TDS (mg/L)
            <input inputMode="numeric" value={tds} onChange={(e) => setTds(e.target.value.replace(",", "."))}
              placeholder="mis. 150" className={inputCls(tdsInvalid)} />
          </label>
        </div>
        {phInvalid && <p className="mt-2 text-sm text-red-600">pH harus antara 0 dan 14.</p>}
      </section>

      {/* Tombol analisis: kanan bawah */}
      <div className="space-y-3 lg:col-start-2 lg:row-start-2 lg:self-center">
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <button type="submit" disabled={!canSubmit}
          className="w-full rounded-xl bg-cyan-700 py-4 text-lg font-semibold text-white shadow-md shadow-cyan-900/20 transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none">
          {busy ? "Menganalisis…" : "Analisis air"}
        </button>
        {!busy && (!photo || unanswered.length > 0) && (
          <p className="text-center text-sm text-slate-600">
            {!photo ? "Tambahkan foto air terlebih dahulu." : `Jawab ${unanswered.length} pertanyaan lagi.`}
          </p>
        )}
      </div>
    </form>
  );
}