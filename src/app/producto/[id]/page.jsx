import { notFound } from "next/navigation";
import { obtenerProducto, accesoriosSugeridos, obtenerConfig } from "@/lib/queries";
import { precio, fotos, pantalla, waLink, specsLista } from "@/lib/format";
import Cabecera from "@/components/Cabecera";
import Tarjeta from "@/components/Tarjeta";
import { BotonComparar, BarraComparar } from "@/components/Comparar";
import { BotonCarrito } from "@/components/Carrito";

export const dynamic = "force-dynamic";

export default async function Ficha({ params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const p = await obtenerProducto(Number(id));
  if (!p) notFound();
  const acc = await accesoriosSugeridos(p.id);
  const cfg = await obtenerConfig();
  const fs = fotos(p.img);
  const specs = specsLista(p.specs);
  const oferta = p.old_price && Number(p.old_price) > Number(p.price);
  const agotado = p.stock != null && p.stock <= 0;
  const datos = [
    ["RAM", p.ram ? `${p.ram} GB` : ""],
    ["Procesador", p.cpu],
    ["Pantalla", pantalla(p.inches)],
    ["Garantía", p.warranty],
  ].filter(([, v]) => v);
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 pb-20">
      <Cabecera />
      {fs.length > 0 && (
        <div className="flex gap-2 overflow-x-auto snap-x mb-4">
          {fs.map((u) => (
            <img key={u} src={u} alt={p.name} className="h-64 shrink-0 rounded-2xl border border-slate-800 object-cover snap-center bg-slate-800" />
          ))}
        </div>
      )}
      <p className="text-xs font-semibold uppercase tracking-wide text-sky-400">{[p.brand, p.category].filter(Boolean).join(" · ")}</p>
      <h1 className="mt-1 text-2xl font-extrabold leading-snug">{p.name}</h1>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-3xl font-extrabold">{precio(p.price)}</span>
        {oferta && (
          <>
            <span className="text-sm text-slate-500 line-through">{precio(p.old_price)}</span>
            <span className="rounded bg-emerald-900/60 px-1.5 py-0.5 text-xs text-emerald-300">-{Math.round((1 - Number(p.price) / Number(p.old_price)) * 100)}%</span>
          </>
        )}
      </div>
      {agotado && <p className="mt-2 inline-block rounded bg-red-950 px-2 py-0.5 text-sm text-red-400">Agotado</p>}
      {!agotado && p.stock != null && <p className="mt-2 inline-block rounded bg-emerald-950 px-2 py-0.5 text-sm text-emerald-400">Disponible</p>}
      <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
        {datos.map(([k, v]) => (
          <div key={k} className="rounded-xl border border-slate-800 bg-slate-900 p-3">
            <dt className="text-[11px] uppercase tracking-wide text-slate-400">{k}</dt>
            <dd className="font-semibold">{String(v)}</dd>
          </div>
        ))}
      </dl>
      {specs.length > 0 && (
        <ul className="mt-4 divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-900/60 px-3 text-sm">
          {specs.map(([k, v], i) => (
            <li key={`${k}-${i}`} className="py-2">{k ? <b>{k}: </b> : null}{String(v)}</li>
          ))}
        </ul>
      )}
      <div className="mt-6 space-y-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-3">
        <a
          href={waLink(`Hola, me interesa: ${p.name} (${precio(p.price)})`, cfg.whatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          className="block text-center rounded-lg bg-green-600 py-3 font-semibold shadow-lg shadow-green-900/40"
        >
          Pedir por WhatsApp
        </a>
        {p.video && (
          <a href={p.video} target="_blank" rel="noopener noreferrer" className="block text-center rounded-lg border border-slate-600 py-2 text-sm">
            Ver video
          </a>
        )}
        <BotonCarrito id={p.id} agotado={agotado} />
        <BotonComparar id={p.id} />
      </div>
      {acc.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 border-l-4 border-sky-500 pl-2 text-lg font-bold">Accesorios sugeridos</h2>
          <div className="grid grid-cols-2 gap-3">{acc.map((a) => <Tarjeta key={a.id} p={a} />)}</div>
        </section>
      )}
      <BarraComparar />
    </main>
  );
}
