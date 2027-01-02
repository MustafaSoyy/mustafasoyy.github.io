import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import "../../interntrack/ui.css";
const stages = ["Hazırlık", "Başvuruldu", "Mülakat", "Teklif", "Olumsuz"];
function App() {
  const [key, setKey] = useState(""),
    [board, setBoard] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [editing, edit] = useState(null);
  async function sync(records) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/board", {
        method: records ? "PUT" : "GET",
        cache: "no-store",
        headers: { "Content-Type": "application/json", "X-Tracker-Key": key },
        body: records
          ? JSON.stringify({ revision: board.revision, records })
          : undefined,
      });
      if (!response.ok)
        throw Error(
          response.status === 409
            ? "Başka bir sekme kayıtları güncelledi. Yenileyin."
            : "Anahtarı ve başvuru bilgilerini kontrol edin.",
        );
      setBoard(await response.json());
      edit(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function submit(e) {
    e.preventDefault();
    const row = Object.fromEntries(new FormData(e.target));
    row.id = editing.id || crypto.randomUUID();
    sync([...board.records.filter((r) => r.id !== row.id), row]);
  }
  return (
    <main>
      <header>
        <h1>
          Intern<span>Track</span>
        </h1>
        {board && <button onClick={() => location.reload()}>Çıkış</button>}
      </header>
      <p role="alert">{error}</p>
      {!board ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sync();
          }}
        >
          <label>
            Hesap anahtarı
            <input
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              required
            />
          </label>
          <button disabled={busy} className="primary">
            Giriş
          </button>
        </form>
      ) : (
        <>
          <section>
            {stages.map((s) => (
              <div key={s}>
                {s}
                <b>{board.records.filter((r) => r.stage === s).length}</b>
              </div>
            ))}
          </section>
          <h2>Başvurular · {board.records.length}</h2>
          <div className="tools">
            <button disabled={busy} onClick={() => sync()}>
              Yenile
            </button>
            <button
              disabled={busy}
              className="primary"
              onClick={() => edit({})}
            >
              Başvuru ekle
            </button>
            <button onClick={() => window.print()}>PDF / Yazdır</button>
          </div>
          {editing && (
            <form key={editing.id || "new"} onSubmit={submit}>
              {[
                ["company", "Şirket", 70],
                ["role", "Pozisyon", 80],
                ["when", "Takip zamanı", 16],
                ["cv", "CV sürümü", 50],
                ["note", "Not", 180],
              ].map(([n, label, max]) => (
                <label key={n}>
                  {label}
                  <input
                    type={n === "when" ? "datetime-local" : "text"}
                    name={n}
                    maxLength={max}
                    defaultValue={editing[n]}
                    required={["company", "role"].includes(n)}
                  />
                </label>
              ))}
              <label>
                Durum
                <select name="stage" defaultValue={editing.stage}>
                  {stages.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <button disabled={busy} className="primary">
                Kaydet
              </button>{" "}
              <button type="button" onClick={() => edit(null)}>
                Vazgeç
              </button>
            </form>
          )}
          {board.records.map((r) => (
            <article key={r.id}>
              <div>
                <b>{r.company}</b>
                {r.role}
                <small>{r.cv}</small>
              </div>
              <div>
                <span>{r.stage}</span>
                <p>
                  {r.when.replace("T", " ")} {r.note}
                </p>
              </div>
              <button disabled={busy} onClick={() => edit(r)}>
                Düzenle
              </button>
              <button
                disabled={busy}
                onClick={() =>
                  confirm("Kayıt silinsin mi?") &&
                  sync(board.records.filter((x) => x.id !== r.id))
                }
              >
                Sil
              </button>
            </article>
          ))}
        </>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
