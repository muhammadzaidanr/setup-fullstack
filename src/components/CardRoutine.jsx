function CardRoutine({
  routine,
  sedangEdit = false,
  onEdit,
  onHapus,
  disabled,
}) {
  const cardClassName = [
    "routine-card",
    routine.selesai ? "routine-card--done" : "",
    sedangEdit ? "routine-card--editing" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className={cardClassName}>
      <div className="routine-card-header">
        <h3>{routine.nama}</h3>
        <span
          className={`badge ${routine.selesai ? "badge-done" : "badge-pending"}`}
        >
          {routine.selesai ? "Selesai" : "Belum selesai"}
        </span>
      </div>

      <p className="routine-card-focus">Fokus: {routine.fokus}</p>

      <div className="routine-card-meta">
        <span className="badge badge-level">{routine.tingkat}</span>
        <span className="routine-meta-item">
          Tanggal latihan:{" "}
          {routine.tanggalLatihan?.slice(0, 10) ?? "Belum ditentukan"}
        </span>
      </div>

      <div className="routine-card-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onEdit(routine)}
          disabled={disabled}
        >
          Ubah
        </button>

        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={() => onHapus(routine.id)}
          disabled={disabled}
        >
          Hapus
        </button>
      </div>
    </article>
  );
}

export default CardRoutine;