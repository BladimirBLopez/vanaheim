import Link from "next/link";
import { BotonComparar } from "./Comparar";
import { BotonCarrito } from "./Carrito";
import { precio, fotos, pantalla } from "@/lib/format";

export default function Tarjeta({ p }) {
  const f = fotos(p.img)[0];
  const oferta = p.old_price && Number(p.old_price) > Number(p.price);
  const agotado = p.stock != null && p.stock <= 0;
  return (
    <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden flex flex-col transition hover:border-sky-600/60">
      <Link href={`/producto/${p.id}`}>
        {f ? (
          <img src={f} alt={p.name} loading="lazy" className="w-full h-40 object-cover bg-slate-800" />
        ) : (
          <div className="w-full h-40 bg-slate-800" />
        )}
        <div className="p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-sky-400">{p.brand}</p>
          <h3 className="mt-0.5 text-sm font-semibold leading-snug line-clamp-2">{p.name}</h3>
          <p className="text-xs text-slate-400 mt-1">
            {[p.ram ? `${p.ram} GB` : "", p.cpu, pantalla(p.inches)].filter(Boolean).join(" · ")}
          </p>
          <p className="mt-2 text-lg font-extrabold">{precio(p.price)}</p>
          {oferta && (
            <p className="text-xs text-slate-500">
              <span className="line-through">{precio(p.old_price)}</span>
              <span className="ml-1 rounded bg-emerald-900/60 px-1.5 py-0.5 text-emerald-300">-{Math.round((1 - Number(p.price) / Number(p.old_price)) * 100)}%</span>
            </p>
          )}
          {agotado && <p className="mt-1 inline-block rounded bg-red-950 px-2 py-0.5 text-xs text-red-400">Agotado</p>}
        </div>
      </Link>
      <div className="p-3 pt-0 mt-auto space-y-2">
        <BotonCarrito id={p.id} agotado={agotado} />
        <BotonComparar id={p.id} />
      </div>
    </div>
  );
}
