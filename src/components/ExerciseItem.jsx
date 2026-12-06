import { useState } from "react";

function SetRow({ setItem, disabled, onUpdateSet, onDeleteSet, onSetSelesai }) {
  const [bebanDraft, setBebanDraft] = useState(String(setItem.bebanKg ?? 0));
  const [repsDraft, setRepsDraft] = useState(String(setItem.reps ?? 10));

  function simpanAngka() {
    const bebanParsed = Number.parseFloat(bebanDraft);
    const repsParsed = Number.parseInt(repsDraft, 10);

    const bebanValid =
      !Number.isNaN(bebanParsed) && bebanParsed >= 0 && bebanParsed <= 1000
        ? bebanParsed
        : (setItem.bebanKg ?? 0);

    const repsValid =
      !Number.isNaN(repsParsed) && repsParsed >= 1 && repsParsed <= 500
        ? repsParsed
        : (setItem.reps ?? 10);

    setBebanDraft(String(bebanValid));
    setRepsDraft(String(repsValid));

    if (bebanValid !== setItem.bebanKg || repsValid !== setItem.reps) {
      onUpdateSet(setItem.id, { bebanKg: bebanValid, reps: repsValid });
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter") {
      event.currentTarget.blur();
    }
  }

  function toggleSelesai(event) {
    const selesaiBaru = event.target.checked;
    onUpdateSet(setItem.id, { selesai: selesaiBaru });
    if (selesaiBaru) {
      onSetSelesai();
    }
  }

  return (
    <tr className={setItem.selesai ? "set-row--done" : ""}>
      <td className="set-num">#{setItem.nomorSet}</td>
      <td>
        <input
          type="number"
          className="set-num-input"
          min={0}
          max={1000}
          step="0.5"
          value={bebanDraft}
          disabled={disabled}
          aria-label={`Beban set ${setItem.nomorSet} dalam kilogram`}
          onChange={(event) => setBebanDraft(event.target.value)}
          onBlur={simpanAngka}
          onKeyDown={handleKeyDown}
        />
      </td>
      <td>
        <input
          type="number"
          className="set-num-input"
          min={1}
          max={500}
          step={1}
          value={repsDraft}
          disabled={disabled}
          aria-label={`Repetisi set ${setItem.nomorSet}`}
          onChange={(event) => setRepsDraft(event.target.value)}
          onBlur={simpanAngka}
          onKeyDown={handleKeyDown}
        />
      </td>
      <td>
        <label className="set-check-label">
          <input
            type="checkbox"
            checked={Boolean(setItem.selesai)}
            disabled={disabled}
            onChange={toggleSelesai}
            aria-label={`Tandai set ${setItem.nomorSet} selesai`}
          />
        </label>
      </td>
      <td>
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          disabled={disabled}
          onClick={() => onDeleteSet(setItem.id)}
          aria-label={`Hapus set ${setItem.nomorSet}`}
          title="Hapus set"
        >
          ×
        </button>
      </td>
    </tr>
  );
}

function ExerciseItem({
  exercise,
  nomorUrut = 1,
  disabled,
  onDeleteExercise,
  onAddSet,
  onUpdateSet,
  onDeleteSet,
  onSetSelesai,
}) {
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);

  const sets = Array.isArray(exercise?.sets) ? exercise.sets : [];
  const totalSet = sets.length;
  const setSelesai = sets.filter((item) => item?.selesai).length;
  const semuaSetSelesai = totalSet > 0 && setSelesai === totalSet;
  const volumeSelesai = sets
    .filter((item) => item?.selesai)
    .reduce((acc, item) => acc + (item.bebanKg ?? 0) * (item.reps ?? 0), 0);

  return (
    <section className="exercise-block" aria-label={`Gerakan ${exercise.nama}`}>
      <div className="exercise-header">
        <div className="exercise-title-group">
          <div className="exercise-title-row">
            <span className="item-index">
              {String(nomorUrut).padStart(2, "0")}
            </span>
            <h3 className="exercise-title">{exercise.nama}</h3>
          </div>
          <p
            className={`exercise-stats ${
              semuaSetSelesai ? "exercise-stats--complete" : ""
            }`}
          >
            {setSelesai}/{totalSet} set selesai
            {volumeSelesai > 0
              ? ` | Volume tercatat: ${volumeSelesai.toLocaleString("id-ID")} kg`
              : ""}
          </p>
        </div>

        <div className="exercise-header-actions">
          {!konfirmasiHapus ? (
            <button
              type="button"
              className="btn btn-danger"
              disabled={disabled}
              onClick={() => setKonfirmasiHapus(true)}
            >
              Hapus
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-danger-solid"
                disabled={disabled}
                onClick={() => {
                  setKonfirmasiHapus(false);
                  onDeleteExercise(exercise.id);
                }}
              >
                Ya, hapus
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={disabled}
                onClick={() => setKonfirmasiHapus(false)}
              >
                Batal
              </button>
            </>
          )}
        </div>
      </div>

      {sets.length === 0 ? (
        <p className="section-hint">
          Belum ada set pada gerakan ini. Tekan tombol Tambah set di bawah untuk
          menambahkan.
        </p>
      ) : (
        <div className="set-table-wrap">
          <table className="set-table">
            <thead>
              <tr>
                <th scope="col">Set</th>
                <th scope="col">Beban (kg)</th>
                <th scope="col">Reps</th>
                <th scope="col">Selesai</th>
                <th scope="col">
                  <span className="sr-only">Hapus set</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sets.map((setItem) => (
                <SetRow
                  key={`${setItem.id}-${setItem.bebanKg}-${setItem.reps}`}
                  setItem={setItem}
                  disabled={disabled}
                  onUpdateSet={onUpdateSet}
                  onDeleteSet={onDeleteSet}
                  onSetSelesai={onSetSelesai}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="exercise-footer">
        <button
          type="button"
          className="btn btn-secondary"
          disabled={disabled}
          onClick={() => onAddSet(exercise.id)}
        >
          Tambah set
        </button>
      </div>
    </section>
  );
}

export default ExerciseItem;
