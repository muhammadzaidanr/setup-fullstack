export function buatNamaTemplateUnik(namaDasar, daftarRoutine = []) {
  const dasar = String(namaDasar ?? "").trim();
  if (!dasar) return "Routine Baru";

  const list = Array.isArray(daftarRoutine) ? daftarRoutine : [];
  const adaNama = (kandidat) =>
    list.some(
      (item) =>
        String(item?.nama ?? "").trim().toLowerCase() ===
        kandidat.toLowerCase(),
    );

  if (!adaNama(dasar)) return dasar;

  let nomor = 2;
  while (nomor <= 500) {
    const kandidat = `${dasar} (Sesi ${nomor})`;
    if (!adaNama(kandidat)) return kandidat;
    nomor += 1;
  }

  return `${dasar} (${Date.now()})`;
}

export function hitungRingkasanSet(routine) {
  const exercises = Array.isArray(routine?.exercises) ? routine.exercises : [];

  let totalSet = 0;
  let setSelesai = 0;

  for (const ex of exercises) {
    const sets = Array.isArray(ex?.sets) ? ex.sets : [];
    totalSet += sets.length;
    setSelesai += sets.filter((s) => Boolean(s?.selesai)).length;
  }

  return {
    jumlahGerakan: exercises.length,
    totalSet,
    setSelesai,
  };
}

export function filterDaftarRoutine(
  daftarRoutine,
  keyword = "",
  status = "semua",
) {
  if (!Array.isArray(daftarRoutine)) return [];

  const kataKunci = String(keyword ?? "").trim().toLowerCase();

  return daftarRoutine.filter((routine) => {
    const cocokStatus =
      status === "semua" ||
      (status === "selesai" && Boolean(routine?.selesai)) ||
      (status === "aktif" && !routine?.selesai);

    if (!cocokStatus) return false;
    if (!kataKunci) return true;

    const teksGabungan =
      `${routine?.nama ?? ""} ${routine?.fokus ?? ""} ${routine?.tingkat ?? ""}`.toLowerCase();
    return teksGabungan.includes(kataKunci);
  });
}