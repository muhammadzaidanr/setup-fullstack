import { Suspense, lazy, useEffect, useMemo, useState } from "react";

import "./App.css";
import FormAuth from "./components/FormAuth";
import Header from "./components/Header";
import {
  getStoredUser,
  getToken,
  hapusSesi,
  requestApi,
  simpanSesi,
} from "./lib/api";
import { buatNamaTemplateUnik } from "./utils/routineUtils";

// Code-splitting: panel setelah login baru diunduh saat dibutuhkan
const DaftarRoutine = lazy(() => import("./components/DaftarRoutine"));
const DashboardHome = lazy(() => import("./components/DashboardHome"));
const FormRoutine = lazy(() => import("./components/FormRoutine"));
const RoutineDetail = lazy(() => import("./components/RoutineDetail"));
const TemplatePicker = lazy(() => import("./components/TemplatePicker"));

function tanggalHariIni() {
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  const hari = String(sekarang.getDate()).padStart(2, "0");
  return `${tahun}-${bulan}-${hari}`;
}

function buatFormAwal() {
  return {
    nama: "",
    fokus: "",
    catatan: "",
    tanggalLatihan: tanggalHariIni(),
    tingkat: "pemula",
    selesai: false,
  };
}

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
  const [idAktif, setIdAktif] = useState(null);
  const [modePanel, setModePanel] = useState("dashboard"); // "dashboard" | "sesi" | "detail" | "buat" | "edit" | "template"
  const [form, setForm] = useState(buatFormAwal);
  const [idEdit, setIdEdit] = useState(null);

  const [autoTimer, setAutoTimer] = useState(true);
  const [loading, setLoading] = useState(() => Boolean(getToken()));
  const [sibuk, setSibuk] = useState(false);
  const [error, setError] = useState("");
  const [pesan, setPesan] = useState("");

  const routineAktif = useMemo(
    () =>
      daftarRoutine.find((item) => item.id === idAktif) ??
      daftarRoutine[0] ??
      null,
    [daftarRoutine, idAktif],
  );

  function keluar(alasan = "") {
    hapusSesi();
    setToken(null);
    setUser(null);
    setDaftarRoutine([]);
    setIdAktif(null);
    setIdEdit(null);
    setModePanel("dashboard");
    setForm(buatFormAwal());
    setLoading(false);
    setPesan("");
    setError(alasan);
  }

  useEffect(() => {
    if (!token) {
      return undefined;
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
          const list = Array.isArray(data) ? data : [];
          setDaftarRoutine(list);
          setIdAktif((sebelumnya) =>
            list.some((item) => item.id === sebelumnya)
              ? sebelumnya
              : (list[0]?.id ?? null),
          );
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          if (err.status === 401) {
            keluar(
              "Sesi login sudah berakhir atau token tidak valid. Masuk ulang untuk melanjutkan.",
            );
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

  function tanganiErrorApi(err) {
    if (err.status === 401) {
      keluar(
        "Sesi login sudah berakhir atau token tidak valid. Masuk ulang untuk melanjutkan.",
      );
    } else {
      setError(err.message);
    }
  }

  function perbaruiRoutineDiDaftar(routineTerbaru) {
    setDaftarRoutine((sebelumnya) =>
      sebelumnya.map((item) =>
        item.id === routineTerbaru.id ? routineTerbaru : item,
      ),
    );
  }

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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formAuth.email.trim(),
          password: formAuth.password,
        }),
      });

      simpanSesi(hasil.accessToken, hasil.user);
      setToken(hasil.accessToken);
      setUser(hasil.user);
      setFormAuth(FORM_AUTH_AWAL);
      setModePanel("dashboard");
      setPesan(
        modeAuth === "register"
          ? "Akun berhasil dibuat. Anda sudah masuk."
          : "Berhasil masuk ke SetUp.",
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

  function keDashboard() {
    setIdEdit(null);
    setModePanel("dashboard");
    setError("");
    setPesan("");
  }

  function bukaFormBuat() {
    setIdEdit(null);
    setForm(buatFormAwal());
    setModePanel("buat");
    setError("");
    setPesan("");
  }

  function bukaDaftarSesi() {
    setIdEdit(null);
    setModePanel("sesi");
    setError("");
    setPesan("");
  }

  function bukaPanelTemplate() {
    setIdEdit(null);
    setModePanel("template");
    setError("");
    setPesan("");
  }

  function mulaiEdit(routine) {
    setIdEdit(routine.id);
    setForm({
      nama: routine.nama,
      fokus: routine.fokus,
      catatan: routine.catatan ?? "",
      tanggalLatihan: routine.tanggalLatihan?.slice(0, 10) ?? "",
      tingkat: routine.tingkat,
      selesai: routine.selesai,
    });
    setModePanel("edit");
    setError("");
    setPesan("");
  }

  function batalForm() {
    const sedangEdit = modePanel === "edit";
    setIdEdit(null);
    setForm(buatFormAwal());
    setModePanel(sedangEdit && routineAktif ? "detail" : "dashboard");
  }

  async function simpanRoutine(event) {
    event.preventDefault();
    setSibuk(true);
    setError("");
    setPesan("");

    const payload = {
      nama: form.nama.trim(),
      fokus: form.fokus.trim(),
      catatan: form.catatan.trim() || null,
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
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      if (idEdit) {
        perbaruiRoutineDiDaftar(hasil);
        setIdAktif(hasil.id);
        setPesan("Informasi routine berhasil diperbarui.");
      } else {
        setDaftarRoutine((sebelumnya) => [hasil, ...sebelumnya]);
        setIdAktif(hasil.id);
        setPesan(
          "Routine baru berhasil dibuat. Tambahkan daftar gerakan di bawah.",
        );
      }

      setIdEdit(null);
      setForm(buatFormAwal());
      setModePanel("detail");
    } catch (err) {
      tanganiErrorApi(err);
    } finally {
      setSibuk(false);
    }
  }

  async function gunakanTemplate(template) {
    setSibuk(true);
    setError("");
    setPesan("");

    const namaUnik = buatNamaTemplateUnik(template.nama, daftarRoutine);

    try {
      const hasil = await requestApi("/routines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: namaUnik,
          fokus: template.fokus,
          catatan: template.catatan,
          tanggalLatihan: tanggalHariIni(),
          tingkat: template.tingkat,
          exercises: template.exercises,
        }),
      });

      setDaftarRoutine((sebelumnya) => [hasil, ...sebelumnya]);
      setIdAktif(hasil.id);
      setModePanel("detail");
      setPesan(`Sesi "${namaUnik}" siap dicatat.`);
    } catch (err) {
      tanganiErrorApi(err);
    } finally {
      setSibuk(false);
    }
  }

  async function duplikatRoutine(id) {
    setSibuk(true);
    setError("");
    setPesan("");

    try {
      const hasil = await requestApi(`/routines/${id}/duplicate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tanggalLatihan: tanggalHariIni() }),
      });

      setDaftarRoutine((sebelumnya) => [hasil, ...sebelumnya]);
      setIdAktif(hasil.id);
      setModePanel("detail");
      setPesan(
        `Sesi baru "${hasil.nama}" dibuat dari salinan routine sebelumnya dengan semua set direset.`,
      );
    } catch (err) {
      tanganiErrorApi(err);
    } finally {
      setSibuk(false);
    }
  }

  async function toggleSelesaiRoutine(routine) {
    setSibuk(true);
    setError("");
    setPesan("");

    try {
      const hasil = await requestApi(`/routines/${routine.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selesai: !routine.selesai }),
      });

      perbaruiRoutineDiDaftar(hasil);
      setPesan(
        hasil.selesai
          ? `Routine "${hasil.nama}" ditandai selesai.`
          : `Routine "${hasil.nama}" dibuka kembali.`,
      );
    } catch (err) {
      tanganiErrorApi(err);
    } finally {
      setSibuk(false);
    }
  }

  async function simpanCatatanSesi(routineId, catatan) {
    setSibuk(true);
    setError("");
    setPesan("");

    try {
      const hasil = await requestApi(`/routines/${routineId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ catatan }),
      });

      perbaruiRoutineDiDaftar(hasil);
      setPesan("Catatan sesi disimpan.");
    } catch (err) {
      tanganiErrorApi(err);
    } finally {
      setSibuk(false);
    }
  }

  async function hapusRoutine(id) {
    setSibuk(true);
    setError("");
    setPesan("");

    try {
      await requestApi(`/routines/${id}`, { method: "DELETE" });

      setDaftarRoutine((sebelumnya) => {
        const sisa = sebelumnya.filter((item) => item.id !== id);
        if (idAktif === id) {
          setIdAktif(sisa[0]?.id ?? null);
          if (sisa.length === 0) {
            setModePanel("dashboard");
          }
        }
        return sisa;
      });

      if (idEdit === id) {
        batalForm();
      }

      setPesan("Routine berhasil dihapus.");
    } catch (err) {
      tanganiErrorApi(err);
    } finally {
      setSibuk(false);
    }
  }

  async function tambahGerakan(routineId, payload) {
    setSibuk(true);
    setError("");
    setPesan("");

    try {
      const hasil = await requestApi(`/routines/${routineId}/exercises`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      perbaruiRoutineDiDaftar(hasil);
      setPesan(`Gerakan "${payload.nama}" ditambahkan.`);
      return true;
    } catch (err) {
      tanganiErrorApi(err);
      return false;
    } finally {
      setSibuk(false);
    }
  }

  async function hapusGerakan(routineId, exerciseId) {
    setSibuk(true);
    setError("");
    setPesan("");

    try {
      const hasil = await requestApi(
        `/routines/${routineId}/exercises/${exerciseId}`,
        { method: "DELETE" },
      );

      perbaruiRoutineDiDaftar(hasil);
      setPesan("Gerakan dihapus dari routine.");
    } catch (err) {
      tanganiErrorApi(err);
    } finally {
      setSibuk(false);
    }
  }

  async function tambahSet(routineId, exerciseId) {
    setSibuk(true);
    setError("");

    try {
      const hasil = await requestApi(
        `/routines/${routineId}/exercises/${exerciseId}/sets`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        },
      );

      perbaruiRoutineDiDaftar(hasil);
    } catch (err) {
      tanganiErrorApi(err);
    } finally {
      setSibuk(false);
    }
  }

  async function updateSet(routineId, setId, payload) {
    setError("");

    try {
      const hasil = await requestApi(`/routines/${routineId}/sets/${setId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      perbaruiRoutineDiDaftar(hasil);
    } catch (err) {
      tanganiErrorApi(err);
    }
  }

  async function hapusSet(routineId, setId) {
    setSibuk(true);
    setError("");

    try {
      const hasil = await requestApi(`/routines/${routineId}/sets/${setId}`, {
        method: "DELETE",
      });

      perbaruiRoutineDiDaftar(hasil);
    } catch (err) {
      tanganiErrorApi(err);
    } finally {
      setSibuk(false);
    }
  }

  const fallbackSkeleton = (
    <div
      className="skeleton-stack"
      role="status"
      aria-label="Memuat data latihan"
    >
      <div className="skeleton-line skeleton-line--lg" />
      <div className="skeleton-line skeleton-line--md" />
      <div className="skeleton-line skeleton-line--sm" />
    </div>
  );

  return (
    <div className="app-layout">
      <Header
        judul="SetUp"
        user={token ? user : null}
        sudahLogin={Boolean(token)}
        modePanel={modePanel}
        disabled={loading || sibuk}
        onKeDashboard={keDashboard}
        onBuatRoutine={bukaFormBuat}
        onBukaTemplate={bukaPanelTemplate}
        onLogout={() => keluar()}
      />

      <main className="app-shell">
        {error && (
          <div role="alert" className="alert alert-error">
            <span>{error}</span>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setError("")}
            >
              Tutup
            </button>
          </div>
        )}

        {pesan && (
          <div role="status" className="alert alert-status">
            <span>{pesan}</span>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setPesan("")}
            >
              Tutup
            </button>
          </div>
        )}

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
          <div className="workspace-single">
            <Suspense fallback={fallbackSkeleton}>
              {loading ? (
                fallbackSkeleton
              ) : modePanel === "buat" || modePanel === "edit" ? (
                <FormRoutine
                  form={form}
                  sedangEdit={modePanel === "edit"}
                  disabled={sibuk}
                  onChange={ubahInput}
                  onSubmit={simpanRoutine}
                  onBatal={batalForm}
                />
              ) : modePanel === "template" ? (
                <TemplatePicker
                  disabled={sibuk}
                  onGunakanTemplate={gunakanTemplate}
                  onTutup={keDashboard}
                />
              ) : modePanel === "sesi" ? (
                <DaftarRoutine
                  daftarRoutine={daftarRoutine}
                  disabled={sibuk}
                  onPilih={(id) => {
                    setIdAktif(id);
                    setModePanel("detail");
                    setError("");
                    setPesan("");
                  }}
                  onBuatRoutine={bukaFormBuat}
                  onKembali={keDashboard}
                />
              ) : modePanel === "detail" && routineAktif ? (
                <RoutineDetail
                  key={routineAktif.id}
                  routine={routineAktif}
                  disabled={sibuk}
                  autoTimer={autoTimer}
                  onToggleAutoTimer={setAutoTimer}
                  onEditInfo={mulaiEdit}
                  onToggleSelesaiRoutine={toggleSelesaiRoutine}
                  onSimpanCatatanSesi={simpanCatatanSesi}
                  onDuplikatRoutine={duplikatRoutine}
                  onHapusRoutine={hapusRoutine}
                  onTambahGerakan={tambahGerakan}
                  onHapusGerakan={hapusGerakan}
                  onTambahSet={tambahSet}
                  onUpdateSet={updateSet}
                  onHapusSet={hapusSet}
                />
              ) : (
                <DashboardHome
                  daftarRoutine={daftarRoutine}
                  disabled={sibuk}
                  onMulaiRekomendasi={gunakanTemplate}
                  onBukaDaftarSesi={bukaDaftarSesi}
                  onBuatRoutine={bukaFormBuat}
                  onBukaRoutine={(id) => {
                    setIdAktif(id);
                    setModePanel("detail");
                    setError("");
                    setPesan("");
                  }}
                />
              )}
            </Suspense>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;