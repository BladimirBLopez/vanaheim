import Link from "next/link";
import { notFound } from "next/navigation";

import {
  FiChevronRight,
  FiShield,
  FiMessageCircle,
  FiCheckCircle,
  FiPackage,
  FiPlay,
} from "react-icons/fi";

import {
  obtenerProducto,
  accesoriosSugeridos,
  obtenerConfig,
} from "@/lib/queries";

import {
  precio,
  fotos,
  pantalla,
  waLink,
  specsLista,
} from "@/lib/format";

import Cabecera from "@/components/Cabecera";
import Tarjeta from "@/components/Tarjeta";
import {
  BotonComparar,
  BarraComparar,
} from "@/components/Comparar";
import { BotonCarrito } from "@/components/Carrito";

export const dynamic = "force-dynamic";

export default async function Ficha({ params }) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) notFound();

  const p = await obtenerProducto(Number(id));

  if (!p) notFound();

  const [acc, cfg] = await Promise.all([
    accesoriosSugeridos(p.id),
    obtenerConfig(),
  ]);

  const fs = fotos(p.img);
  const specs = specsLista(p.specs);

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

  const agotado = Number(p.stock) <= 0;

  const descuento =
    Number(p.discount_percent) ||
    (oferta
      ? Math.round(
          ((precioReferencia - precioActual) / precioReferencia) * 100
        )
      : 0);

  const ahorro = oferta
    ? precioReferencia - precioActual
    : 0;

  const datos = [
    ["Memoria RAM", p.ram ? `${p.ram} GB` : ""],
    ["Procesador", p.cpu],
    ["Pantalla", pantalla(p.inches)],
    ["Garantía", p.warranty],
  ].filter(([, v]) => v);

  const mensaje =
    `Hola, me interesa: ${p.name} (${precio(precioActual)}). ¿Me pueden brindar más información?`;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <Cabecera />

      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">

        <nav className="mb-7 flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <Link href="/" className="hover:text-blue-600">
            Inicio
          </Link>
          <FiChevronRight />
          <Link href="/catalogo" className="hover:text-blue-600">
            Catálogo
          </Link>
          <FiChevronRight />
          <span className="font-semibold text-slate-600">
            {p.name}
          </span>
        </nav>

        <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">

          {/* GALERÍA */}

          <section>
            <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 sm:p-10">

              {fs[0] ? (
                <img
                  src={fs[0]}
                  alt={p.name}
                  fetchPriority="high"
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-3 text-slate-300">
                  <FiPackage size={48} />
                  <span className="text-sm">
                    Imagen no disponible
                  </span>
                </div>
              )}

              {oferta && (
                <span className="absolute left-5 top-5 rounded-full bg-red-500 px-4 py-2 text-xs font-bold text-white">
                  OFERTA -{descuento}%
                </span>
              )}

              {agotado && (
                <span className="absolute bottom-5 left-5 rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white">
                  AGOTADO
                </span>
              )}
            </div>

            {fs.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3">
                {fs.slice(1).map((u, i) => (
                  <div
                    key={`${u}-${i}`}
                    className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-2"
                  >
                    <img
                      src={u}
                      alt={`${p.name} imagen ${i + 2}`}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                  </div>
                ))}
              </div>
            )}

            {p.video && (
              <a
                href={p.video}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
              >
                <FiPlay />
                Ver presentación del producto
              </a>
            )}
          </section>

          {/* INFORMACIÓN COMERCIAL */}

          <section>
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">

              <div className="flex flex-wrap gap-2">
                {p.brand && (
                  <span className="rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                    {p.brand}
                  </span>
                )}

                <span className="rounded-full bg-slate-100 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  {p.category}
                </span>
              </div>

              <h1 className="mt-5 text-2xl font-black leading-tight tracking-tight text-slate-900 sm:text-3xl">
                {p.name}
              </h1>

              {/* PRECIO */}

              <div className="mt-6 border-b border-slate-100 pb-6">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Precio
                </p>

                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                    {precio(precioActual)}
                  </span>

                  {oferta && (
                    <span className="text-base text-slate-400 line-through">
                      {precio(precioReferencia)}
                    </span>
                  )}
                </div>

                {oferta && (
                  <p className="mt-2 text-xs font-bold text-emerald-600">
                    Ahorras {precio(ahorro)} ({descuento}%)
                  </p>
                )}
              </div>

              {/* DISPONIBILIDAD */}

              <div className="mt-5">
                {agotado ? (
                  <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-2 text-xs font-bold text-red-600">
                    <FiPackage />
                    Actualmente agotado
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700">
                    <FiCheckCircle />
                    Disponible
                  </span>
                )}
              </div>

              {/* CARACTERÍSTICAS */}

              {datos.length > 0 && (
                <div className="mt-7">
                  <h2 className="mb-3 text-sm font-extrabold">
                    Características principales
                  </h2>

                  <div className="grid grid-cols-2 gap-3">
                    {datos.map(([k, v]) => (
                      <div
                        key={k}
                        className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                      >
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {k}
                        </p>

                        <p className="mt-1 break-words text-sm font-bold text-slate-800">
                          {String(v)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ACCIONES */}

              <div className="mt-7 space-y-3">

                {!agotado && (
                  <>
                    <BotonCarrito
                      id={p.id}
                      agotado={agotado}
                      stock={p.stock}
                    />

                    {cfg.whatsapp && (
                      <a
                        href={waLink(mensaje, cfg.whatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-600/10 transition hover:bg-emerald-700"
                      >
                        <FiMessageCircle size={19} />
                        Consultar por WhatsApp
                      </a>
                    )}
                  </>
                )}

                <BotonComparar id={p.id} />

              </div>

              {/* CONFIANZA */}

              <div className="mt-7 grid grid-cols-2 gap-3 border-t border-slate-100 pt-6">

                <div className="flex items-start gap-2">
                  <FiShield
                    className="mt-0.5 shrink-0 text-blue-600"
                    size={19}
                  />

                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Garantía
                    </p>
                    <p className="mt-1 text-[10px] text-slate-500">
                      {p.warranty || "Consultar condiciones"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <FiMessageCircle
                    className="mt-0.5 shrink-0 text-blue-600"
                    size={19}
                  />

                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Atención directa
                    </p>
                    <p className="mt-1 text-[10px] text-slate-500">
                      Consulta por WhatsApp
                    </p>
                  </div>
                </div>

              </div>
            </div>
          </section>
        </div>

        {/* ESPECIFICACIONES */}

        {specs.length > 0 && (
          <section className="mt-12 rounded-3xl border border-slate-200 bg-white p-5 sm:p-8">

            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">
              DETALLES TÉCNICOS
            </p>

            <h2 className="mt-2 text-2xl font-black">
              Especificaciones del producto
            </h2>

            <div className="mt-6 divide-y divide-slate-100">
              {specs.map(([k, v], i) => (
                <div
                  key={`${k}-${i}`}
                  className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[220px_1fr] sm:gap-6"
                >
                  <p className="text-xs font-bold text-slate-500">
                    {k || "Característica"}
                  </p>

                  <p className="text-sm font-medium text-slate-800">
                    {String(v)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* PRODUCTOS RELACIONADOS */}

        {acc.length > 0 && (
          <section className="mt-14">

            <div className="mb-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">
                COMPLETA TU EQUIPO
              </p>

              <h2 className="mt-2 text-2xl font-black">
                Accesorios que te pueden interesar
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {acc.map((a) => (
                <Tarjeta key={a.id} p={a} />
              ))}
            </div>

          </section>
        )}

        <Link
          href="/catalogo"
          className="mt-12 inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-800"
        >
          ← Volver al catálogo
        </Link>

      </div>

      <BarraComparar />
    </main>
  );
}
