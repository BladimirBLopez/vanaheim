import Link from "next/link";
import { productosPorIds } from "@/lib/queries";
import { precio, fotos, pantalla } from "@/lib/format";
import Cabecera from "@/components/Cabecera";

export const dynamic = "force-dynamic";

const filas = [
  ["Precio", (p) => precio(p.price)],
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
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4">
      <Cabecera />
      <h1 className="text-xl font-bold mb-3">Comparador</h1>
      {ps.length === 0 ? (
        <p className="text-slate-400">
          No hay productos. Elige con "Comparar" en el <Link href="/catalogo" className="text-sky-400">catálogo</Link>.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className="p-2" />
                {ps.map((p) => (
                  <th key={p.id} className="p-2 align-top text-left min-w-36">
                    <Link href={`/producto/${p.id}`}>
                      {fotos(p.img)[0] && (
                        <img src={fotos(p.img)[0]} alt={p.name} className="h-24 w-full object-cover rounded-lg mb-1" />
                      )}
                      <span className="font-semibold">{p.name}</span>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filas.map(([t, fn]) => (
                <tr key={t} className="border-t border-slate-800">
                  <td className="p-2 text-slate-400">{t}</td>
                  {ps.map((p) => <td key={p.id} className="p-2">{String(fn(p))}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
