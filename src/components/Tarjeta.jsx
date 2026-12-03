import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import { BotonComparar } from "./Comparar";
import { BotonCarrito } from "./Carrito";
import { precio, fotos, pantalla } from "@/lib/format";

export default function Tarjeta({ p }) {
  const f = fotos(p.img)[0];
  const precioActual = Number(
    p.effective_price ?? p.price ?? 0
  );

  const precioReferencia = Number(
    p.discount_reference_price ?? p.old_price ?? 0
  );

  const oferta =
    Boolean(p.discount_source) &&
    Number(p.discount_amount ?? 0) > 0 &&
    precioReferencia > precioActual;

  const agotado = p.stock != null && Number(p.stock) <= 0;

  const descuento =
    Number(p.discount_percent) ||
    (oferta
      ? Math.round(
          ((precioReferencia - precioActual) / precioReferencia) * 100
        )
      : 0);

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-200/60">
      <Link href={`/producto/${p.id}`} className="block">
        <div className="relative flex aspect-[5/4] items-center justify-center overflow-hidden bg-slate-50 p-4">
          {f ? (
            <img
              src={f}
              alt={p.name}
              loading="lazy"
              className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="text-sm text-slate-300">Imagen no disponible</div>
          )}

          {oferta && (
            <span className="absolute left-3 top-3 rounded-full bg-red-500 px-2.5 py-1 text-[10px] font-bold text-white">
              -{descuento}%
            </span>
          )}

          {agotado && (
            <span className="absolute bottom-3 left-3 rounded-full bg-slate-900 px-3 py-1 text-[10px] font-bold text-white">
              AGOTADO
            </span>
          )}

          <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm transition group-hover:bg-blue-600 group-hover:text-white">
            <FiArrowUpRight size={17} />
          </span>
        </div>

        <div className="px-4 pb-2 pt-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600">
            {p.brand || p.category}
          </p>

          <h3 className="mt-1 line-clamp-2 min-h-[40px] text-sm font-bold leading-5 text-slate-800">
            {p.name}
          </h3>

          <p className="mt-1 line-clamp-1 text-xs text-slate-400">
            {[p.ram ? `${p.ram} GB RAM` : "", p.cpu, pantalla(p.inches)]
              .filter(Boolean)
              .join(" · ")}
          </p>

          <div className="mt-3 flex flex-wrap items-baseline gap-2">
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              {precio(precioActual)}
            </span>
            {oferta && (
              <span className="text-xs text-slate-400 line-through">
                {precio(precioReferencia)}
              </span>
            )}
          </div>
        </div>
      </Link>

      <div className="mt-auto space-y-2 px-4 pb-4 pt-2">
        <BotonCarrito id={p.id} agotado={agotado} stock={p.stock} />
        <BotonComparar id={p.id} />
      </div>
    </article>
  );
}
