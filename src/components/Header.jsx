function Header({
  judul = "SetUp",
  user = null,
  sudahLogin = false,
  modePanel = "dashboard",
  disabled = false,
  onKeDashboard,
  onBuatRoutine,
  onBukaTemplate,
  onLogout,
}) {
  return (
    <header className="nav-header">
      <nav className="nav-bar" aria-label="Navigasi utama">
        <div className="nav-left">
          {sudahLogin ? (
            <button
              type="button"
              className="nav-brand-btn"
              onClick={onKeDashboard}
              disabled={disabled}
              aria-current={modePanel === "dashboard" ? "page" : undefined}
              title="Kembali ke Dashboard"
            >
              <span className="nav-brand">{judul}</span>
            </button>
          ) : (
            <h1 className="nav-brand">{judul}</h1>
          )}

          <div className="nav-menu">
            {sudahLogin && (
              <>
                <button
                  type="button"
                  className={`nav-link nav-link--action ${
                    modePanel === "buat" ? "nav-link--active" : ""
                  }`}
                  onClick={onBuatRoutine}
                  disabled={disabled}
                  aria-current={modePanel === "buat" ? "page" : undefined}
                >
                  Buat routine
                </button>

                <button
                  type="button"
                  className={`nav-link nav-link--action ${
                    modePanel === "template" ? "nav-link--active" : ""
                  }`}
                  onClick={onBukaTemplate}
                  disabled={disabled}
                  aria-current={modePanel === "template" ? "page" : undefined}
                >
                  Pilih template
                </button>
              </>
            )}

            <button
              type="button"
              className="nav-link"
              aria-disabled="true"
              title="Fitur Statistik belum diaktifkan"
            >
              Statistik
            </button>
          </div>
        </div>

        <div className="nav-right" aria-label="Informasi pengguna">
          {sudahLogin ? (
            <>
              <p className="nav-user">
                <span className="nav-user-prefix">Masuk sebagai: </span>
                <strong>{user?.email ?? "Pengguna"}</strong>
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onLogout}
                disabled={disabled}
              >
                Logout
              </button>
            </>
          ) : (
            <p className="nav-user">Belum masuk</p>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Header;
