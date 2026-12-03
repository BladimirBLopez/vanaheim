"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FiShoppingBag,
  FiTrash2,
  FiPlus,
  FiMinus,
  FiArrowRight,
  FiMessageCircle,
  FiPackage,
  FiShield,
  FiAlertCircle,
} from "react-icons/fi";

import { precio, fotos, waLink } from "@/lib/format";

const KEY = "vh_cart";

const leer = () => {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) || "{}");

    if (!c || typeof c !== "object" || Array.isArray(c)) return {};

    return Object.fromEntries(
      Object.entries(c)
        .filter(([id, q]) => /^\d+$/.test(id) && Number.isInteger(Number(q)) && Number(q) > 0)
        .map(([id, q]) => [id, Number(q)])
    );
  } catch {
    return {};
  }
};

const guardar = (c) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch {}

  window.dispatchEvent(new Event("vh-cart"));
};

const poner = (id, cantidad) => {
  const c = leer();

  if (cantidad <= 0) delete c[id];
  else c[id] = cantidad;

  guardar(c);
};

export function useCarrito() {
  const [c, setC] = useState(null);

  useEffect(() => {
    const sincronizar = () => setC(leer());

    sincronizar();

    window.addEventListener("vh-cart", sincronizar);
    window.addEventListener("storage", sincronizar);

    return () => {
      window.removeEventListener("vh-cart", sincronizar);
      window.removeEventListener("storage", sincronizar);
    };
  }, []);

  return c;
}

export function ContadorCarrito() {
  const c = useCarrito();

  const cantidad = c
    ? Object.values(c).reduce((t, q) => t + q, 0)
    : 0;

  return (
    <Link
      href="/carrito"
      aria-label={`Ver carrito${cantidad > 0 ? `, ${cantidad} unidades` : ""}`}
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white transition hover:border-cyan-400/50 hover:bg-cyan-400/10 sm:w-auto sm:gap-2 sm:px-3"
    >
      <FiShoppingBag size={19} />

      <span className="hidden text-sm font-semibold sm:inline">
        Carrito
      </span>

      {cantidad > 0 && (
        <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#087BFF] px-1 text-[10px] font-extrabold text-white ring-2 ring-[#06111F] sm:static sm:ml-1 sm:ring-0">
          {cantidad}
        </span>
      )}
    </Link>
  );
}



export function BotonCarrito({ id, agotado, stock }) {
  const c = useCarrito();
  const cantidad = c?.[id] || 0;

  const tieneLimite =
    stock !== undefined &&
    stock !== null &&
    Number.isFinite(Number(stock));

  const limite = tieneLimite
    ? Math.max(0, Number(stock))
    : Infinity;

  const puedeAgregar = cantidad < limite;

  if (agotado || (tieneLimite && limite <= 0)) return null;

  const agregar = () => {
    const actual = leer()[id] || 0;

    if (actual >= limite) return;

    poner(id, actual + 1);
  };

  const disminuir = () => {
    poner(id, (leer()[id] || 0) - 1);
  };

  if (cantidad === 0) {
    return (
      <button
        type="button"
        onClick={agregar}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#087BFF] py-3.5 text-sm font-bold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.99]"
      >
        <FiShoppingBag size={17} />
        Añadir al carrito
      </button>
    );
  }

  return (
    <div
      aria-label={`Cantidad en carrito: ${cantidad}`}
      className="flex min-h-[46px] w-full items-center justify-between rounded-xl border border-blue-200 bg-blue-50 px-2"
    >
      <FiShoppingBag
        size={17}
        className="shrink-0 text-blue-700"
      />

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Disminuir cantidad"
          onClick={disminuir}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-blue-700 transition hover:bg-blue-100"
        >
          <FiMinus size={15} />
        </button>

        <span className="min-w-5 text-center text-sm font-extrabold text-blue-900">
          {cantidad}
        </span>

        <button
          type="button"
          aria-label="Aumentar cantidad"
          disabled={!puedeAgregar}
          onClick={agregar}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <FiPlus size={15} />
        </button>
      </div>
    </div>
  );
}


export function PedidoCarrito({ numero }) {
  const c = useCarrito();

  const [prods, setProds] = useState({});
  const [cargando, setCargando] = useState(true);

  const clave = c ? Object.keys(c).join(",") : "";

  useEffect(() => {
    let activo = true;

    async function cargar() {
      if (!clave) {
        setProds({});
        setCargando(false);
        return;
      }

      setCargando(true);

      const resultado = await Promise.all(
        clave.split(",").map(async (id) => {
          try {
            const r = await fetch(`/api/productos/${id}`, {
              cache: "no-store",
            });

            if (!r.ok) return [id, null];

            return [id, await r.json()];
          } catch {
            return [id, null];
          }
        })
      );

      if (activo) {
        setProds(Object.fromEntries(resultado));
        setCargando(false);
      }
    }

    cargar();

    return () => {
      activo = false;
    };
  }, [clave]);

  if (c === null || cargando) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <FiShoppingBag className="mx-auto animate-pulse text-blue-600" size={32} />
        <p className="mt-3 text-sm text-slate-500">
          Preparando tu carrito...
        </p>
      </div>
    );
  }

  if (!clave) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white px-5 py-14 text-center shadow-sm">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <FiShoppingBag size={34} />
        </div>

        <h2 className="mt-5 text-xl font-extrabold text-slate-900">
          Tu carrito está vacío
        </h2>

        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
          Descubre nuestros portátiles, monitores y accesorios para encontrar lo que necesitas.
        </p>

        <Link
          href="/catalogo"
          className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
        >
          Explorar catálogo
          <FiArrowRight />
        </Link>
      </div>
    );
  }

  const items = Object.keys(c)
    .filter((id) => prods[id])
    .map((id) => {
      const p = prods[id];
      const stock = Math.max(0, Number(p.stock) || 0);
      const cantidad = stock > 0
        ? Math.min(c[id], stock)
        : 0;

      return {
        id,
        p,
        stock,
        cantidad,
        subtotal: cantidad * Number(p.effective_price ?? p.price ?? 0),
      };
    });

  const noDisponibles = Object.keys(c).filter(
    (id) => prods[id] === null
  );

  const total = items.reduce((t, i) => t + i.subtotal, 0);
  const hayAgotados = items.some((i) => i.stock <= 0);

  const mensaje = [
    "Hola, quiero solicitar información sobre estos productos:",
    "",
    ...items
      .filter((i) => i.cantidad > 0)
      .map(
        (i) =>
          `• ${i.cantidad} x ${i.p.name}\n  Precio: ${precio(i.p.effective_price ?? i.p.price)} c/u\n  Subtotal: ${precio(i.subtotal)}`
      ),
    "",
    `TOTAL REFERENCIAL: ${precio(total)}`,
    "",
    "Quedo atento a la confirmación de disponibilidad. Gracias."
  ].join("\n");

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_350px]">

      <section className="space-y-4">

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Productos seleccionados
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {items.length} producto(s)
            </p>
          </div>

          <Link
            href="/catalogo"
            className="text-xs font-bold text-blue-600 hover:text-blue-800"
          >
            Seguir comprando
          </Link>
        </div>

        {hayAgotados && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <div className="flex items-center gap-2">
              <FiAlertCircle size={18} />
              <p>
                Hay productos agotados en tu carrito. Retíralos para continuar con el pedido.
              </p>
            </div>
          </div>
        )}

        {noDisponibles.length > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <div className="flex items-start gap-3">
              <FiAlertCircle className="mt-0.5 shrink-0" size={18} />
              <p>
                Algunos productos ya no están disponibles o no pudieron cargarse. Retíralos para continuar.
              </p>
            </div>

            <ul className="mt-3 space-y-2">
              {noDisponibles.map((id) => (
                <li key={id} className="flex items-center justify-between gap-3 rounded-lg bg-white/70 px-3 py-2">
                  <span className="text-xs font-medium">
                    Producto no disponible (#{id})
                  </span>
                  <button
                    type="button"
                    onClick={() => poner(id, 0)}
                    className="text-xs font-bold text-red-600 hover:text-red-800"
                  >
                    Quitar
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {items.map(({ id, p, stock, cantidad }) => {
          const imagen = fotos(p.img)[0];

          return (
            <article
              key={id}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
            >
              <Link
                href={`/producto/${id}`}
                className="flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-50 sm:h-28 sm:w-28"
              >
                {imagen ? (
                  <img
                    src={imagen}
                    alt={p.name}
                    className="h-full w-full object-contain p-2"
                  />
                ) : (
                  <FiPackage size={32} className="text-slate-300" />
                )}
              </Link>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                  {p.brand || p.category}
                </p>

                <Link
                  href={`/producto/${id}`}
                  className="mt-1 block text-sm font-extrabold text-slate-900 hover:text-blue-600"
                >
                  {p.name}
                </Link>

                <p className="mt-2 text-sm font-bold text-slate-700">
                  {precio(p.effective_price ?? p.price)}
                </p>

                {stock > 0 ? (
                  <p className="mt-1 text-[11px] font-medium text-emerald-600">
                    Disponible
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] font-bold text-red-600">
                    Agotado
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {stock > 0 && (
                    <div className="flex items-center gap-3 rounded-lg border border-slate-200 px-2 py-1">
                      <button
                        type="button"
                        aria-label="Disminuir cantidad"
                        onClick={() => poner(id, cantidad - 1)}
                        className="flex h-7 w-7 items-center justify-center rounded text-slate-600 transition hover:bg-slate-100"
                      >
                        <FiMinus size={14} />
                      </button>

                      <span className="min-w-5 text-center text-sm font-bold">
                        {cantidad}
                      </span>

                      <button
                        type="button"
                        aria-label="Aumentar cantidad"
                        disabled={cantidad >= stock}
                        onClick={() => poner(id, cantidad + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <FiPlus size={14} />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => poner(id, 0)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-500 transition hover:text-red-700"
                  >
                    <FiTrash2 size={14} />
                    Quitar
                  </button>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Subtotal
                </p>
                <p className="mt-1 text-base font-extrabold text-slate-900">
                  {precio(cantidad * Number(p.effective_price ?? p.price ?? 0))}
                </p>
              </div>
            </article>
          );
        })}

        {items.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
            <p className="text-sm text-slate-600">
              No se pudieron recuperar los productos seleccionados.
            </p>
            <Link
              href="/catalogo"
              className="mt-3 inline-block text-sm font-bold text-blue-600"
            >
              Volver al catálogo
            </Link>
          </div>
        )}
      </section>

      <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">

        <h2 className="text-lg font-extrabold text-slate-900">
          Resumen del pedido
        </h2>

        <div className="mt-5 space-y-3 border-b border-slate-100 pb-5">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">
              Productos
            </span>
            <span className="font-semibold text-slate-800">
              {items.filter((i) => i.cantidad > 0).length}
            </span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-slate-500">
              Envío
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Por confirmar
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-slate-600">
            Total referencial
          </span>

          <span className="text-xl font-black text-slate-900">
            {precio(total)}
          </span>
        </div>

        {numero && total > 0 && noDisponibles.length === 0 && !hayAgotados && (
          <a
            href={waLink(mensaje, numero)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <FiMessageCircle size={19} />
            Enviar pedido por WhatsApp
          </a>
        )}

        {!numero && (
          <p className="mt-5 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
            El contacto de WhatsApp todavía no está configurado.
          </p>
        )}

        <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
          <div className="flex items-start gap-2">
            <FiShield className="mt-0.5 shrink-0 text-blue-600" />
            <p className="text-[11px] leading-relaxed text-slate-500">
              Atención directa y asesoramiento sobre nuestros productos.
            </p>
          </div>

          <div className="flex items-start gap-2">
            <FiPackage className="mt-0.5 shrink-0 text-blue-600" />
            <p className="text-[11px] leading-relaxed text-slate-500">
              La disponibilidad y el precio se confirman al gestionar tu solicitud.
            </p>
          </div>
        </div>

        <p className="mt-5 rounded-lg bg-slate-50 p-3 text-[10px] leading-relaxed text-slate-500">
          Este carrito genera una solicitud de compra. No reserva productos ni descuenta inventario. La venta se confirma mediante atención por WhatsApp.
        </p>
      </aside>
    </div>
  );
}
