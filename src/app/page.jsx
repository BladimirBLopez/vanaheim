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
      <section className="mb-5 rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-5">
        <h1 className="text-2xl font-extrabold leading-tight">Portátiles, monitores y accesorios</h1>
        <p className="mt-2 text-sm text-slate-400">Compra con garantía y cierra tu pedido por WhatsApp. Cotiza por mayor.</p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-300">
          <span className="rounded-full border border-slate-700 px-3 py-1">Garantía</span>
          <span className="rounded-full border border-slate-700 px-3 py-1">Atención por WhatsApp</span>
          <span className="rounded-full border border-slate-700 px-3 py-1">Precio por mayor</span>
        </div>
      </section>
      <Link href="/catalogo" className="block text-center rounded-lg bg-sky-600 py-3 font-semibold mb-8 shadow-lg shadow-sky-900/40">
        Ver todo el catálogo
      </Link>
      {ofs.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-3 border-l-4 border-sky-500 pl-2 text-lg font-bold">Ofertas</h2>
          <div className="grid grid-cols-2 gap-3">{ofs.map((p) => <Tarjeta key={p.id} p={p} />)}</div>
        </section>
      )}
      {mv.length > 0 && (
        <section>
          <h2 className="mb-3 border-l-4 border-sky-500 pl-2 text-lg font-bold">Más vendidos</h2>
          <div className="grid grid-cols-2 gap-3">{mv.map((p) => <Tarjeta key={p.id} p={p} />)}</div>
        </section>
      )}
      <BarraComparar />
    </main>
  );
}
