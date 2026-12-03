"use client";
import { useEffect, useState } from "react";
import { precio, fotos } from "@/lib/format";
import AdminVentas from "@/components/AdminVentas";
import AdminPromociones from "@/components/AdminPromociones";
import AdminInventario from "@/components/AdminInventario";
import { FiSearch, FiBell, FiAlertTriangle, FiChevronDown, FiLogOut, FiExternalLink, FiShoppingBag, FiClock } from "react-icons/fi";
import { Toaster, toast } from "sonner";

const VACIO = {
  name: "", category: "", brand: "", ram: "", cpu: "", inches: "",
  price: "", old_price: "", stock: "0", img: "", video: "", warranty: "", specs: "",
};
const inp = "w-full rounded-lg border border-slate-500 bg-slate-700/50 px-3 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30";
const hdr = { "Content-Type": "application/json" };

function Campo({ label, children }) {
  return (
    <label className="block text-xs font-semibold text-slate-200">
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
    <form onSubmit={guardar} className="space-y-4 rounded-2xl border border-slate-600 bg-slate-800 p-4 shadow-xl shadow-black/30 sm:p-6">
      <h2 className="text-lg font-extrabold text-white">{inicial?.id ? "Editar producto" : "Nuevo producto"}</h2>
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
        <Campo label="Precio">{t("price", { type: "number", step: "any", required: true })}</Campo>
        <Campo label="Precio anterior">{t("old_price", { type: "number", step: "any" })}</Campo>
        <Campo label="Stock">{t("stock", { type: "number", required: true })}</Campo>
        <Campo label="Garantía">{t("warranty")}</Campo>
      </div>
      <Campo label="Video (URL)">{t("video")}</Campo>
      <Campo label="Specs (una por línea)">
        <textarea className={inp} rows={4} value={d.specs} onChange={(e) => set("specs", e.target.value)} />
      </Campo>
      <Campo label="Fotos (máx. 4 MB c/u)">
        <input type="file" accept="image/*" multiple onChange={subir} disabled={busy} className="block w-full text-sm text-slate-200 file:mr-3 file:rounded-lg file:border-0 file:bg-[#087BFF] file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white" />
      </Campo>
      {lista.length > 0 && (
        <div className="flex gap-2 overflow-x-auto">
          {lista.map((u) => (
            <div key={u} className="relative shrink-0">
              <img src={u} alt="" className="h-20 w-20 object-cover rounded-lg bg-slate-800" />
              <button
                type="button"
                onClick={() => set("img", lista.filter((x) => x !== u).join(","))}
                className="absolute -right-1 -top-1 h-7 w-7 rounded-full bg-red-600 text-sm font-bold text-white shadow-lg"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
      {msg && <p className="text-sm text-red-400">{msg}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={cerrar} className="flex-1 rounded-lg border border-slate-500 py-2.5 font-semibold text-slate-200 hover:bg-slate-700">Cancelar</button>
        <button disabled={busy} className="flex-1 rounded-lg bg-[#087BFF] py-2.5 font-bold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500 disabled:opacity-50">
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
          <button disabled={busy} className="w-full rounded-lg bg-[#087BFF] py-2 font-semibold hover:bg-blue-500 disabled:opacity-50">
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
  const [seccion, setSeccion] = useState("productos");
  const [q, setQ] = useState("");
  const [menu, setMenu] = useState(null);
  const [fStock, setFStock] = useState("todos");
  useEffect(() => {
    if (err) toast.error(err);
  }, [err]);

  const bajos = productos
    .filter((p) => p.stock <= 3)
    .sort((a, b) => a.stock - b.stock);

  const [ventasHoy, setVentasHoy] = useState({ n: 0, total: 0 });
  const [porVencer, setPorVencer] = useState([]);

  useEffect(() => {
    let vivo = true;
    async function cargarAvisos() {
      try {
        const [rv, rp] = await Promise.all([
          fetch("/api/admin/ventas", { cache: "no-store" }),
          fetch("/api/admin/promociones", { cache: "no-store" }),
        ]);
        const dv = await rv.json().catch(() => ({}));
        const dp = await rp.json().catch(() => ({}));
        if (!vivo) return;
        const dia = (x) =>
          new Date(x).toLocaleDateString("en-CA", { timeZone: "America/La_Paz" });
        const hoy = dia(Date.now());
        const deHoy = (dv.ventas || []).filter((v) => dia(v.created_at) === hoy);
        setVentasHoy({
          n: deHoy.length,
          total: deHoy.reduce((s, v) => s + (Number(v.total) || 0), 0),
        });
        const ahora = Date.now();
        setPorVencer(
          (dp.promociones || [])
            .filter(
              (p) =>
                p.status === "vigente" &&
                p.ends_at &&
                new Date(p.ends_at).getTime() - ahora <= 48 * 3600 * 1000
            )
            .sort((x, y) => new Date(x.ends_at) - new Date(y.ends_at))
        );
      } catch {}
    }
    cargarAvisos();
    return () => {
      vivo = false;
    };
  }, [seccion]);

  const totalAvisos = bajos.length + (ventasHoy.n > 0 ? 1 : 0) + porVencer.length;

  async function borrar(p) {
    if (!confirm(`¿Borrar "${p.name}"?`)) return;

    const r = await fetch(`/api/productos/${p.id}`, {
      method: "DELETE",
    });

    if (r.ok) return location.reload();

    const j = await r.json().catch(() => ({}));
    setErr(j.error || "Error " + r.status);
  }

  async function salir() {
    await fetch("/api/admin/login", { method: "DELETE" });
    location.reload();
  }

  if (ed) {
    return (
      <div className="mx-auto max-w-3xl">
        <Form
          inicial={ed.id ? ed : null}
          categorias={categorias}
          cerrar={() => setEd(null)}
        />
      </div>
    );
  }

  const TITULOS = {
    productos: ["Productos", "Catálogo y precios de la tienda"],
    inventario: ["Inventario", "Existencias y movimientos de stock"],
    ventas: ["Ventas", "Caja y registro de ventas"],
    promociones: ["Promociones", "Ofertas y descuentos activos"],
    configuracion: ["Configuración", "Datos generales del negocio"],
  };
  const buscador = (
    <div className="relative">
      <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
      <input
        type="search"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          if (e.target.value) setSeccion("productos");
        }}
        placeholder="Buscar producto, marca o categoría"
        className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
      />
    </div>
  );
  const ICONOS = {
    productos: "M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9",
    inventario: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
    ventas: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
    promociones: "M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z",
    configuracion: "M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4",
  };
  const Ico = ({ d }) => (
    <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
  );
  const secciones = [
    { id: "productos", nombre: "Productos" },
    { id: "inventario", nombre: "Inventario" },
    { id: "ventas", nombre: "Ventas" },
    { id: "promociones", nombre: "Promociones" },
    { id: "configuracion", nombre: "Configuración" },
  ];

  return (
    <div className="mx-auto max-w-7xl gap-6 lg:flex">
      <aside className="hidden w-56 shrink-0 lg:block">
        <nav className="sticky top-4 space-y-1 rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
          {secciones.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => { setSeccion(s.id); setErr(""); }}
              aria-pressed={seccion === s.id}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition ${
                seccion === s.id
                  ? "bg-[#087BFF] text-white shadow-lg shadow-blue-500/20"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Ico d={ICONOS[s.id]} />
              {s.nombre}
            </button>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1 space-y-6 pb-24 lg:pb-0">

      {menu && <div className="fixed inset-0 z-20" onClick={() => setMenu(null)} />}
      <header className="sticky top-2 z-30 rounded-2xl border border-slate-800 bg-slate-950/90 px-4 py-3 shadow-lg shadow-black/20 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] font-bold uppercase tracking-widest text-slate-500">
              Vanaheim Tech <span className="text-slate-700">/</span> Administración <span className="text-slate-700">/</span> <span className="text-cyan-400">{TITULOS[seccion][0]}</span>
            </p>
            <h1 className="truncate text-lg font-black text-white sm:text-xl">{TITULOS[seccion][0]}</h1>
            <p className="hidden truncate text-xs text-slate-400 sm:block">{TITULOS[seccion][1]}</p>
          </div>

          <div className="hidden w-64 md:block lg:w-80">{buscador}</div>

          <div className="relative">
            <button
              type="button"
              aria-label="Notificaciones"
              onClick={() => setMenu(menu === "notif" ? null : "notif")}
              className="relative rounded-xl border border-slate-700 p-2.5 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <FiBell className="h-5 w-5" />
              {totalAvisos > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-black text-white">
                  {totalAvisos > 9 ? "9+" : totalAvisos}
                </span>
              )}
            </button>
            {menu === "notif" && (
              <div className="absolute right-0 top-full z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl shadow-black/40">
                <div className="border-b border-slate-800 px-4 py-3 text-sm font-bold text-white">Notificaciones</div>
                {totalAvisos === 0 ? (
                  <p className="px-4 py-6 text-center text-sm text-slate-400">Todo en orden, sin alertas.</p>
                ) : (
                  <ul className="max-h-80 divide-y divide-slate-800 overflow-y-auto">
                    {ventasHoy.n > 0 && (
                      <li>
                        <button
                          type="button"
                          onClick={() => { setSeccion("ventas"); setMenu(null); }}
                          className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-slate-800"
                        >
                          <FiShoppingBag className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-white">
                              {ventasHoy.n} {ventasHoy.n === 1 ? "venta hoy" : "ventas hoy"}
                            </span>
                            <span className="block text-xs text-slate-400">
                              Total: Bs {ventasHoy.total.toFixed(2)}
                            </span>
                          </span>
                        </button>
                      </li>
                    )}
                    {porVencer.map((p) => {
                      const h = Math.max(1, Math.ceil((new Date(p.ends_at).getTime() - Date.now()) / 3600000));
                      return (
                        <li key={"promo-" + p.id}>
                          <button
                            type="button"
                            onClick={() => { setSeccion("promociones"); setMenu(null); }}
                            className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-slate-800"
                          >
                            <FiClock className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-semibold text-white">{p.name}</span>
                              <span className="block text-xs text-slate-400">
                                {h >= 24 ? `Vence en ${Math.ceil(h / 24)} d` : `Vence en ${h} h`}
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                    {bajos.slice(0, 8).map((p) => (
                      <li key={p.id}>
                        <button
                          type="button"
                          onClick={() => { setSeccion("inventario"); setMenu(null); }}
                          className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-slate-800"
                        >
                          <FiAlertTriangle className={`mt-0.5 h-4 w-4 shrink-0 ${p.stock <= 0 ? "text-red-400" : "text-amber-400"}`} />
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-white">{p.name}</span>
                            <span className="block text-xs text-slate-400">
                              {p.stock <= 0 ? "Agotado" : `Quedan ${p.stock} unidades`}
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              aria-label="Menú de usuario"
              onClick={() => setMenu(menu === "user" ? null : "user")}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 py-1.5 pl-1.5 pr-2 hover:bg-slate-800"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#087BFF] to-cyan-400 text-sm font-black text-white">A</span>
              <FiChevronDown className="h-4 w-4 text-slate-400" />
            </button>
            {menu === "user" && (
              <div className="absolute right-0 top-full z-40 mt-2 w-52 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 p-1.5 shadow-2xl shadow-black/40">
                <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-800 hover:text-white">
                  <FiExternalLink className="h-4 w-4" /> Ver tienda
                </a>
                <button type="button" onClick={salir} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-400 hover:bg-red-950/50">
                  <FiLogOut className="h-4 w-4" /> Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="mt-3 md:hidden">{buscador}</div>
      </header>

      <div className={`grid grid-cols-3 gap-3 ${seccion === "productos" || seccion === "inventario" ? "" : "hidden"}`}>
        <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-[#0A1B33] p-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-cyan-400">Productos</p>
          <p className="mt-1 text-2xl font-black text-white">{productos.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-[#0A1B33] p-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-amber-400">Stock bajo</p>
          <p className="mt-1 text-2xl font-black text-white">{bajos.filter((p) => p.stock > 0).length}</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-[#0A1B33] p-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-red-400">Agotados</p>
          <p className="mt-1 text-2xl font-black text-white">{productos.filter((p) => p.stock <= 0).length}</p>
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-slate-800 bg-slate-950/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {secciones.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => { setSeccion(s.id); setErr(""); }}
            aria-pressed={seccion === s.id}
            className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-bold transition ${
              seccion === s.id ? "text-cyan-400" : "text-slate-500"
            }`}
          >
            <Ico d={ICONOS[s.id]} />
            {s.id === "configuracion" ? "Ajustes" : s.nombre}
          </button>
        ))}
      </nav>

      

      {seccion === "inventario" && (
        <AdminInventario productos={productos} />
      )}

      {seccion === "ventas" && (
        <AdminVentas productos={productos} />
      )}

      {seccion === "promociones" && (
        <AdminPromociones
          productos={productos}
          categorias={categorias}
        />
      )}

      {seccion === "configuracion" && (
        <div className="max-w-2xl">
          <DatosNegocio inicial={config} />
        </div>
      )}

      {seccion === "productos" && (
        <section className="space-y-4">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-white">
                Catálogo de productos
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Administra los artículos disponibles en la tienda.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setEd({})}
              className="rounded-xl bg-[#087BFF] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500"
            >
              + Nuevo producto
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {[["todos", "Todos"], ["bajo", "Stock bajo"], ["agotado", "Agotados"]].map(([id, n]) => (
              <button
                key={id}
                type="button"
                aria-pressed={fStock === id}
                onClick={() => setFStock(id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                  fStock === id
                    ? "border-cyan-400 bg-cyan-400/10 text-cyan-400"
                    : "border-slate-700 text-slate-400 hover:bg-slate-800"
                }`}
              >
                {n}
              </button>
            ))}
          </div>

          {(() => {
            const term = q.trim().toLowerCase();
            const lista = productos.filter((p) => {
              const okQ = !term || `${p.name} ${p.brand || ""} ${p.category || ""}`.toLowerCase().includes(term);
              const s = Number(p.stock);
              const okS = fStock === "todos" || (fStock === "agotado" ? s <= 0 : s > 0 && s <= 3);
              return okQ && okS;
            });

            return (
              <>
                <p className="text-xs text-slate-400">
                  {lista.length} de {productos.length} producto(s)
                </p>

                {lista.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-4 py-10 text-center">
                    <p className="text-sm font-bold text-white">No hay productos para mostrar</p>
                    <p className="mt-1 text-xs text-slate-400">Prueba con otro filtro o cambia la búsqueda.</p>
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {lista.map((p) => {
                      const s = Number(p.stock);
                      const badge =
                        s <= 0
                          ? { t: "Agotado", c: "bg-red-500/15 text-red-400" }
                          : s <= 3
                          ? { t: `Stock bajo · ${s}`, c: "bg-amber-500/15 text-amber-400" }
                          : { t: `En stock · ${s}`, c: "bg-emerald-500/15 text-emerald-400" };
                      const rebaja = p.old_price && Number(p.old_price) > Number(p.price);
                      return (
                        <li
                          key={p.id}
                          className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-[#0A1B33] p-3 shadow-lg shadow-black/20 transition hover:border-cyan-500/40"
                        >
                          {fotos(p.img)[0] ? (
                            <img
                              src={fotos(p.img)[0]}
                              alt={p.name}
                              className="h-20 w-20 rounded-xl bg-slate-800 object-cover"
                            />
                          ) : (
                            <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-slate-800 text-[10px] text-slate-500">
                              Sin foto
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-white">{p.name}</p>
                            <p className="mt-0.5 truncate text-xs text-slate-500">
                              {[p.brand, p.category].filter(Boolean).join(" · ") || "Sin categoría"}
                            </p>
                            <p className="mt-1 flex items-baseline gap-2">
                              <span className="text-sm font-extrabold text-cyan-400">{precio(p.price)}</span>
                              {rebaja && (
                                <span className="text-xs text-slate-500 line-through">{precio(p.old_price)}</span>
                              )}
                            </p>
                            <span className={`mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badge.c}`}>
                              {badge.t}
                            </span>
                          </div>

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setEd(p)}
                              className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => borrar(p)}
                              className="rounded-lg border border-red-800 px-3 py-2 text-xs font-bold text-red-400 hover:bg-red-950"
                            >
                              Borrar
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </>
            );
          })()}
        </section>
      )}
        <Toaster richColors theme="dark" position="top-right" />
      </div>
    </div>
  );
}
