import { Suspense } from "react";
import ResultView from "@/components/ResultView";

// Dengan cacheComponents, params adalah Promise dan dibaca di dalam <Suspense>
// agar kerangka halaman tetap bisa dirender statis.
async function ResultLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ResultView id={id} />;
}

export default function HasilPage({ params }: PageProps<"/hasil/[id]">) {
  return (
    <Suspense fallback={<p className="text-slate-500">Memuat hasil…</p>}>
      <ResultLoader params={params} />
    </Suspense>
  );
}
