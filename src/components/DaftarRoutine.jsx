import { useEffect, useMemo, useState } from "react";
import {
  filterDaftarRoutine,
  hitungRingkasanSet,
} from "../utils/routineUtils";

const PER_HALAMAN = 10;

function DaftarRoutine({
  daftarRoutine,
  disabled,
  onPilih,
  onBuatRoutine,
  onKembali,
}) {
  const [inputCari, setInputCari] = useState("");
  const [kataKunciDebounce, setKataKunciDebounce] = useState("");
  const [filterStatus, setFilterStatus] = useState("semua");
  const [batasTampil, setBatasTampil] = useState(PER_HALAMAN);

  // Optimisasi 1: Debouncing input pencarian (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setKataKunciDebounce(inputCari);
      setBatasTampil(PER_HALAMAN);
    }, 300);

    return () => clearTimeout(timer);
  }, [inputCari]);

  // Optimisasi 3: useMemo mencegah komputasi filter & ringkasan berulang saat render lain terjadi
  const routineTersaring = useMemo(
    () => filterDaftarRoutine(daftarRoutine, kataKunciDebounce, filterStatus),
    [daftarRoutine, kataKunciDebounce, filterStatus],
  );

  // Optimisasi 2: Pagination ("Muat lebih banyak") agar tidak merender semua item sekaligus
  const routineDitampilkan = useMemo(
    () => routineTersaring.slice(0, batasTampil),
    [routineTersaring, batasTampil],
  );

  const masihAdaLagi = batasTampil < routineTersaring.length;

  return (
    <section className="sessions-page" aria-label="Daftar sesi latihan">
      <div className="section-heading-row">
        <div>
          <h2 className="routine-title">Sesi latihan</h2>
          <p className="routine-focus tabular-nums">
            Menampilkan {routineDitampilkan.length} dari{" "}
            {routineTersaring.length} routine
          </p>
        </div>

        <div className="form-actions">
          {onBuatRoutine && (
            <button
              type="button"
              className="btn btn-primary"
              disabled={disabled}
              onClick={onBuatRoutine}
            >
              Buat routine baru
            </button>
          )}
          {onKembali && (
            <button
              type="button"
              className="btn btn-secondary"
              disabled={disabled}
              onClick={onKembali}
            >
              Kembali ke Dashboard
            </button>
          )}
        </div>
      </div>

      {/* Kontrol Pencarian (Debounced) & Filter Status */}
      <div className="form-row-two" style={{ marginBottom: "1rem" }}>
        <input
          type="search"
          className="form-input"
          aria-label="Cari sesi latihan"
          placeholder="Cari nama, fokus, atau tingkat routine..."
          value={inputCari}
          onChange={(e) => setInputCari(e.target.value)}
        />
        <select
          className="form-select"
          aria-label="Filter status sesi"
          value={filterStatus}
          onChange={(e) => {
            setFilterStatus(e.target.value);
            setBatasTampil(PER_HALAMAN);
          }}
        >
          <option value="semua">Semua status</option>
          <option value="aktif">Belum selesai</option>
          <option value="selesai">Selesai</option>
        </select>
      </div>

      {routineDitampilkan.length === 0 ? (
        <div className="empty-block">
          <p>
            Tidak ada sesi latihan yang cocok dengan pencarian atau belum ada
            sesi tersimpan.
          </p>
        </div>
      ) : (
        <>
          <ul className="recent-list">
            {routineDitampilkan.map((routine, index) => {
              const { jumlahGerakan, totalSet, setSelesai } =
                hitungRingkasanSet(routine);

              return (
                <li key={routine.id} className="recent-row">
                  <div className="recent-info">
                    <div className="template-name-row">
                      <span className="item-index">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="template-name">{routine.nama}</h3>
                      {routine.selesai && (
                        <span className="meta-tag meta-tag--done">Selesai</span>
                      )}
                    </div>
                    <p className="recent-meta tabular-nums">
                      {routine.fokus} |{" "}
                      {routine.tanggalLatihan?.slice(0, 10) ?? "Tanpa tanggal"}{" "}
                      | {jumlahGerakan} gerakan | {setSelesai}/{totalSet} set
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={disabled}
                    onClick={() => onPilih(routine.id)}
                  >
                    Buka sesi
                  </button>
                </li>
              );
            })}
          </ul>

          {masihAdaLagi && (
            <div className="form-actions" style={{ marginTop: "1rem" }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setBatasTampil((prev) => prev + PER_HALAMAN)}
              >
                Muat lebih banyak ({routineTersaring.length - batasTampil}{" "}
                tersisa)
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default DaftarRoutine;