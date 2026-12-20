"""Aturan penilaian (rule-based): kelas Model 1 + kuesioner + pH/TDS -> status dan saran.

Fungsi di sini murni (tanpa I/O) supaya mudah diuji dan diubah tim tanpa menyentuh model.
Baku mutu: Permenkes RI No. 2 Tahun 2023 (Tabel 1 proposal).
"""
from __future__ import annotations

from dataclasses import dataclass, field

# Tingkat keparahan, urut dari paling ringan. "tidak_yakin" tidak ikut dalam urutan keparahan.
LEVELS = ["baik", "perhatian", "tidak_disarankan"]
LEVEL_TITLE = {
    "baik": "Tampak baik secara visual",
    "perhatian": "Perlu perhatian",
    "tidak_disarankan": "Tidak disarankan digunakan",
    "tidak_yakin": "Foto kurang jelas",
}

PH_MIN, PH_MAX = 6.5, 8.5
TDS_MAX = 300.0  # mg/L

# Pemetaan kelas Model 1 -> status awal. Angka NTU hanya indikasi, bukan hasil ukur.
VISUAL = {
    "Clean": {
        "level": "baik",
        "title": "Air tampak jernih",
        "turbidity_hint": "Tidak tampak keruh. Kekeruhan umumnya baru terlihat mata di atas ±4–5 NTU, "
                          "jadi foto belum bisa memastikan air memenuhi baku mutu < 3 NTU.",
    },
    "Cloudy": {
        "level": "perhatian",
        "title": "Air tampak keruh",
        "turbidity_hint": "Kemungkinan melebihi baku mutu kekeruhan (< 3 NTU).",
    },
    "Foam": {
        "level": "perhatian",
        "title": "Terdapat busa",
        "turbidity_hint": "Busa dapat menandakan deterjen, limbah, atau bahan organik.",
    },
    "Polluted": {
        "level": "tidak_disarankan",
        "title": "Tampak tercemar",
        "turbidity_hint": "Terlihat sampah, minyak, atau kotoran pada air.",
    },
}

# Kuesioner: nilai yang valid untuk setiap pertanyaan.
QUESTIONS = {
    "sumber": ["pdam", "sumur", "sungai_danau", "amdk_isi_ulang", "lainnya"],
    "bau": ["tidak", "kaporit", "busuk_belerang", "amis_lainnya"],
    "warna": ["jernih", "kecoklatan", "kekuningan", "kehijauan", "kehitaman"],
    "hujan": ["tidak", "ya", "tidak_tahu"],
}


@dataclass
class Note:
    level: str   # info | perhatian | tidak_disarankan
    text: str


@dataclass
class Assessment:
    overall: str
    visual: dict
    parameters: list[dict] = field(default_factory=list)
    notes: list[Note] = field(default_factory=list)
    recommendations: list[str] = field(default_factory=list)


def worst(*levels: str) -> str:
    ranked = [lv for lv in levels if lv in LEVELS]
    return max(ranked, key=LEVELS.index) if ranked else "baik"


def validate_answers(answers: dict) -> dict:
    """Ambil hanya jawaban yang dikenal; nilai tak dikenal dibuang."""
    return {k: v for k, v in (answers or {}).items() if k in QUESTIONS and v in QUESTIONS[k]}


CLEAN_MIN_CONFIDENCE = 0.75

def assess_visual(label: str, confidence: float, threshold: float) -> dict:
    info = VISUAL[label]
    if label == "Clean":
        threshold = max(threshold, CLEAN_MIN_CONFIDENCE)
    uncertain = confidence < threshold
    return {
        "label": label,
        "confidence": round(confidence, 4),
        "uncertain": uncertain,
        "level": info["level"],
        "title": info["title"],
        "turbidity_hint": info["turbidity_hint"],
    }


def assess_questionnaire(answers: dict) -> list[Note]:
    notes: list[Note] = []
    bau, warna, hujan, sumber = (answers.get(k) for k in ("bau", "warna", "hujan", "sumber"))
    if bau == "kaporit":
        notes.append(Note("info", "Bau kaporit ringan wajar pada air PDAM. Jika sangat menyengat, "
                                  "diamkan air di wadah terbuka beberapa jam sebelum digunakan."))
    elif bau == "busuk_belerang":
        notes.append(Note("perhatian", "Bau busuk atau belerang dapat menandakan pembusukan bahan organik "
                                       "atau gas H₂S. Baku mutu mensyaratkan air tidak berbau."))
    elif bau == "amis_lainnya":
        notes.append(Note("perhatian", "Air berbau tidak memenuhi syarat baku mutu (tidak berbau)."))
    if warna == "kehitaman":
        notes.append(Note("tidak_disarankan", "Air berwarna kehitaman menandakan pencemaran berat."))
    elif warna in ("kecoklatan", "kekuningan", "kehijauan"):
        hint = {"kecoklatan": "lumpur atau zat besi", "kekuningan": "zat besi atau mangan",
                "kehijauan": "alga atau lumut"}[warna]
        notes.append(Note("perhatian", f"Air berwarna {warna} dapat disebabkan {hint}. "
                                       "Baku mutu warna adalah < 10 TCU."))
    if hujan == "ya":
        notes.append(Note("perhatian", "Perubahan setelah hujan biasanya karena limpasan tanah atau "
                                       "rembesan. Endapkan air dan pantau kembali setelah beberapa hari."))
    if sumber == "sumur" and hujan == "ya":
        notes.append(Note("info", "Sumur dangkal mudah tercemar rembesan saat hujan atau banjir; "
                                  "pastikan jarak sumur dari septic tank minimal 10 meter."))
    return notes


def assess_parameters(ph: float | None, tds: float | None) -> list[dict]:
    out = []
    if ph is not None:
        ok = PH_MIN <= ph <= PH_MAX
        out.append({"name": "pH", "value": ph, "unit": "", "standard": "6,5–8,5",
                    "meets": ok, "level": "baik" if ok else "perhatian"})
    if tds is not None:
        ok = tds < TDS_MAX
        out.append({"name": "TDS", "value": tds, "unit": "mg/L", "standard": "< 300 mg/L",
                    "meets": ok, "level": "baik" if ok else "perhatian"})
    return out


RECOMMENDATIONS = {
    "baik": [
        "Untuk air minum, tetap rebus hingga mendidih minimal 1 menit.",
        "Foto tidak dapat mendeteksi bakteri atau zat kimia; uji laboratorium tetap disarankan untuk "
        "memastikan kelayakan air minum.",
    ],
    "perhatian": [
        "Jangan diminum langsung.",
        "Endapkan air beberapa jam, lalu saring (misalnya dengan saringan pasir-arang atau filter air).",
        "Rebus hingga mendidih minimal 1 menit sebelum digunakan untuk minum atau memasak.",
        "Jika kondisi berulang, periksakan sampel air ke laboratorium kesehatan daerah (Labkesda).",
    ],
    "tidak_disarankan": [
        "Jangan gunakan air ini untuk minum, memasak, atau mencuci bahan makanan.",
        "Gunakan sumber air lain yang aman sementara waktu.",
        "Periksakan sampel air ke Labkesda atau Dinas Kesehatan setempat.",
        "Laporkan ke pengelola air (PDAM) atau RT/RW jika sumber air digunakan bersama.",
    ],
    "tidak_yakin": [
        "Tuang air ke gelas bening, letakkan di depan latar putih, dan foto di bawah cahaya siang.",
        "Pastikan foto fokus dan sebagian besar bingkai berisi air.",
    ],
}

DISCLAIMER = ("Hasil ini adalah pemeriksaan awal berdasarkan foto dan jawaban Anda, bukan pengujian "
              "laboratorium. Foto tidak dapat mendeteksi bakteri, logam berat, atau zat kimia terlarut.")


def assess(label: str, confidence: float, answers: dict, ph: float | None, tds: float | None,
           threshold: float) -> Assessment:
    answers = validate_answers(answers)
    visual = assess_visual(label, confidence, threshold)
    params = assess_parameters(ph, tds)
    notes = assess_questionnaire(answers)
    for p in params:
        if not p["meets"]:
            value = f"{p['value']:g}".replace(".", ",")
            notes.append(Note("perhatian", f"{p['name']} {value} {p['unit']}".strip()
                              + f" berada di luar baku mutu ({p['standard']})."))
    # Foto tidak yakin: status visual diabaikan, tapi kuesioner dan parameter tetap berlaku.
    visual_level = "baik" if visual["uncertain"] else visual["level"]
    overall = worst(visual_level, *(p["level"] for p in params), *(n.level for n in notes))
    if visual["uncertain"] and overall == "baik":
        overall = "tidak_yakin"
    recs = list(RECOMMENDATIONS[overall])
    if visual["uncertain"] and overall != "tidak_yakin":
        recs += RECOMMENDATIONS["tidak_yakin"]
    return Assessment(overall=overall, visual=visual, parameters=params, notes=notes, recommendations=recs)
