import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <main className="app-shell">
          <div role="alert" className="alert alert-error">
            <div>
              <strong>Terjadi error saat menampilkan halaman.</strong>
              <p>
                {this.state.error?.message ||
                  "Kesalahan tidak diketahui pada komponen React."}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Muat ulang halaman
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
