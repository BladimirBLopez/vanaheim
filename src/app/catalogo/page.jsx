import Link from "next/link";
import { sql } from "@/lib/db";
import { listarProductos, opcionesFiltros } from "@/lib/queries";
import Cabecera from "@/components/Cabecera";
import Tarjeta from "@/components/Tarjeta";
import { BarraComparar } from "@/components/Comparar";
import { FiSearch, FiSliders, FiPackage, FiX } from "react-icons/fi";

export const dynamic = "force-dynamic";

const ORDENES = [
  ["nuevos", "Más recientes"],
  ["precio_asc", "Precio: menor a mayor"],
  ["precio_desc", "Precio: mayor a menor"],
  ["vendidos", "Más vendidos"],
];

const campo =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default async function Catalogo({ searchParams }) {
  const sp = await searchParams;
  const g = (k) =>
    (Array.isArray(sp[k]) ? sp[k][0] : sp[k]) || "";

  const f = {
    categoria: g("categoria"),
    marca: g("marca"),
    ram: g("ram"),
    pulgadas: g("pulgadas"),
    min: g("min"),
    max: g("max"),
    q: g("q"),
    oferta: g("oferta"),
    orden: g("orden"),
  };

  const [items, op, cats] = await Promise.all([
    listarProductos(f),
    opcionesFiltros(),
    sql`SELECT DISTINCT category AS v FROM products WHERE category IS NOT NULL ORDER BY 1`,
  ]);

  const Sel = ({ name, label, opts, fmt = (x) => x }) => (
    <select name={name} defaultValue={f[name]} className={campo}>
      <option value="">{label}</option>
      {opts.map((o) => (
        <option key={o} value={o}>
          {fmt(o)}
        </option>
      ))}
    </select>
  );

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <Cabecera />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        <div className="mb-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">
            VANAHEIM TECH / PRODUCTOS
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            Nuestro catálogo
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Encuentra la tecnología que necesitas.
          </p>
        </div>

        <div className="mb-7 flex gap-2 overflow-x-auto pb-2">
          <Link
            href="/catalogo"
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${
              !f.categoria
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-600"
            }`}
          >
            Todos
          </Link>

          {cats.map((c) => (
            <Link
              key={c.v}
              href={`/catalogo?categoria=${encodeURIComponent(c.v)}`}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${
                f.categoria === c.v
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600"
              }`}
            >
              {c.v}
            </Link>
          ))}
        </div>

        <div className="grid items-start gap-7 lg:grid-cols-[260px_minmax(0,1fr)]">

          <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-2">
              <FiSliders className="text-blue-600" size={19} />
              <h2 className="font-extrabold">Filtrar productos</h2>
            </div>

            <form action="/catalogo" method="GET" className="space-y-4">

              <div>
                <label className="mb-2 block text-xs font-bold text-slate-500">
                  BUSCAR PRODUCTO
                </label>
                <div className="relative">
                  <FiSearch className="absolute left-3 top-3.5 text-slate-400" />
                  <input
                    name="q"
                    defaultValue={f.q}
                    placeholder="Nombre o marca..."
                    className={`${campo} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-slate-500">
                  CATEGORÍA
                </label>
                <Sel
                  name="categoria"
                  label="Todas las categorías"
                  opts={cats.map((c) => c.v)}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-slate-500">
                  MARCA
                </label>
                <Sel
                  name="marca"
                  label="Todas las marcas"
                  opts={op.marcas}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-slate-500">
                  MEMORIA RAM
                </label>
                <Sel
                  name="ram"
                  label="Cualquier capacidad"
                  opts={op.rams}
                  fmt={(x) => `${x} GB`}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-slate-500">
                  PANTALLA
                </label>
                <Sel
                  name="pulgadas"
                  label="Cualquier tamaño"
                  opts={op.pulgadas}
                  fmt={(x) => `${x}"`}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-slate-500">
                  RANGO DE PRECIOS
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    name="min"
                    type="number"
                    min="0"
                    defaultValue={f.min}
                    placeholder="Mínimo"
                    className={campo}
                  />
                  <input
                    name="max"
                    type="number"
                    min="0"
                    defaultValue={f.max}
                    placeholder="Máximo"
                    className={campo}
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-blue-50 p-3 text-sm font-semibold text-blue-800">
                <input
                  type="checkbox"
                  name="oferta"
                  value="1"
                  defaultChecked={!!f.oferta}
                  className="h-4 w-4 accent-blue-600"
                />
                Mostrar solo ofertas
              </label>

              <div>
                <label className="mb-2 block text-xs font-bold text-slate-500">
                  ORDENAR POR
                </label>
                <select
                  name="orden"
                  defaultValue={f.orden || "nuevos"}
                  className={campo}
                >
                  {ORDENES.map(([v, t]) => (
                    <option key={v} value={v}>{t}</option>
                  ))}
                </select>
              </div>

              <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition hover:bg-blue-700">
                <FiSearch /> Aplicar filtros
              </button>

              <Link
                href="/catalogo"
                className="flex items-center justify-center gap-2 py-2 text-xs font-semibold text-slate-500 hover:text-red-500"
              >
                <FiX /> Limpiar filtros
              </Link>
            </form>
          </aside>

          <section className="min-w-0">

            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-800">
                  {f.q ? `Resultados para "${f.q}"` : "Productos disponibles"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {items.length} producto(s) encontrados
                </p>
              </div>
              <FiPackage className="text-blue-600" size={22} />
            </div>

            {items.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center">
                <FiPackage className="mx-auto text-slate-300" size={42} />
                <h2 className="mt-4 text-lg font-extrabold">
                  No encontramos productos
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Prueba cambiando los filtros de búsqueda.
                </p>
                <Link
                  href="/catalogo"
                  className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white"
                >
                  Ver todo el catálogo
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                {items.map((p) => (
                  <Tarjeta key={p.id} p={p} />
                ))}
              </div>
            )}

          </section>
        </div>
      </div>

      <BarraComparar />
    </main>
  );
}
