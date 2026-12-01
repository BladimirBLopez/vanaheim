import Link from "next/link";
import { sql } from "@/lib/db";
import { listarProductos, opcionesFiltros } from "@/lib/queries";
import Cabecera from "@/components/Cabecera";
import Tarjeta from "@/components/Tarjeta";
import { BarraComparar } from "@/components/Comparar";

export const dynamic = "force-dynamic";

const ORDENES = [
  ["nuevos", "Más nuevos"],
  ["precio_asc", "Precio menor"],
  ["precio_desc", "Precio mayor"],
  ["vendidos", "Más vendidos"],
];
const cls = "rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none";

export default async function Catalogo({ searchParams }) {
  const sp = await searchParams;
  const g = (k) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k]) || "";
  const f = {
    categoria: g("categoria"), marca: g("marca"), ram: g("ram"), pulgadas: g("pulgadas"),
    min: g("min"), max: g("max"), q: g("q"), oferta: g("oferta"), orden: g("orden"),
  };
  const [items, op, cats] = await Promise.all([
    listarProductos(f),
    opcionesFiltros(),
    sql`SELECT DISTINCT category AS v FROM products WHERE category IS NOT NULL ORDER BY 1`,
  ]);
  const Sel = ({ name, label, opts, fmt = (x) => x }) => (
    <select name={name} defaultValue={f[name]} className={cls}>
      <option value="">{label}</option>
      {opts.map((o) => <option key={o} value={o}>{fmt(o)}</option>)}
    </select>
  );
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 pb-20">
      <Cabecera />
      <h1 className="mb-3 border-l-4 border-sky-500 pl-2 text-xl font-bold">Catálogo</h1>
      <form className="mb-4 grid grid-cols-2 gap-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-3">
        <input name="q" defaultValue={f.q} placeholder="Buscar" className={`${cls} col-span-2`} />
        <Sel name="categoria" label="Categoría" opts={cats.map((c) => c.v)} />
        <Sel name="marca" label="Marca" opts={op.marcas} />
        <Sel name="ram" label="RAM" opts={op.rams} fmt={(x) => `${x} GB`} />
        <Sel name="pulgadas" label="Pantalla" opts={op.pulgadas} fmt={(x) => `${x}"`} />
        <input name="min" type="number" defaultValue={f.min} placeholder="Precio mín" className={cls} />
        <input name="max" type="number" defaultValue={f.max} placeholder="Precio máx" className={cls} />
        <select name="orden" defaultValue={f.orden} className={cls}>
          {ORDENES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="oferta" value="1" defaultChecked={!!f.oferta} /> Solo ofertas
        </label>
        <button className="col-span-2 rounded-lg bg-sky-600 py-2.5 font-semibold shadow-lg shadow-sky-900/40">Filtrar</button>
      </form>
      <p className="text-sm text-slate-400 mb-3">
        {items.length} producto(s) · <Link href="/catalogo" className="text-sky-400">Limpiar</Link>
      </p>
      {items.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-center">
          <p className="text-slate-300">No hay productos con esos filtros.</p>
          <Link href="/catalogo" className="mt-2 inline-block text-sm text-sky-400">Ver todo el catálogo</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">{items.map((p) => <Tarjeta key={p.id} p={p} />)}</div>
      )}
      <BarraComparar />
    </main>
  );
}
