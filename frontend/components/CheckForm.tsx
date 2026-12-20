"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { analyze, compressImage } from "@/lib/api";
import { QUESTIONS } from "@/lib/labels";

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


  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* 1. Foto */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-semibold">1. Foto air</h2>
        <ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm text-slate-600">
          <li>Tuang air ke <b>gelas bening</b>.</li>
          <li>Letakkan di depan <b>latar putih</b> (kertas/dinding).</li>
          <li>Foto di <b>cahaya siang</b>, tanpa lampu kilat, dan pastikan fokus.</li>
        </ul>

        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Pratinjau foto air" className="mt-4 max-h-80 w-full rounded-lg object-contain bg-slate-100" />
        ) : (
          <div className="mt-4 flex h-40 items-center justify-center rounded-lg border-2 border-dashed border-slate-300 text-sm text-slate-500">
            Belum ada foto
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button type="button" onClick={() => cameraRef.current?.click()}
            className="rounded-lg bg-cyan-700 px-4 py-3 font-medium text-white hover:bg-cyan-800">
            📷 Ambil foto
          </button>
          <button type="button" onClick={() => galleryRef.current?.click()}
            className="rounded-lg border border-cyan-700 px-4 py-3 font-medium text-cyan-800 hover:bg-cyan-50">
            🖼️ Pilih dari galeri
          </button>
        </div>
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
        <input ref={galleryRef} type="file" accept="image/*" hidden onChange={onFile} />
      </section>

      {/* 2. Kuesioner */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-semibold">2. Pertanyaan singkat</h2>
        <div className="mt-3 space-y-5">
          {QUESTIONS.map((q) => (
            <fieldset key={q.key}>
              <legend className="text-sm font-medium">{q.label}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {q.options.map(([value, label]) => {
                  const active = answers[q.key] === value;
                  return (
                    <label key={value}
                      className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm transition ${
                        active ? "border-cyan-700 bg-cyan-700 text-white" : "border-slate-300 bg-white hover:border-cyan-600"
                      }`}>
                      <input type="radio" name={q.key} value={value} checked={active} className="sr-only"
                        onChange={() => setAnswers((a) => ({ ...a, [q.key]: value }))} />
                      {label}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>
      </section>

      {/* 3. Opsional */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-semibold">3. Hasil alat ukur <span className="font-normal text-slate-500">(opsional)</span></h2>
        <p className="mt-1 text-sm text-slate-600">Isi jika Anda punya pH meter atau TDS meter.</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="text-sm">
            pH
            <input inputMode="decimal" value={ph} onChange={(e) => setPh(e.target.value.replace(",", "."))}
              placeholder="mis. 7,2"
              className={`mt-1 w-full rounded-lg border px-3 py-2 ${phInvalid ? "border-red-500" : "border-slate-300"}`} />
          </label>
          <label className="text-sm">
            TDS (mg/L)
            <input inputMode="numeric" value={tds} onChange={(e) => setTds(e.target.value.replace(",", "."))}
              placeholder="mis. 150"
              className={`mt-1 w-full rounded-lg border px-3 py-2 ${tdsInvalid ? "border-red-500" : "border-slate-300"}`} />
          </label>
        </div>
        {phInvalid && <p className="mt-1 text-sm text-red-600">pH harus antara 0 dan 14.</p>}
      </section>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <button type="submit" disabled={!canSubmit}
        className="w-full rounded-xl bg-cyan-700 py-4 text-lg font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300">
        {busy ? "Menganalisis…" : "Analisis air"}
      </button>
      {!busy && (!photo || unanswered.length > 0) && (
        <p className="text-center text-sm text-slate-500">
          {!photo ? "Tambahkan foto air terlebih dahulu." : `Jawab ${unanswered.length} pertanyaan lagi.`}
        </p>
      )}
    </form>
  );
}
