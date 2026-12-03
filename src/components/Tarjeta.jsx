import Link from "next/link";
import { FiPackage } from "react-icons/fi";
import { BotonCarrito } from "./Carrito";
import { precio, fotos, pantalla } from "@/lib/format";

export default function Tarjeta({ p }) {
  const imagen = fotos(p.img)[0];
  const actual = Number(p.effective_price ?? p.price ?? 0);
  const anterior = Number(p.discount_reference_price ?? 0);

  const oferta =
    Boolean(p.discount_source) &&
    Number(p.discount_amount) > 0 &&
    anterior > actual;

  const descuento = oferta
    ? Math.round((1 - actual / anterior) * 100)
    : 0;

  const stock = Math.max(0, Number(p.stock) || 0);
  const agotado = stock === 0;

  const detalles = [
    p.ram ? `${p.ram} GB RAM` : "",
    p.cpu,
    pantalla(p.inches),
  ].filter(Boolean).join(" · ");

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-blue-300 hover:shadow-lg">

      <Link href={`/producto/${p.id}`} className="block">
        <div className="relative flex aspect-square items-center justify-center bg-white p-3 sm:p-5">
          {imagen ? (
            <img
              src={imagen}
              alt={p.name}
              loading="lazy"
              className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
            />
          ) : (
            <FiPackage size={38} className="text-slate-300" />
          )}

          {oferta && (
            <span className="absolute left-2 top-2 rounded-md bg-red-600 px-2 py-1 text-[10px] font-bold text-white">
              -{descuento}%
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col border-t border-slate-100 p-3 sm:p-4">

        <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
          {p.brand || p.category}
        </p>

        <Link href={`/producto/${p.id}`} className="hover:text-blue-700">
          <h3 className="mt-1 line-clamp-2 min-h-[40px] text-sm font-semibold leading-5">
            {p.name}
          </h3>
        </Link>

        <p className="mt-1 line-clamp-2 min-h-[32px] text-xs text-slate-500">
          {detalles || p.category}
        </p>

        <div className="mt-auto pt-3">
          <div className="min-h-[18px] text-xs text-slate-500 line-through">
            {oferta ? precio(anterior) : "\u00a0"}
          </div>

          <p className="text-lg font-extrabold tracking-tight sm:text-xl">
            {precio(actual)}
          </p>

          <p className={`mt-1 text-[11px] font-medium ${
            agotado ? "text-red-600" : "text-emerald-700"
          }`}>
            {agotado ? "Agotado" : "Disponible"}
          </p>
        </div>

        <div className="mt-3">
          {agotado ? (
            <div className="flex min-h-[46px] items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-500">
              Sin existencias
            </div>
          ) : (
            <BotonCarrito
              id={p.id}
              agotado={agotado}
              stock={stock}
            />
          )}
        </div>

      </div>
    </article>
  );
}
