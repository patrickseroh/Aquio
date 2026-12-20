import CheckForm from "@/components/CheckForm";

export default function Home() {
  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-bold">Cek awal kualitas air</h1>
        <p className="mt-1 text-slate-600">
          Foto air Anda, jawab 4 pertanyaan singkat, dan dapatkan indikasi kondisi air beserta saran penanganannya.
        </p>
      </section>
      <CheckForm />
    </div>
  );
}
