import { useRef, useState } from "react";
import ExerciseItem from "./ExerciseItem";
import RestTimer from "./RestTimer";

const FORM_GERAKAN_AWAL = {
  nama: "",
  jumlahSet: "3",
  bebanKg: "0",
  reps: "10",
};

function RoutineDetail({
  routine,
  disabled,
  autoTimer,
  onToggleAutoTimer,
  onEditInfo,
  onToggleSelesaiRoutine,
  onSimpanCatatanSesi,
  onDuplikatRoutine,
  onHapusRoutine,
  onTambahGerakan,
  onHapusGerakan,
  onTambahSet,
  onUpdateSet,
  onHapusSet,
}) {
  const timerRef = useRef(null);
  const [catatanSesi, setCatatanSesi] = useState(routine.catatan ?? "");
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);
  const [formGerakan, setFormGerakan] = useState(FORM_GERAKAN_AWAL);

  const exercises = Array.isArray(routine?.exercises) ? routine.exercises : [];
  const totalSet = exercises.reduce(
    (acc, ex) => acc + (Array.isArray(ex?.sets) ? ex.sets.length : 0),
    0,
  );
  const setSelesai = exercises.reduce(
    (acc, ex) =>
      acc +
      (Array.isArray(ex?.sets) ? ex.sets.filter((s) => s?.selesai).length : 0),
    0,
  );
  const catatanBerubah = catatanSesi.trim() !== (routine.catatan ?? "").trim();

  function ubahInputGerakan(event) {
    const { name, value } = event.target;
    setFormGerakan((sebelumnya) => ({ ...sebelumnya, [name]: value }));
  }

  async function submitGerakan(event) {
    event.preventDefault();
    const nama = formGerakan.nama.trim();
    if (nama.length < 2) return;

    const jumlahSet = Math.min(
      20,
      Math.max(1, Number.parseInt(formGerakan.jumlahSet, 10) || 3),
    );
    const bebanKg = Math.min(
      1000,
      Math.max(0, Number.parseFloat(formGerakan.bebanKg) || 0),
    );
    const reps = Math.min(
      500,
      Math.max(1, Number.parseInt(formGerakan.reps, 10) || 10),
    );

    const sets = Array.from({ length: jumlahSet }, () => ({
      bebanKg,
      reps,
      selesai: false,
    }));

    const berhasil = await onTambahGerakan(routine.id, {
      nama,
      sets,
    });

    if (berhasil) {
      setFormGerakan(FORM_GERAKAN_AWAL);
    }
  }

  function submitCatatanSesi(event) {
    event.preventDefault();
    onSimpanCatatanSesi(routine.id, catatanSesi.trim() || null);
  }

  return (
    <div className="routine-detail">
      <RestTimer
        ref={timerRef}
        autoMulai={autoTimer}
        onToggleAuto={onToggleAutoTimer}
        setSelesai={setSelesai}
        totalSet={totalSet}
      />

      <header className="routine-header">
        <div className="routine-header-top">
          <div>
            <h2 className="routine-title">{routine.nama}</h2>
            <p className="routine-focus">{routine.fokus}</p>
          </div>

          <div className="routine-actions">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={disabled}
              onClick={() => onDuplikatRoutine(routine.id)}
            >
              Ulangi routine
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              disabled={disabled}
              onClick={() => onToggleSelesaiRoutine(routine)}
            >
              {routine.selesai ? "Buka kembali" : "Tandai selesai"}
            </button>

            <button
              type="button"
              className="btn btn-ghost"
              disabled={disabled}
              onClick={() => onEditInfo(routine)}
            >
              Ubah info
            </button>

            <button
              type="button"
              className="btn btn-danger"
              disabled={disabled}
              onClick={() => setKonfirmasiHapus((prev) => !prev)}
            >
              Hapus routine
            </button>
          </div>
        </div>

        <div className="routine-meta-row">
          {routine.selesai && (
            <span className="meta-tag meta-tag--done">Selesai</span>
          )}
          <span>
            Tanggal:{" "}
            {routine.tanggalLatihan?.slice(0, 10) ?? "Belum ditentukan"}
          </span>
          <span>
            Progres: {setSelesai}/{totalSet} set ({exercises.length} gerakan)
          </span>
        </div>

        {konfirmasiHapus && (
          <div className="confirm-bar" role="alert">
            <span>
              Hapus routine "{routine.nama}" beserta seluruh gerakan dan set di
              dalamnya?
            </span>
            <div className="confirm-bar-actions">
              <button
                type="button"
                className="btn btn-danger-solid"
                disabled={disabled}
                onClick={() => {
                  setKonfirmasiHapus(false);
                  onHapusRoutine(routine.id);
                }}
              >
                Ya, hapus routine
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={disabled}
                onClick={() => setKonfirmasiHapus(false)}
              >
                Batal
              </button>
            </div>
          </div>
        )}
      </header>

      <section className="notes-section" aria-label="Catatan sesi">
        <div className="section-heading-row">
          <h3 className="section-heading">Catatan sesi</h3>
          <span className="section-hint">
            {catatanBerubah
              ? "Ada perubahan yang belum disimpan"
              : routine.catatan
                ? "Tersimpan"
                : "Opsional"}
          </span>
        </div>

        <form onSubmit={submitCatatanSesi} className="form-fieldset">
          <label htmlFor="catatan-sesi-aktif" className="sr-only">
            Catatan sesi latihan
          </label>
          <textarea
            id="catatan-sesi-aktif"
            className="form-textarea"
            value={catatanSesi}
            maxLength={1000}
            disabled={disabled}
            placeholder="Catat kondisi badan, penyesuaian teknik, atau target beban minggu depan."
            onChange={(event) => setCatatanSesi(event.target.value)}
          />

          {catatanBerubah && (
            <div className="notes-actions">
              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-secondary"
                  disabled={disabled}
                >
                  Simpan catatan
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={disabled}
                  onClick={() => setCatatanSesi(routine.catatan ?? "")}
                >
                  Batalkan perubahan
                </button>
              </div>
            </div>
          )}
        </form>
      </section>

      <section className="exercises-section" aria-label="Daftar gerakan">
        <div className="section-heading-row">
          <h3 className="section-heading">Daftar gerakan</h3>
          <span className="sidebar-meta">
            {exercises.length} gerakan, {totalSet} set
          </span>
        </div>

        {exercises.length === 0 ? (
          <div className="empty-block">
            <p>
              Routine ini belum punya daftar gerakan. Tambahkan gerakan pertama
              di bawah untuk mulai mencatat beban dan repetisi.
            </p>
          </div>
        ) : (
          exercises.map((exercise, index) => (
            <ExerciseItem
              key={exercise.id}
              exercise={exercise}
              nomorUrut={index + 1}
              disabled={disabled}
              onDeleteExercise={(exerciseId) =>
                onHapusGerakan(routine.id, exerciseId)
              }
              onAddSet={(exerciseId) => onTambahSet(routine.id, exerciseId)}
              onUpdateSet={(setId, payload) =>
                onUpdateSet(routine.id, setId, payload)
              }
              onDeleteSet={(setId) => onHapusSet(routine.id, setId)}
              onSetSelesai={() => timerRef.current?.mulaiOtomatis()}
            />
          ))
        )}

        <section className="add-exercise-section" aria-label="Tambah gerakan">
          <h4 className="section-heading">Tambah gerakan</h4>
          <form onSubmit={submitGerakan} className="form-fieldset">
            <div className="add-exercise-grid">
              <div className="form-group">
                <label htmlFor="gerakan-nama">Nama gerakan</label>
                <input
                  id="gerakan-nama"
                  name="nama"
                  type="text"
                  className="form-input"
                  value={formGerakan.nama}
                  onChange={ubahInputGerakan}
                  placeholder="Contoh: Barbell Bench Press"
                  minLength={2}
                  maxLength={100}
                  disabled={disabled}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="gerakan-set">Jumlah set</label>
                <input
                  id="gerakan-set"
                  name="jumlahSet"
                  type="number"
                  className="form-input tabular-nums"
                  min={1}
                  max={20}
                  value={formGerakan.jumlahSet}
                  onChange={ubahInputGerakan}
                  disabled={disabled}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="gerakan-beban">Beban (kg)</label>
                <input
                  id="gerakan-beban"
                  name="bebanKg"
                  type="number"
                  className="form-input tabular-nums"
                  min={0}
                  max={1000}
                  step="0.5"
                  value={formGerakan.bebanKg}
                  onChange={ubahInputGerakan}
                  disabled={disabled}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="gerakan-reps">Reps</label>
                <input
                  id="gerakan-reps"
                  name="reps"
                  type="number"
                  className="form-input tabular-nums"
                  min={1}
                  max={500}
                  value={formGerakan.reps}
                  onChange={ubahInputGerakan}
                  disabled={disabled}
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={disabled}
              >
                Tambah gerakan
              </button>
            </div>
          </form>
        </section>
      </section>
    </div>
  );
}

export default RoutineDetail;
