import { useEffect, useState } from "react";

import Header from "./components/Header";
import FormAuth from "./components/FormAuth";
import FormRoutine from "./components/FormRoutine";
import DaftarRoutine from "./components/DaftarRoutine";
import RingkasanRoutine from "./components/RingkasanRoutine";
import {
  getStoredUser,
  getToken,
  hapusSesi,
  requestApi,
  simpanSesi,
} from "./lib/api";

const FORM_AWAL = {
  nama: "",
  fokus: "",
  tanggalLatihan: "",
  tingkat: "pemula",
  selesai: false,
};

const FORM_AUTH_AWAL = {
  email: "",
  password: "",
};

function App() {
  const [token, setToken] = useState(() => getToken());
  const [user, setUser] = useState(() => getStoredUser());
  const [modeAuth, setModeAuth] = useState("login");
  const [formAuth, setFormAuth] = useState(FORM_AUTH_AWAL);

  const [daftarRoutine, setDaftarRoutine] = useState([]);
  const [form, setForm] = useState(FORM_AWAL);
  const [idEdit, setIdEdit] = useState(null);

  const [loading, setLoading] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const [error, setError] = useState("");
  const [pesan, setPesan] = useState("");

  function keluar(alasan = "") {
    hapusSesi();
    setToken(null);
    setUser(null);
    setDaftarRoutine([]);
    setIdEdit(null);
    setForm(FORM_AWAL);
    setPesan("");
    setError(alasan);
  }

  useEffect(() => {
    if (!token) {
      setDaftarRoutine([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    async function muatRoutine() {
      setLoading(true);
      setError("");

      try {
        const data = await requestApi("/routines", {
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setDaftarRoutine(data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          if (err.status === 401) {
            keluar("Sesi berakhir atau token tidak valid. Silakan login ulang.");
          } else {
            setError(err.message);
          }
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    muatRoutine();

    return () => controller.abort();
  }, [token]);

  function ubahInputAuth(event) {
    const { name, value } = event.target;
    setFormAuth((sebelumnya) => ({
      ...sebelumnya,
      [name]: value,
    }));
  }

  function gantiModeAuth() {
    setModeAuth((sebelumnya) =>
      sebelumnya === "login" ? "register" : "login",
    );
    setError("");
    setPesan("");
  }

  async function kirimAuth(event) {
    event.preventDefault();
    setSibuk(true);
    setError("");
    setPesan("");

    const endpoint =
      modeAuth === "register" ? "/auth/register" : "/auth/login";

    try {
      const hasil = await requestApi(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formAuth.email.trim(),
          password: formAuth.password,
        }),
      });

      simpanSesi(hasil.accessToken, hasil.user);
      setToken(hasil.accessToken);
      setUser(hasil.user);
      setFormAuth(FORM_AUTH_AWAL);
      setPesan(
        modeAuth === "register"
          ? "Registrasi berhasil. Anda sudah masuk."
          : "Login berhasil.",
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSibuk(false);
    }
  }

  function ubahInput(event) {
    const { name, value, type, checked } = event.target;

    setForm((sebelumnya) => ({
      ...sebelumnya,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function resetForm() {
    setForm(FORM_AWAL);
    setIdEdit(null);
  }

  function mulaiEdit(routine) {
    setIdEdit(routine.id);

    setForm({
      nama: routine.nama,
      fokus: routine.fokus,
      tanggalLatihan: routine.tanggalLatihan?.slice(0, 10) ?? "",
      tingkat: routine.tingkat,
      selesai: routine.selesai,
    });

    setError("");
    setPesan("");
  }

  async function simpanRoutine(event) {
    event.preventDefault();

    setSibuk(true);
    setError("");
    setPesan("");

    const payload = {
      nama: form.nama.trim(),
      fokus: form.fokus.trim(),
      tanggalLatihan: form.tanggalLatihan || null,
      tingkat: form.tingkat,
    };

    if (idEdit) {
      payload.selesai = form.selesai;
    }

    try {
      const hasil = await requestApi(
        idEdit ? `/routines/${idEdit}` : "/routines",
        {
          method: idEdit ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      if (idEdit) {
        setDaftarRoutine((sebelumnya) =>
          sebelumnya.map((routine) =>
            routine.id === hasil.id ? hasil : routine,
          ),
        );

        setPesan("Routine berhasil diubah.");
      } else {
        setDaftarRoutine((sebelumnya) => [
          hasil,
          ...sebelumnya,
        ]);

        setPesan("Routine berhasil ditambahkan.");
      }

      resetForm();
    } catch (err) {
      if (err.status === 401) {
        keluar("Sesi tidak valid. Silakan login ulang.");
      } else {
        setError(err.message);
      }
    } finally {
      setSibuk(false);
    }
  }

  async function hapusRoutine(id) {
    setSibuk(true);
    setError("");
    setPesan("");

    try {
      await requestApi(`/routines/${id}`, {
        method: "DELETE",
      });

      setDaftarRoutine((sebelumnya) =>
        sebelumnya.filter((routine) => routine.id !== id),
      );

      if (idEdit === id) {
        resetForm();
      }

      setPesan("Routine berhasil dihapus.");
    } catch (err) {
      if (err.status === 401) {
        keluar("Sesi tidak valid. Silakan login ulang.");
      } else {
        setError(err.message);
      }
    } finally {
      setSibuk(false);
    }
  }

  return (
    <main>
      <Header judul="SetUp Fullstack" />

      {error && (
        <p role="alert" style={{ color: "crimson" }}>
          {error}
        </p>
      )}

      {pesan && <p role="status">{pesan}</p>}

      {!token ? (
        <FormAuth
          mode={modeAuth}
          form={formAuth}
          disabled={sibuk}
          onChange={ubahInputAuth}
          onSubmit={kirimAuth}
          onGantiMode={gantiModeAuth}
        />
      ) : (
        <>
          <section>
            <p>
              Masuk sebagai: <strong>{user?.email ?? "Pengguna"}</strong>{" "}
              <button
                type="button"
                onClick={() => keluar()}
                disabled={sibuk}
              >
                Logout
              </button>
            </p>
          </section>

          <FormRoutine
            form={form}
            sedangEdit={idEdit !== null}
            disabled={loading || sibuk}
            onChange={ubahInput}
            onSubmit={simpanRoutine}
            onBatal={resetForm}
          />

          <RingkasanRoutine jumlah={daftarRoutine.length} />

          {loading ? (
            <p role="status">Memuat routine dari backend...</p>
          ) : (
            <DaftarRoutine
              daftarRoutine={daftarRoutine}
              onEdit={mulaiEdit}
              onHapus={hapusRoutine}
              disabled={sibuk}
            />
          )}
        </>
      )}
    </main>
  );
}

export default App;