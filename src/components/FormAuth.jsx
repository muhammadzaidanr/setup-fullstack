function FormAuth({
  mode,
  form,
  disabled,
  onChange,
  onSubmit,
  onGantiMode,
}) {
  const sedangRegister = mode === "register";

  return (
    <section className="auth-section">
      <h2>{sedangRegister ? "Daftar akun baru" : "Masuk ke SetUp"}</h2>
      <p className="auth-subtitle">
        {sedangRegister
          ? "Buat akun untuk menyimpan daftar routine, gerakan, dan catatan latihan gym."
          : "Masuk dengan akun Anda untuk melanjutkan pencatatan latihan."}
      </p>

      <form onSubmit={onSubmit}>
        <fieldset className="form-fieldset" disabled={disabled}>
          <legend className="sr-only">
            {sedangRegister ? "Registrasi Pengguna" : "Autentikasi JWT"}
          </legend>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              className="form-input"
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              placeholder="nama@contoh.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              className="form-input"
              name="password"
              type="password"
              value={form.password}
              onChange={onChange}
              minLength={sedangRegister ? 8 : 1}
              maxLength={72}
              autoComplete={
                sedangRegister ? "new-password" : "current-password"
              }
              placeholder={
                sedangRegister ? "Minimal 8 karakter" : "Masukkan password"
              }
              required
            />
          </div>

          <div className="form-actions form-actions--stack">
            <button type="submit" className="btn btn-primary">
              {disabled
                ? "Memproses..."
                : sedangRegister
                  ? "Buat akun"
                  : "Masuk"}
            </button>

            <button
              type="button"
              className="btn btn-ghost"
              onClick={onGantiMode}
            >
              {sedangRegister
                ? "Sudah punya akun? Masuk"
                : "Belum punya akun? Daftar"}
            </button>
          </div>
        </fieldset>
      </form>
    </section>
  );
}

export default FormAuth;
