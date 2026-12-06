import { useEffect, useImperativeHandle, useRef, useState } from "react";

const PRESET_DETIK = [60, 90, 120];

function formatWaktu(totalDetik) {
  const aman = Math.max(0, Math.floor(totalDetik));
  const menit = Math.floor(aman / 60);
  const detik = aman % 60;
  return `${String(menit).padStart(2, "0")}:${String(detik).padStart(2, "0")}`;
}

function bunyikanNotifikasi() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const sekarang = ctx.currentTime;

    [0, 0.22].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = offset === 0 ? 740 : 987;
      gain.gain.setValueAtTime(0.12, sekarang + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, sekarang + offset + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(sekarang + offset);
      osc.stop(sekarang + offset + 0.19);
    });
  } catch {
    // Browser dapat memblokir audio tanpa interaksi langsung.
  }
}

function RestTimer({
  autoMulai,
  onToggleAuto,
  setSelesai = 0,
  totalSet = 0,
  ref,
}) {
  const [durasiDetik, setDurasiDetik] = useState(90);
  const [inputCustom, setInputCustom] = useState("90");
  const [sisaDetik, setSisaDetik] = useState(90);
  const [berjalan, setBerjalan] = useState(false);
  const [waktuHabis, setWaktuHabis] = useState(false);

  const targetWaktuRef = useRef(null);

  useImperativeHandle(
    ref,
    () => ({
      mulaiOtomatis() {
        if (autoMulai && durasiDetik > 0) {
          targetWaktuRef.current = Date.now() + durasiDetik * 1000;
          setSisaDetik(durasiDetik);
          setWaktuHabis(false);
          setBerjalan(true);
        }
      },
    }),
    [autoMulai, durasiDetik],
  );

  useEffect(() => {
    if (!berjalan) return undefined;

    const intervalId = window.setInterval(() => {
      if (!targetWaktuRef.current) return;

      const sisa = Math.ceil((targetWaktuRef.current - Date.now()) / 1000);
      if (sisa <= 0) {
        setSisaDetik(0);
        setBerjalan(false);
        setWaktuHabis(true);
        targetWaktuRef.current = null;
        bunyikanNotifikasi();
      } else {
        setSisaDetik(sisa);
      }
    }, 250);

    return () => window.clearInterval(intervalId);
  }, [berjalan]);

  function pilihPreset(detik) {
    setDurasiDetik(detik);
    setInputCustom(String(detik));
    setSisaDetik(detik);
    setWaktuHabis(false);
    setBerjalan(false);
    targetWaktuRef.current = null;
  }

  function terapkanCustom(event) {
    const raw = event.target.value;
    setInputCustom(raw);

    const angka = Number.parseInt(raw, 10);
    if (!Number.isNaN(angka) && angka >= 10 && angka <= 600) {
      setDurasiDetik(angka);
      if (!berjalan) {
        setSisaDetik(angka);
        setWaktuHabis(false);
      }
    }
  }

  function mulaiAtauJeda() {
    if (berjalan) {
      setBerjalan(false);
      targetWaktuRef.current = null;
      return;
    }

    const awal = sisaDetik > 0 ? sisaDetik : durasiDetik;
    targetWaktuRef.current = Date.now() + awal * 1000;
    setSisaDetik(awal);
    setWaktuHabis(false);
    setBerjalan(true);
  }

  function resetTimer() {
    setBerjalan(false);
    setWaktuHabis(false);
    setSisaDetik(durasiDetik);
    targetWaktuRef.current = null;
  }

  const rasio = totalSet > 0 ? Math.min(1, setSelesai / totalSet) : 0;
  const persen = Math.round(rasio * 100);
  const semuaSetSelesai = totalSet > 0 && setSelesai === totalSet;

  const timerClass = [
    "rest-timer",
    berjalan ? "rest-timer--running" : "",
    waktuHabis ? "rest-timer--done" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section
      className={timerClass}
      aria-label="Progres sesi dan timer istirahat antar-set"
    >
      <div className="session-progress">
        <div className="session-progress-row">
          <span className="session-progress-label">Progres latihan</span>
          <span
            className={`session-progress-value ${
              semuaSetSelesai ? "session-progress-value--complete" : ""
            }`}
          >
            {setSelesai}/{totalSet} set ({persen}%)
          </span>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={persen}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Persentase set selesai"
        >
          <div
            className="progress-fill"
            style={{ transform: `scaleX(${rasio})` }}
          />
        </div>
      </div>

      <div className="rest-timer-main">
        <div className="rest-timer-readout">
          <span className="rest-timer-label">Istirahat antar-set</span>
          <span className="rest-timer-clock" aria-live="off">
            {formatWaktu(sisaDetik)}
          </span>
          {waktuHabis && (
            <span className="rest-timer-done-text" role="status">
              Waktu istirahat habis. Siap lanjut ke set berikutnya.
            </span>
          )}
        </div>

        <div className="rest-timer-controls">
          <div className="timer-presets" role="group" aria-label="Durasi cepat">
            {PRESET_DETIK.map((detik) => (
              <button
                key={detik}
                type="button"
                className={`timer-preset-btn ${
                  durasiDetik === detik ? "timer-preset-btn--active" : ""
                }`}
                onClick={() => pilihPreset(detik)}
              >
                {detik}d
              </button>
            ))}
          </div>

          <label className="timer-custom-group">
            <span className="sr-only">Durasi istirahat custom dalam detik</span>
            <input
              type="number"
              className="timer-custom-input"
              min={10}
              max={600}
              step={5}
              value={inputCustom}
              onChange={terapkanCustom}
              aria-label="Durasi custom (detik)"
            />
            <span className="sidebar-meta">dtk</span>
          </label>

          <button
            type="button"
            className={berjalan ? "btn btn-secondary" : "btn btn-strong"}
            onClick={mulaiAtauJeda}
          >
            {berjalan ? "Jeda timer" : "Mulai timer"}
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={resetTimer}
            disabled={!berjalan && sisaDetik === durasiDetik && !waktuHabis}
          >
            Reset timer
          </button>

          <label className="timer-auto-toggle">
            <input
              type="checkbox"
              checked={autoMulai}
              onChange={(event) => onToggleAuto(event.target.checked)}
            />
            <span>Mulai otomatis saat set selesai</span>
          </label>
        </div>
      </div>
    </section>
  );
}

export default RestTimer;
