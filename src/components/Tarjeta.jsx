import Link from "next/link";
import { BotonComparar } from "./Comparar";
import { BotonCarrito } from "./Carrito";
import { precio, fotos, pantalla } from "@/lib/format";

export default function Tarjeta({ p }) {
  const f = fotos(p.img)[0];
  const oferta = p.old_price && Number(p.old_price) > Number(p.price);
  const agotado = p.stock != null && p.stock <= 0;
  return (
    <div className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden flex flex-col">
      <Link href={`/producto/${p.id}`}>
        {f ? (
          <img src={f} alt={p.name} loading="lazy" className="w-full h-36 object-cover bg-slate-800" />
        ) : (
          <div className="w-full h-36 bg-slate-800" />
        )}
        <div className="p-3">
          <p className="text-xs text-slate-400">{p.brand}</p>
          <h3 className="text-sm font-semibold leading-tight">{p.name}</h3>
          <p className="text-xs text-slate-400 mt-1">
            {[p.ram ? `${p.ram} GB` : "", p.cpu, pantalla(p.inches)].filter(Boolean).join(" · ")}
          </p>
          <p className="mt-2 font-bold">{precio(p.price)}</p>
          {oferta && <p className="text-xs text-slate-500 line-through">{precio(p.old_price)}</p>}
          {agotado && <p className="text-xs text-red-400">Agotado</p>}
        </div>
      </Link>
      <div className="p-3 pt-0 mt-auto space-y-2">
        <BotonCarrito id={p.id} agotado={agotado} />
        <BotonComparar id={p.id} />
      </div>
    </div>
  );
}
