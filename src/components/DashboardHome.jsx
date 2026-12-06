import { useCallback, useMemo, useState } from "react";
import {
  dapatkanIndeksRekomendasiAwal,
  dapatkanRekomendasiByIndeks,
} from "../data/recommendations";
import { hitungRingkasanSet } from "../utils/routineUtils";

function formatTanggalHariIni() {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

function DashboardHome({
  daftarRoutine,
  disabled,
  onMulaiRekomendasi,
  onBukaDaftarSesi,
  onBukaRoutine,
  onBuatRoutine,
}) {
  const [indeksRekomendasi, setIndeksRekomendasi] = useState(() =>
    dapatkanIndeksRekomendasiAwal(daftarRoutine),
  );

  const rekomendasi = useMemo(
    () => dapatkanRekomendasiByIndeks(indeksRekomendasi),
    [indeksRekomendasi],
  );
  const { template, alasan, sumber } = rekomendasi;

  const { totalRoutine, totalSelesai, sesiTerakhir } = useMemo(() => {
    const list = Array.isArray(daftarRoutine) ? daftarRoutine : [];
    return {
      totalRoutine: list.length,
      totalSelesai: list.filter((item) => item?.selesai).length,
      sesiTerakhir: list.slice(0, 3).map((routine) => ({
        routine,
        ringkasan: hitungRingkasanSet(routine),
      })),
    };
  }, [daftarRoutine]);

  const gantiRekomendasi = useCallback(() => {
    setIndeksRekomendasi((sebelumnya) => sebelumnya + 1);
  }, []);

  return (
    <div className="dashboard-home">
      <header className="dashboard-intro">
        <div>
          <h2 className="routine-title">Dashboard</h2>
          <p className="routine-focus tabular-nums">{formatTanggalHariIni()}</p>
        </div>

        <div className="dashboard-status-col">
          <p className="dashboard-summary tabular-nums">
            {totalRoutine === 0 ? (
              "Belum ada sesi tercatat"
            ) : (
              <>
                {totalRoutine} sesi tersimpan,{" "}
                <span className="dashboard-summary-done">
                  {totalSelesai} selesai
                </span>
              </>
            )}
          </p>

          <button
            type="button"
            className="btn btn-session-trigger"
            disabled={disabled}
            onClick={onBukaDaftarSesi}
          >
            <span>Buka sesi latihan</span>
            <span className="session-count-pill tabular-nums">
              {totalRoutine}
            </span>
          </button>
        </div>
      </header>

      <section
        className="recommendation-panel"
        aria-label="Rekomendasi latihan hari ini"
      >
        <div className="section-heading-row">
          <div>
            <h3 className="section-heading">Rekomendasi latihan hari ini</h3>
            <p className="section-hint">{sumber}</p>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            disabled={disabled}
            onClick={gantiRekomendasi}
          >
            Ganti rekomendasi
          </button>
        </div>

        <div className="recommendation-body">
          <div className="recommendation-headline">
            <h4 className="recommendation-title">{template.nama}</h4>
            <p className="recommendation-reason">{alasan}</p>
          </div>

          <ul
            className="recommendation-exercises"
            aria-label={`Daftar gerakan ${template.nama}`}
          >
            {template.exercises.map((exercise, index) => (
              <li key={exercise.nama} className="recommendation-exercise-row">
                <span className="recommendation-exercise-left">
                  <span className="item-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="recommendation-exercise-name">
                    {exercise.nama}
                  </span>
                </span>
                <span className="recommendation-exercise-target tabular-nums">
                  {exercise.sets.length} set x {exercise.sets[0]?.reps ?? 10}{" "}
                  reps
                </span>
              </li>
            ))}
          </ul>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-primary"
              disabled={disabled}
              onClick={() => onMulaiRekomendasi(template)}
            >
              Mulai latihan ini
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              disabled={disabled}
              onClick={onBuatRoutine}
            >
              Buat routine sendiri
            </button>
          </div>
        </div>
      </section>

      <section className="recent-section" aria-label="Sesi terakhir">
        <div className="section-heading-row">
          <h3 className="section-heading">Sesi terakhir</h3>
          {totalRoutine > 0 && (
            <span className="sidebar-meta">
              Menampilkan {sesiTerakhir.length} dari {totalRoutine} sesi
            </span>
          )}
        </div>

        {sesiTerakhir.length === 0 ? (
          <div className="empty-block">
            <p>
              Anda belum memiliki riwayat latihan. Mulai dari rekomendasi hari
              ini di atas atau buat routine baru dari menu navigasi.
            </p>
          </div>
        ) : (
          <ul className="recent-list">
            {sesiTerakhir.map(({ routine, ringkasan }) => (
              <li key={routine.id} className="recent-row">
                <div className="recent-info">
                  <div className="template-name-row">
                    <h4 className="template-name">{routine.nama}</h4>
                    {routine.selesai && (
                      <span className="meta-tag meta-tag--done">Selesai</span>
                    )}
                  </div>
                  <p className="recent-meta tabular-nums">
                    {routine.fokus} |{" "}
                    {routine.tanggalLatihan?.slice(0, 10) ?? "Tanpa tanggal"} |{" "}
                    {ringkasan.setSelesai}/{ringkasan.totalSet} set
                  </p>
                </div>

                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={disabled}
                  onClick={() => onBukaRoutine(routine.id)}
                >
                  Buka sesi
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default DashboardHome;