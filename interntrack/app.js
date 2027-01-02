"use strict";
const $ = (id) => document.getElementById(id);
const stages = ["Hazırlık", "Başvuruldu", "Mülakat", "Teklif", "Olumsuz"];
const key = "interntrack.v1",
  form = $("entry"),
  modal = document.querySelector("dialog");
let data = [],
  editing = null,
  preview = false,
  raw;
try {
  raw = localStorage.getItem(key);
  data = JSON.parse(raw || "[]");
  if (!Array.isArray(data)) throw Error();
} catch {
  raw = undefined;
  data = [];
  $("notice").textContent = "Kayıtlar okunamadı. Yazma devre dışı.";
}
for (const s of stages) {
  $("filter").add(new Option(s, s));
  form.elements.stage.add(new Option(s, s));
}
function persist(next) {
  if (!preview)
    try {
      if (raw !== localStorage.getItem(key)) throw Error();
      const value = JSON.stringify(next);
      localStorage.setItem(key, value);
      raw = value;
    } catch {
      alert(
        "Kaydedilemedi. Başka sekmedeki değişiklikleri görmek için sayfayı yenile.",
      );
      return false;
    }
  data = next;
  draw();
  return true;
}
function node(parent, type, text, cls) {
  const el = document.createElement(type);
  el.textContent = text || "";
  parent.append(el);
  if (cls) el.className = cls;
  return el;
}
function action(parent, label, click) {
  const b = node(parent, "button", label);
  b.onclick = click;
}
function openEntry(row) {
  editing = row?.id;
  form.reset();
  if (row)
    for (const k of ["company", "role", "stage", "when", "note", "cv"])
      form.elements[k].value = row[k];
  $("title").textContent = row ? "Başvuruyu düzenle" : "Yeni başvuru";
  modal.showModal();
}
form.onsubmit = (e) => {
  e.preventDefault();
  const row = Object.fromEntries(new FormData(form));
  row.id = editing || crypto.randomUUID();
  if (persist([...data.filter((r) => r.id !== row.id), row])) {
    modal.close();
    $("filter").value = "";
    $("query").value = "";
    draw();
  }
};
function visible() {
  const q = $("query").value.toLocaleLowerCase("tr");
  return data
    .filter(
      (r) =>
        (!$("filter").value || r.stage === $("filter").value) &&
        (r.company + " " + r.role).toLocaleLowerCase("tr").includes(q),
    )
    .sort((a, b) => (a.when || "z").localeCompare(b.when || "z"));
}
function calendar(r) {
  const stamp = (d) => d.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const d = new Date(r.when);
  const title = (r.company + " - " + r.role).replace(
    /[\\,;]/g,
    (x) => "\\" + x,
  );
  save(
    "gorusme.ics",
    "text/calendar",
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//InternTrack//TR",
      "BEGIN:VEVENT",
      "UID:" + r.id + "@interntrack",
      "DTSTAMP:" + stamp(new Date()),
      "DTSTART:" + stamp(d),
      "DTEND:" + stamp(new Date(+d + 1800000)),
      "SUMMARY:" + title,
      "BEGIN:VALARM",
      "TRIGGER:-PT30M",
      "ACTION:DISPLAY",
      "DESCRIPTION:InternTrack",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n"),
  );
}
function draw() {
  $("metrics").replaceChildren();
  $("list").replaceChildren();
  const now = new Date();
  for (const [title, n] of [
    ["Toplam", data.length],
    ["Mülakat", data.filter((r) => r.stage === "Mülakat").length],
    ["Teklif", data.filter((r) => r.stage === "Teklif").length],
    [
      "24 saat içinde",
      data.filter(
        (r) =>
          r.when &&
          new Date(r.when) >= now &&
          new Date(r.when) - now < 86400000 &&
          r.stage !== "Olumsuz",
      ).length,
    ],
  ]) {
    node(node($("metrics"), "div", title), "b", String(n));
  }
  const rows = visible();
  $("count").textContent = "· " + rows.length;
  if (!rows.length)
    node(
      $("list"),
      "article",
      data.length
        ? "Filtrelerle eşleşen başvuru yok."
        : "İlk başvurunu ekle veya örnek verilerle başla.",
    );
  for (const r of rows) {
    const card = node($("list"), "article"),
      info = node(card, "div");
    node(info, "b", r.company);
    node(info, "p", r.role);
    if (r.cv) node(info, "small", "CV · " + r.cv);
    const detail = node(card, "div");
    node(detail, "span", r.stage);
    if (r.when) {
      const date = new Date(r.when);
      node(
        detail,
        "small",
        date.toLocaleString("tr-TR", {
          dateStyle: "medium",
          timeStyle: "short",
        }),
        date < now ? "late" : "",
      );
    }
    node(detail, "p", r.note);
    if (r.when) action(card, "Takvim ↓", () => calendar(r));
    action(card, "Düzenle", () => openEntry(r));
    action(card, "Sil", () => {
      if (confirm("Bu kayıt silinsin mi?"))
        persist(data.filter((x) => x.id !== r.id));
    });
  }
  $("sample").hidden = !preview && !!data.length;
  $("sample").textContent = preview ? "Örnekten çık" : "Örnek verilerle dene";
  if (raw !== undefined)
    $("notice").textContent = preview
      ? "Örnek görünüm · Değişiklikler kaydedilmez."
      : "";
}
function save(filename, type, content) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
$("csv").onclick = () => {
  const quote = (x) =>
    '"' + (/^\s*[=+@-]/.test(x) ? "'" : "") + x.replaceAll('"', '""') + '"';
  save(
    "basvurular.csv",
    "text/csv;charset=utf-8",
    "\ufeffŞirket;Pozisyon;Durum;Zaman;CV;Not\r\n" +
      visible()
        .map((r) =>
          [r.company, r.role, r.stage, r.when, r.cv, r.note]
            .map(quote)
            .join(";"),
        )
        .join("\r\n"),
  );
};
$("sample").onclick = () => {
  preview = !preview;
  data = preview
    ? ["Kuzey Yazılım", "Atlas Veri", "Ada Mobil"].map((company, i) => ({
        id: crypto.randomUUID(),
        company,
        role: ["Backend", "Test otomasyonu", "Flutter"][i],
        stage: stages[[2, 1, 3][i]],
        when: i
          ? ""
          : new Date(
              Date.now() + 3600000 - new Date().getTimezoneOffset() * 60000,
            )
              .toISOString()
              .slice(0, 16),
        cv: "EN v2",
        note: ["Teknik görüşme", "Yanıt bekleniyor", "Tarihleri doğrula"][i],
      }))
    : [];
  $("filter").value = "";
  $("query").value = "";
  draw();
};
$("add").onclick = () => openEntry();
$("cancel").onclick = () => modal.close();
$("filter").onchange = $("query").oninput = draw;
$("pdf").onclick = () => window.print();
draw();
