import type { Level } from "./api";

// Teks kuesioner. Nilai (value) harus sama dengan rules.QUESTIONS di backend.
export const QUESTIONS: { key: string; label: string; options: [string, string][] }[] = [
  {
    key: "sumber",
    label: "Dari mana sumber air ini?",
    options: [
      ["pdam", "Air keran / PDAM"],
      ["sumur", "Sumur (timba, pompa, bor)"],
      ["sungai_danau", "Sungai, danau, atau mata air"],
      ["amdk_isi_ulang", "Air kemasan / isi ulang"],
      ["lainnya", "Lainnya"],
    ],
  },
  {
    key: "bau",
    label: "Apakah air berbau?",
    options: [
      ["tidak", "Tidak berbau"],
      ["kaporit", "Bau kaporit"],
      ["busuk_belerang", "Bau busuk / telur busuk"],
      ["amis_lainnya", "Bau amis / bau lain"],
    ],
  },
  {
    key: "warna",
    label: "Apa warna air di dalam gelas bening?",
    options: [
      ["jernih", "Jernih"],
      ["kecoklatan", "Kecokelatan"],
      ["kekuningan", "Kekuningan"],
      ["kehijauan", "Kehijauan"],
      ["kehitaman", "Kehitaman"],
    ],
  },
  {
    key: "hujan",
    label: "Apakah kondisi air berubah setelah hujan atau banjir?",
    options: [
      ["tidak", "Tidak"],
      ["ya", "Ya"],
      ["tidak_tahu", "Tidak tahu"],
    ],
  },
];

export const CLASS_LABEL: Record<string, string> = {
  Clean: "Jernih",
  Cloudy: "Keruh",
  Foam: "Berbusa",
  Polluted: "Tercemar",
};

export const LEVEL_STYLE: Record<Level, { label: string; icon: string; box: string; dot: string }> = {
  baik: { label: "Tampak baik", icon: "✓", box: "bg-emerald-50 border-emerald-300 text-emerald-900", dot: "bg-emerald-500" },
  perhatian: { label: "Perlu perhatian", icon: "!", box: "bg-amber-50 border-amber-300 text-amber-900", dot: "bg-amber-500" },
  tidak_disarankan: { label: "Tidak disarankan", icon: "✕", box: "bg-red-50 border-red-300 text-red-900", dot: "bg-red-500" },
  tidak_yakin: { label: "Foto kurang jelas", icon: "?", box: "bg-slate-50 border-slate-300 text-slate-800", dot: "bg-slate-400" },
};

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}
