import { TEMPLATE_SPLIT } from "./templates";

const ALASAN_REKOMENDASI = {
  "push-day":
    "Latihan otot dorong seperti dada, bahu depan, dan trisep untuk melatih kekuatan tubuh bagian atas secara seimbang.",
  "pull-day":
    "Karena sesi sebelumnya melatih otot dorong, hari ini disarankan melatih punggung dan bisep agar pemulihan otot tetap seimbang.",
  "leg-day":
    "Latihan tubuh bagian bawah untuk membangun kekuatan otot paha, bokong, dan betis secara menyeluruh.",
  "full-body":
    "Pilihan yang seimbang untuk melatih seluruh grup otot utama dalam satu sesi gym.",
};

function deteksiSplitTerakhir(routineTerakhir) {
  if (!routineTerakhir) return null;
  const teks = `${routineTerakhir.nama ?? ""} ${routineTerakhir.fokus ?? ""}`.toLowerCase();

  if (teks.includes("push") || teks.includes("dada") || teks.includes("chest")) {
    return "push-day";
  }
  if (teks.includes("pull") || teks.includes("punggung") || teks.includes("back")) {
    return "pull-day";
  }
  if (teks.includes("leg") || teks.includes("kaki") || teks.includes("paha")) {
    return "leg-day";
  }
  if (teks.includes("full body")) {
    return "full-body";
  }
  return null;
}

export function dapatkanIndeksRekomendasiAwal(daftarRoutine = []) {
  const terakhir = Array.isArray(daftarRoutine) ? daftarRoutine[0] : null;
  const splitTerakhir = deteksiSplitTerakhir(terakhir);

  let targetId = "push-day";
  if (splitTerakhir === "push-day") {
    targetId = "pull-day";
  } else if (splitTerakhir === "pull-day") {
    targetId = "leg-day";
  } else if (splitTerakhir === "leg-day") {
    targetId = "push-day";
  } else if (splitTerakhir === "full-body") {
    targetId = "full-body";
  } else {
    const hari = new Date().getDay();
    const jadwalHarian = [
      "full-body",
      "push-day",
      "pull-day",
      "leg-day",
      "push-day",
      "pull-day",
      "leg-day",
    ];
    targetId = jadwalHarian[hari] ?? "push-day";
  }

  const indeks = TEMPLATE_SPLIT.findIndex((item) => item.id === targetId);
  return indeks >= 0 ? indeks : 0;
}

export function dapatkanRekomendasiByIndeks(indeks) {
  const aman =
    ((indeks % TEMPLATE_SPLIT.length) + TEMPLATE_SPLIT.length) %
    TEMPLATE_SPLIT.length;
  const template = TEMPLATE_SPLIT[aman];

  return {
    template,
    alasan:
      ALASAN_REKOMENDASI[template.id] ??
      "Rekomendasi latihan yang disiapkan secara manual untuk sesi gym hari ini.",
    sumber: "Rekomendasi manual",
  };
}
