function FormRoutine({
  form,
  sedangEdit,
  disabled,
  onChange,
  onSubmit,
  onBatal,
}) {
  return (
    <section className="form-section" aria-label="Form routine">
      <div>
        <h2 className="routine-title">
          {sedangEdit ? "Ubah informasi routine" : "Buat routine baru"}
        </h2>
        <p className="routine-focus">
          {sedangEdit
            ? "Perbarui detail sesi latihan yang dipilih."
            : "Isi nama sesi, fokus latihan, tanggal, dan catatan awal untuk routine baru."}
        </p>
      </div>

      <form onSubmit={onSubmit}>
        <fieldset className="form-fieldset" disabled={disabled}>
          <legend className="sr-only">Informasi Routine</legend>

          <div className="form-group">
            <label htmlFor="nama">Nama routine</label>
            <input
              id="nama"
              className="form-input"
              name="nama"
              type="text"
              value={form.nama}
              onChange={onChange}
              placeholder="Contoh: Push Day Minggu 1"
              minLength={3}
              maxLength={100}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="fokus">Fokus latihan</label>
            <input
              id="fokus"
              className="form-input"
              name="fokus"
              type="text"
              value={form.fokus}
              onChange={onChange}
              placeholder="Contoh: Latihan otot dada, bahu depan, dan trisep"
              minLength={3}
              maxLength={200}
              required
            />
          </div>

          <div className="form-row-two">
            <div className="form-group">
              <label htmlFor="tanggalLatihan">Tanggal latihan</label>
              <input
                id="tanggalLatihan"
                className="form-input tabular-nums"
                name="tanggalLatihan"
                type="date"
                value={form.tanggalLatihan}
                onChange={onChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="tingkat">Tingkat</label>
              <select
                id="tingkat"
                className="form-select"
                name="tingkat"
                value={form.tingkat}
                onChange={onChange}
              >
                <option value="pemula">Pemula</option>
                <option value="menengah">Menengah</option>
                <option value="lanjutan">Lanjutan</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="catatan">Catatan sesi (opsional)</label>
            <textarea
              id="catatan"
              className="form-textarea"
              name="catatan"
              value={form.catatan}
              onChange={onChange}
              maxLength={1000}
              placeholder="Contoh: bahu kanan agak pegal, jaga teknik tetap rapi"
            />
          </div>

          {sedangEdit && (
            <label htmlFor="selesai" className="form-checkbox">
              <input
                id="selesai"
                name="selesai"
                type="checkbox"
                checked={form.selesai}
                onChange={onChange}
              />
              <span>Latihan selesai</span>
            </label>
          )}

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {disabled
                ? "Menyimpan..."
                : sedangEdit
                  ? "Simpan perubahan"
                  : "Buat routine"}
            </button>

            {onBatal && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onBatal}
              >
                Batal
              </button>
            )}
          </div>
        </fieldset>
      </form>
    </section>
  );
}

export default FormRoutine;
