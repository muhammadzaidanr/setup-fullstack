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
    <section>
      <h2>{sedangRegister ? "Daftar Akun Baru" : "Masuk (Login)"}</h2>

      <form onSubmit={onSubmit}>
        <fieldset disabled={disabled}>
          <legend>
            {sedangRegister ? "Registrasi Pengguna" : "Autentikasi JWT"}
          </legend>

          <div>
            <label htmlFor="email">Email:</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              placeholder="budi@example.com"
              required
            />
          </div>

          <div>
            <label htmlFor="password">Password:</label>
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={onChange}
              minLength={sedangRegister ? 8 : 1}
              maxLength={72}
              placeholder={
                sedangRegister ? "Minimal 8 karakter" : "Masukkan password"
              }
              required
            />
          </div>

          <button type="submit">
            {disabled
              ? "Memproses..."
              : sedangRegister
                ? "Daftar"
                : "Login"}
          </button>

          <button type="button" onClick={onGantiMode}>
            {sedangRegister
              ? "Sudah punya akun? Login"
              : "Belum punya akun? Daftar"}
          </button>
        </fieldset>
      </form>
    </section>
  );
}

export default FormAuth;