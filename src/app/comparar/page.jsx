import Link from "next/link";
import { productosPorIds } from "@/lib/queries";
import { precio, fotos, pantalla } from "@/lib/format";
import Cabecera from "@/components/Cabecera";

export const dynamic = "force-dynamic";

const filas = [
  ["Precio", (p) => precio(p.effective_price ?? p.price)],
  ["Marca", (p) => p.brand || "—"],
  ["RAM", (p) => (p.ram ? `${p.ram} GB` : "—")],
  ["Procesador", (p) => p.cpu || "—"],
  ["Pantalla", (p) => pantalla(p.inches) || "—"],
  ["Garantía", (p) => p.warranty || "—"],
  ["Stock", (p) => p.stock ?? "—"],
];

export default async function Comparar({ searchParams }) {
  const sp = await searchParams;
  const raw = (Array.isArray(sp.ids) ? sp.ids[0] : sp.ids) || "";
  const ids = raw.split(",").filter((x) => /^\d+$/.test(x)).slice(0, 4);
  const lista = ids.length ? await productosPorIds(ids) : [];
  const ps = ids.map((i) => lista.find((p) => String(p.id) === i)).filter(Boolean);
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <Cabecera />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">
        VANAHEIM / COMPARACIÓN
      </p>
      <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
        Comparar productos
      </h1>
      <p className="mb-6 mt-2 text-sm text-slate-500">
        Analiza las características y el precio de tus productos seleccionados.
      </p>
      {ps.length === 0 ? (
        <p className="text-slate-500">
          No hay productos. Elige con "Comparar" en el <Link href="/catalogo" className="text-sky-400">catálogo</Link>.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
          <table className="min-w-full border-collapse text-sm text-slate-800">
            <thead>
              <tr>
                <th className="p-2" />
                {ps.map((p) => (
                  <th key={p.id} className="p-2 align-top text-left min-w-36">
                    <Link href={`/producto/${p.id}`}>
                      {fotos(p.img)[0] && (
                        <img src={fotos(p.img)[0]} alt={p.name} className="mb-2 h-28 w-full rounded-xl bg-slate-50 object-contain p-2" />
                      )}
                      <span className="font-semibold">{p.name}</span>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filas.map(([t, fn]) => (
                <tr key={t} className="border-t border-slate-200">
                  <td className="p-3 font-semibold text-slate-500">{t}</td>
                  {ps.map((p) => <td key={p.id} className="p-2">{String(fn(p))}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      </div>
    </main>
  );
}
