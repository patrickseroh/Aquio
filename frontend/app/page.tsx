import CheckForm from "@/components/CheckForm";

export default function Home() {
  return (
    <div className="space-y-6 lg:space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 pb-20 pt-8 text-white lg:px-10 lg:pb-28 lg:pt-12">
        <h1 className="max-w-xl text-3xl font-bold leading-tight lg:text-5xl">Cek awal kualitas air</h1>
        <p className="mt-3 max-w-xl text-cyan-100 lg:text-lg">
          Foto air Anda, jawab 4 pertanyaan singkat, dan dapatkan indikasi kondisi air beserta saran penanganannya.
        </p>
        <ol className="mt-5 flex flex-wrap gap-2 text-sm">
          <li className="rounded-full bg-white/10 px-3 py-1">1. Foto air</li>
          <li className="rounded-full bg-white/10 px-3 py-1">2. Jawab pertanyaan</li>
          <li className="rounded-full bg-white/10 px-3 py-1">3. Baca hasil dan saran</li>
        </ol>
        <svg aria-hidden viewBox="0 0 1200 120" preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-14 w-full lg:h-20">
          <path fill="#147583" fillOpacity="0.45"
            d="M0,70 C150,105 350,25 600,65 C850,105 1050,35 1200,70 L1200,120 L0,120 Z" />
          <path fill="#0f6070" fillOpacity="0.6"
            d="M0,90 C200,60 400,115 650,88 C900,60 1050,105 1200,85 L1200,120 L0,120 Z" />
        </svg>
      </section>
      <CheckForm />
    </div>
  );
}