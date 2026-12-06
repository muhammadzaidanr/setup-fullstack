import { describe, expect, it } from "vitest";
import { dapatkanIndeksRekomendasiAwal } from "../data/recommendations";
import { TEMPLATE_SPLIT } from "../data/templates";
import {
  buatNamaTemplateUnik,
  filterDaftarRoutine,
  hitungRingkasanSet,
} from "./routineUtils";

describe("1. dapatkanIndeksRekomendasiAwal", () => {
  it("menyarankan Pull Day setelah sesi terakhir Push Day (happy path)", () => {
    // Arrange
    const riwayat = [{ nama: "Push Day Minggu 1", fokus: "Dada dan trisep" }];
    const indeksPull = TEMPLATE_SPLIT.findIndex((t) => t.id === "pull-day");

    // Act
    const hasil = dapatkanIndeksRekomendasiAwal(riwayat);

    // Assert
    expect(hasil).toBe(indeksPull);
  });

  it("menyarankan Leg Day setelah sesi terakhir Pull Day (happy path)", () => {
    // Arrange
    const riwayat = [{ nama: "Latihan Punggung", fokus: "Back dan bisep" }];
    const indeksLeg = TEMPLATE_SPLIT.findIndex((t) => t.id === "leg-day");

    // Act
    const hasil = dapatkanIndeksRekomendasiAwal(riwayat);

    // Assert
    expect(hasil).toBe(indeksLeg);
  });

  it("tetap mengembalikan indeks valid saat daftarRoutine kosong atau tidak valid (edge case)", () => {
    // Arrange
    const inputKosong = [];
    const inputInvalid = null;

    // Act
    const hasilKosong = dapatkanIndeksRekomendasiAwal(inputKosong);
    const hasilInvalid = dapatkanIndeksRekomendasiAwal(inputInvalid);

    // Assert
    expect(hasilKosong).toBeGreaterThanOrEqual(0);
    expect(hasilKosong).toBeLessThan(TEMPLATE_SPLIT.length);
    expect(hasilInvalid).toBeGreaterThanOrEqual(0);
    expect(hasilInvalid).toBeLessThan(TEMPLATE_SPLIT.length);
  });
});

describe("2. buatNamaTemplateUnik", () => {
  it("mengembalikan nama asli jika belum ada di daftar (happy path)", () => {
    // Arrange
    const daftar = [{ nama: "Pull Day" }];

    // Act
    const hasil = buatNamaTemplateUnik("Push Day", daftar);

    // Assert
    expect(hasil).toBe("Push Day");
  });

  it("menambahkan nomor sesi berurutan secara case-insensitive saat nama sudah ada (happy path)", () => {
    // Arrange
    const daftar = [{ nama: "push day" }, { nama: "Push Day (Sesi 2)" }];

    // Act
    const hasil = buatNamaTemplateUnik("Push Day", daftar);

    // Assert
    expect(hasil).toBe("Push Day (Sesi 3)");
  });

  it("mengembalikan fallback 'Routine Baru' saat namaDasar kosong/spasi dan tahan daftar null (edge case)", () => {
    // Arrange
    const namaKosong = "   ";

    // Act
    const hasil = buatNamaTemplateUnik(namaKosong, null);

    // Assert
    expect(hasil).toBe("Routine Baru");
  });
});

describe("3. hitungRingkasanSet", () => {
  it("menghitung jumlah gerakan, total set, dan set selesai dengan benar (happy path)", () => {
    // Arrange
    const routine = {
      exercises: [
        {
          nama: "Bench Press",
          sets: [{ selesai: true }, { selesai: true }, { selesai: false }],
        },
        {
          nama: "Incline Press",
          sets: [{ selesai: false }, { selesai: false }],
        },
      ],
    };

    // Act
    const hasil = hitungRingkasanSet(routine);

    // Assert
    expect(hasil).toEqual({
      jumlahGerakan: 2,
      totalSet: 5,
      setSelesai: 2,
    });
  });

  it("mengembalikan nilai nol saat routine belum punya gerakan (edge case)", () => {
    // Arrange
    const routineKosong = { exercises: [] };

    // Act
    const hasil = hitungRingkasanSet(routineKosong);

    // Assert
    expect(hasil).toEqual({ jumlahGerakan: 0, totalSet: 0, setSelesai: 0 });
  });

  it("tidak error saat routine null atau sets pada gerakan tidak valid (invalid input)", () => {
    // Arrange
    const routineRusak = { exercises: [{ nama: "Squat", sets: null }] };

    // Act
    const hasilNull = hitungRingkasanSet(null);
    const hasilRusak = hitungRingkasanSet(routineRusak);

    // Assert
    expect(hasilNull).toEqual({ jumlahGerakan: 0, totalSet: 0, setSelesai: 0 });
    expect(hasilRusak).toEqual({
      jumlahGerakan: 1,
      totalSet: 0,
      setSelesai: 0,
    });
  });
});

describe("4. filterDaftarRoutine", () => {
  const sample = [
    { id: "1", nama: "Push Day", fokus: "Dada", tingkat: "pemula", selesai: true },
    { id: "2", nama: "Pull Day", fokus: "Punggung", tingkat: "menengah", selesai: false },
    { id: "3", nama: "Leg Day", fokus: "Paha & Betis", tingkat: "lanjutan", selesai: false },
  ];

  it("memfilter berdasarkan kata kunci secara case-insensitive (happy path)", () => {
    // Arrange & Act
    const hasil = filterDaftarRoutine(sample, "  PUNGgung ", "semua");

    // Assert
    expect(hasil).toHaveLength(1);
    expect(hasil[0].id).toBe("2");
  });

  it("memfilter berdasarkan status selesai dan aktif (happy path)", () => {
    // Arrange & Act
    const selesai = filterDaftarRoutine(sample, "", "selesai");
    const aktif = filterDaftarRoutine(sample, "", "aktif");

    // Assert
    expect(selesai.map((r) => r.id)).toEqual(["1"]);
    expect(aktif.map((r) => r.id)).toEqual(["2", "3"]);
  });

  it("mengembalikan array kosong jika daftar bukan array (invalid input)", () => {
    // Arrange & Act
    const hasil = filterDaftarRoutine(undefined, "push", "semua");

    // Assert
    expect(hasil).toEqual([]);
  });
});