"use client";
import { useState } from "react";
import { precio, fotos } from "@/lib/format";

const VACIO = {
  name: "", category: "", brand: "", ram: "", cpu: "", inches: "",
  price: "", old_price: "", stock: "0", img: "", video: "", warranty: "", specs: "",
};
const inp = "w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm";
const hdr = { "Content-Type": "application/json" };

function Campo({ label, children }) {
  return (
    <label className="block text-xs text-slate-400">
      {label}
      <div className="mt-1 text-slate-100">{children}</div>
    </label>
  );
}

function Form({ inicial, categorias, cerrar }) {
  const [d, setD] = useState(() => {
    const b = { ...VACIO };
    for (const k in VACIO) if (inicial && inicial[k] != null) b[k] = String(inicial[k]);
    return b;
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const set = (k, v) => setD((x) => ({ ...x, [k]: v }));
  const t = (k, p = {}) => (
    <input className={inp} value={d[k]} onChange={(e) => set(k, e.target.value)} {...p} />
  );
  const lista = fotos(d.img);

  async function subir(e) {
    const el = e.target;
    const files = [...el.files];
    if (!files.length) return;
    setBusy(true);
    setMsg("");
    const urls = [...lista];
    for (const f of files) {
      const fd = new FormData();
      fd.append("file", f);
      const r = await fetch("/api/upload", { method: "POST", body: fd });
      const j = await r.json().catch(() => ({}));
      if (r.ok) urls.push(j.url);
      else setMsg(`${f.name}: ${j.error || "error " + r.status}`);
    }
    set("img", urls.join(","));
    el.value = "";
    setBusy(false);
  }

  async function guardar(e) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const id = inicial?.id;
    const r = await fetch(id ? `/api/productos/${id}` : "/api/productos", {
      method: id ? "PUT" : "POST",
      headers: hdr,
      body: JSON.stringify(d),
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok) return location.reload();
    setMsg(j.error || "Error " + r.status);
    setBusy(false);
  }

  return (
    <form onSubmit={guardar} className="space-y-3">
      <h2 className="font-bold">{inicial?.id ? "Editar producto" : "Nuevo producto"}</h2>
      <Campo label="Nombre">{t("name", { required: true })}</Campo>
      <Campo label="Categoría">
        <select className={inp} value={d.category} onChange={(e) => set("category", e.target.value)} required>
          <option value="">Elegir</option>
          {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </Campo>
      <div className="grid grid-cols-2 gap-3">
        <Campo label="Marca">{t("brand")}</Campo>
        <Campo label="Procesador">{t("cpu")}</Campo>
        <Campo label="RAM (GB)">{t("ram", { type: "number", inputMode: "numeric" })}</Campo>
        <Campo label="Pantalla (pulgadas)">{t("inches", { type: "number", step: "any" })}</Campo>
        <Campo label="Precio">{t("price", { type: "number", required: true })}</Campo>
        <Campo label="Precio anterior">{t("old_price", { type: "number" })}</Campo>
        <Campo label="Stock">{t("stock", { type: "number", required: true })}</Campo>
        <Campo label="Garantía">{t("warranty")}</Campo>
      </div>
      <Campo label="Video (URL)">{t("video")}</Campo>
      <Campo label="Specs (una por línea)">
        <textarea className={inp} rows={4} value={d.specs} onChange={(e) => set("specs", e.target.value)} />
      </Campo>
      <Campo label="Fotos (máx. 4 MB c/u)">
        <input type="file" accept="image/*" multiple onChange={subir} disabled={busy} className="text-sm" />
      </Campo>
      {lista.length > 0 && (
        <div className="flex gap-2 overflow-x-auto">
          {lista.map((u) => (
            <div key={u} className="relative shrink-0">
              <img src={u} alt="" className="h-20 w-20 object-cover rounded-lg bg-slate-800" />
              <button
                type="button"
                onClick={() => set("img", lista.filter((x) => x !== u).join(","))}
                className="absolute top-0 right-0 bg-red-600 rounded-full w-6 h-6 text-xs"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
      {msg && <p className="text-sm text-red-400">{msg}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={cerrar} className="flex-1 rounded-lg border border-slate-600 py-2">Cancelar</button>
        <button disabled={busy} className="flex-1 rounded-lg bg-sky-600 py-2 font-semibold disabled:opacity-50">
          {busy ? "Espera..." : "Guardar"}
        </button>
      </div>
    </form>
  );
}

const CAMPOS_NEGOCIO = [
  ["whatsapp", "WhatsApp (con 591, solo números)", { inputMode: "numeric" }],
  ["direccion", "Dirección", {}],
  ["facebook", "Facebook (link)", {}],
  ["instagram", "Instagram (link)", {}],
  ["tiktok", "TikTok (link)", {}],
];

function DatosNegocio({ inicial }) {
  const [d, setD] = useState(inicial);
  const [abierto, setAbierto] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function guardar(e) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const r = await fetch("/api/config", { method: "PUT", headers: hdr, body: JSON.stringify(d) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (r.ok) {
      setD(j);
      setMsg("Guardado");
    } else setMsg(j.error || "Error " + r.status);
  }

  return (
    <div className="rounded-xl bg-slate-900 border border-slate-800 p-3 mb-3">
      <button type="button" onClick={() => setAbierto(!abierto)} className="w-full text-left text-sm font-semibold">
        {abierto ? "▾" : "▸"} Datos del negocio
      </button>
      {abierto && (
        <form onSubmit={guardar} className="mt-3 space-y-3">
          {CAMPOS_NEGOCIO.map(([k, label, extra]) => (
            <Campo key={k} label={label}>
              <input className={inp} value={d[k] || ""} onChange={(e) => setD((x) => ({ ...x, [k]: e.target.value }))} {...extra} />
            </Campo>
          ))}
          {msg && <p className="text-sm text-slate-300">{msg}</p>}
          <button disabled={busy} className="w-full rounded-lg bg-sky-600 py-2 font-semibold disabled:opacity-50">
            {busy ? "Espera..." : "Guardar datos"}
          </button>
        </form>
      )}
    </div>
  );
}

export default function AdminPanel({ productos, categorias, config }) {
  const [ed, setEd] = useState(null);
  const [err, setErr] = useState("");
  const bajos = productos.filter((p) => p.stock <= 3).sort((a, b) => a.stock - b.stock);

  async function borrar(p) {
    if (!confirm(`¿Borrar "${p.name}"?`)) return;
    const r = await fetch(`/api/productos/${p.id}`, { method: "DELETE" });
    if (r.ok) return location.reload();
    const j = await r.json().catch(() => ({}));
    setErr(j.error || "Error " + r.status);
  }
  async function salir() {
    await fetch("/api/admin/login", { method: "DELETE" });
    location.reload();
  }

  if (ed) return <Form inicial={ed.id ? ed : null} categorias={categorias} cerrar={() => setEd(null)} />;

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h1 className="text-xl font-bold">Admin</h1>
        <button onClick={salir} className="text-sm text-slate-400">Salir</button>
      </div>
      <DatosNegocio inicial={config} />
      {bajos.length > 0 && (
        <div className="rounded-xl border border-red-800 bg-red-950/40 p-3 mb-3 text-sm">
          <p className="font-semibold text-red-300">Se están acabando ({bajos.length})</p>
          <ul className="mt-1 text-slate-300">
            {bajos.map((p) => (
              <li key={p.id}>{p.name}: {p.stock <= 0 ? "agotado" : `quedan ${p.stock}`}</li>
            ))}
          </ul>
        </div>
      )}
      <button onClick={() => setEd({})} className="w-full rounded-lg bg-sky-600 py-2 font-semibold mb-3">
        + Nuevo producto
      </button>
      {err && <p className="text-sm text-red-400 mb-2">{err}</p>}
      <p className="text-sm text-slate-400 mb-2">{productos.length} producto(s)</p>
      <ul className="space-y-2">
        {productos.map((p) => (
          <li key={p.id} className="flex items-center gap-3 rounded-xl bg-slate-900 border border-slate-800 p-2">
            {fotos(p.img)[0] ? (
              <img src={fotos(p.img)[0]} alt="" className="h-14 w-14 object-cover rounded-lg bg-slate-800" />
            ) : (
              <div className="h-14 w-14 rounded-lg bg-slate-800" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{p.name}</p>
              <p className="text-xs text-slate-400">
                {precio(p.price)} ·{" "}
                <span className={p.stock <= 3 ? "text-red-400" : ""}>stock {p.stock}</span>
              </p>
            </div>
            <button onClick={() => setEd(p)} className="text-xs px-2 py-1 rounded border border-slate-600">Editar</button>
            <button onClick={() => borrar(p)} className="text-xs px-2 py-1 rounded border border-red-700 text-red-400">Borrar</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
