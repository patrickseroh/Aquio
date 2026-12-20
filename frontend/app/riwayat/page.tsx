import HistoryList from "@/components/HistoryList";

export default function RiwayatPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Riwayat pemeriksaan</h1>
        <p className="text-sm text-slate-600">Riwayat disimpan per perangkat. Fitur akun akan ditambahkan nanti.</p>
      </div>
      <HistoryList />
    </div>
  );
}
