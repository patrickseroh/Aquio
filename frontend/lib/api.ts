// Klien API Aquio. Semua request lewat /api/* (diteruskan Next.js ke FastAPI).

export type Level = "baik" | "perhatian" | "tidak_disarankan" | "tidak_yakin";

export interface Parameter {
  name: string;
  value: number;
  unit: string;
  standard: string;
  meets: boolean;
  level: Level;
}

export interface CheckResult {
  id: string;
  created_at: string;
  overall: { level: Level; title: string };
  visual: {
    label: string;
    confidence: number;
    uncertain: boolean;
    level: Level;
    title: string;
    turbidity_hint: string;
    probabilities: Record<string, number>;
  };
  parameters: Parameter[];
  notes: { level: "info" | Level; text: string }[];
  recommendations: string[];
  answers: Record<string, string>;
  disclaimer: string;
}

export interface HistoryItem {
  id: string;
  created_at: string;
  label: string;
  confidence: number;
  overall: Level;
  title: string;
}

const DEVICE_KEY = "aquio-device-id";

/** ID anonim per perangkat (belum ada login). Disimpan di localStorage. */
export function getDeviceId(): string {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

async function asJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `Terjadi kesalahan (${res.status})`;
    try {
      const body = await res.json();
      if (typeof body.detail === "string") msg = body.detail;
    } catch {}
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

export async function analyze(input: {
  image: Blob;
  answers: Record<string, string>;
  ph?: string;
  tds?: string;
}): Promise<CheckResult> {
  const fd = new FormData();
  fd.append("image", input.image, "air.jpg");
  fd.append("device_id", getDeviceId());
  fd.append("answers", JSON.stringify(input.answers));
  if (input.ph) fd.append("ph", input.ph);
  if (input.tds) fd.append("tds", input.tds);
  return asJson(await fetch("/api/analyze", { method: "POST", body: fd }));
}

export async function getHistory(): Promise<HistoryItem[]> {
  const q = new URLSearchParams({ device_id: getDeviceId() });
  return asJson(await fetch(`/api/history?${q}`, { cache: "no-store" }));
}

export async function getCheck(id: string): Promise<CheckResult> {
  const q = new URLSearchParams({ device_id: getDeviceId() });
  return asJson(await fetch(`/api/checks/${encodeURIComponent(id)}?${q}`, { cache: "no-store" }));
}

export function imageUrl(id: string): string {
  const q = new URLSearchParams({ device_id: getDeviceId() });
  return `/api/checks/${encodeURIComponent(id)}/image?${q}`;
}

export async function deleteCheck(id: string): Promise<void> {
  const q = new URLSearchParams({ device_id: getDeviceId() });
  const res = await fetch(`/api/checks/${encodeURIComponent(id)}?${q}`, { method: "DELETE" });
  if (!res.ok && res.status !== 404) throw new Error("Gagal menghapus");
}

/** Perkecil foto di browser (maks. 1600 px, JPEG) agar unggah cepat di jaringan lambat. */
export async function compressImage(file: File, maxSide = 1600): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Gagal memproses foto"))), "image/jpeg", 0.88),
  );
}
