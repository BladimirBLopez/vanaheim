import Link from "next/link";
import { ofertas, masVendidos } from "@/lib/queries";
import Cabecera from "@/components/Cabecera";
import Tarjeta from "@/components/Tarjeta";
import { BarraComparar } from "@/components/Comparar";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [ofs, mv] = await Promise.all([ofertas(4), masVendidos(4)]);
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 pb-20">
      <Cabecera />
      <Link href="/catalogo" className="block text-center rounded-lg bg-sky-600 py-3 font-semibold mb-6">
        Ver todo el catálogo
      </Link>
      {ofs.length > 0 && (
        <section className="mb-6">
          <h2 className="font-bold mb-2">Ofertas</h2>
          <div className="grid grid-cols-2 gap-3">{ofs.map((p) => <Tarjeta key={p.id} p={p} />)}</div>
        </section>
      )}
      {mv.length > 0 && (
        <section>
          <h2 className="font-bold mb-2">Más vendidos</h2>
          <div className="grid grid-cols-2 gap-3">{mv.map((p) => <Tarjeta key={p.id} p={p} />)}</div>
        </section>
      )}
      <BarraComparar />
    </main>
  );
}
