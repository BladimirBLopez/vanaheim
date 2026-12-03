import Link from "next/link";
import { ofertas, masVendidos } from "@/lib/queries";
import { fotos, precio } from "@/lib/format";
import Tarjeta from "@/components/Tarjeta";

import {
  FiArrowRight,
  FiMonitor,
  FiCpu,
  FiHeadphones,
  FiShield,
  FiMessageCircle,
} from "react-icons/fi";

export const dynamic = "force-dynamic";

const categorias = [
  {
    numero: "01",
    nombre: "Portátiles",
    descripcion: "Potencia para cada desafío.",
    detalle: "Rendimiento y productividad.",
    href: "/catalogo?categoria=Port%C3%A1tiles",
    Icon: FiCpu,
  },
  {
    numero: "02",
    nombre: "Monitores",
    descripcion: "Una mejor forma de ver.",
    detalle: "Imagen y precisión.",
    href: "/catalogo?categoria=Monitores",
    Icon: FiMonitor,
  },
  {
    numero: "03",
    nombre: "Accesorios",
    descripcion: "Completa tu experiencia.",
    detalle: "Todo para tu equipo.",
    href: "/catalogo?categoria=Accesorios",
    Icon: FiHeadphones,
  },
];

function Productos({ titulo, subtitulo, productos, enlace }) {
  if (!productos.length) return null;

  return (
    <section className="mb-16 sm:mb-20">

      <div className="mb-7 flex items-end justify-between gap-3">
        <div>
          <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.22em] text-blue-600">
            VANAHEIM / SELECCIÓN
          </p>

          <h2 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            {titulo}
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {subtitulo}
          </p>
        </div>

        <Link
          href={enlace}
          className="flex shrink-0 items-center gap-2 text-xs font-bold text-blue-600 transition hover:gap-3 sm:text-sm"
        >
          Ver todos <FiArrowRight />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {productos.map((p) => (
          <Tarjeta key={p.id} p={p} />
        ))}
      </div>

    </section>
  );
}

export default async function Home() {
  const [ofs, mv] = await Promise.all([
    ofertas(4),
    masVendidos(4),
  ]);

  const candidatos = [...ofs, ...mv];

  const destacada =
    candidatos.find(
      (p) => String(p.id) === "4" && fotos(p.img).length > 0
    ) ||
    candidatos.find((p) => fotos(p.img).length > 0) ||
    candidatos[0] ||
    null;

  const imagen = destacada ? fotos(destacada.img)[0] : null;

  const precioActual = Number(
    destacada?.effective_price ?? destacada?.price ?? 0
  );

  const precioReferencia = Number(
    destacada?.discount_reference_price ?? destacada?.old_price ?? 0
  );

  const tieneOferta =
    Boolean(destacada?.discount_source) &&
    Number(destacada?.discount_amount ?? 0) > 0 &&
    precioReferencia > precioActual;

  const descuento =
    Number(destacada?.discount_percent) ||
    (tieneOferta
      ? Math.round(
          ((precioReferencia - precioActual) / precioReferencia) * 100
        )
      : 0);

  return (
    <main className="min-h-screen overflow-x-clip bg-[#F8FAFC] text-slate-900">


      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* PORTADA PRINCIPAL */}

        <section className="vh-hero relative isolate left-1/2 -mt-px flex w-screen -translate-x-1/2 flex-col overflow-hidden bg-[#06111F] text-white">

          <div className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-3 px-5 py-5 sm:gap-8 sm:px-8 sm:py-10 lg:min-h-[540px] lg:grid-cols-[0.9fr_1.1fr] lg:gap-10 lg:px-14 lg:py-12">

            {/* MENSAJE PRINCIPAL */}

            <div className="relative z-10 max-w-xl">

              <h1 className="max-w-xl text-[30px] font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-[58px]">
                Laptops, monitores y accesorios{" "}
                <span className="text-cyan-400">
                  con garantía.
                </span>
              </h1>

              <p className="mt-3 hidden max-w-md text-sm leading-6 text-slate-300 sm:block sm:text-base sm:leading-7">
                Garantía, asesoría por WhatsApp y envíos. Equipos para trabajar, estudiar y crear.
              </p>

              <div className="mt-4 flex flex-wrap gap-3 sm:mt-6">

                <Link
                  href="/catalogo"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#087BFF] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-blue-500"
                >
                  Explorar catálogo
                  <FiArrowRight size={18} />
                </Link>

                <Link
                  href="/catalogo?oferta=1"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3.5 text-sm font-bold text-white transition hover:border-cyan-400 hover:text-cyan-300"
                >
                  Ver ofertas
                </Link>

              </div>

            </div>

            {/* MONITOR PROTAGONISTA */}

            <div className="relative flex flex-col items-center justify-center sm:min-h-[390px] lg:min-h-[480px]">

              <div aria-hidden="true" className="vh-glow" />

              {imagen ? (
                <Link
                  href={`/producto/${destacada.id}`}
                  aria-label={`Ver ${destacada.name}`}
                  className="relative z-10 flex w-full items-center justify-center"
                >
                  <img
                    src={imagen}
                    alt={destacada.name}
                    fetchPriority="high"
                    className="block max-h-[36svh] w-full max-w-[520px] object-contain drop-shadow-[0_24px_40px_rgba(0,212,232,0.18)] sm:max-h-[400px] lg:max-h-[460px]"
                  />
                </Link>
              ) : (
                <FiMonitor
                  size={150}
                  className="text-cyan-400"
                />
              )}

              {/* PRECIO Y OFERTA */}

              {destacada && (
                <div className="relative z-10 -mt-3 w-full max-w-[390px] rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 backdrop-blur-md sm:px-5 sm:py-4">

                  <div className="flex items-center justify-between gap-4">

                    <div className="min-w-0">

                      <div className="flex flex-wrap items-center gap-2">

                        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-cyan-400">
                          {tieneOferta ? "Oferta destacada" : "Producto destacado"}
                        </p>

                        {tieneOferta && (
                          <span className="rounded-full bg-red-500/15 px-2 py-1 text-[10px] font-bold text-red-300">
                            -{descuento}%
                          </span>
                        )}

                      </div>

                      <p className="mt-1 truncate text-sm font-bold text-white">
                        {destacada.name}
                      </p>

                      <div className="mt-2 flex flex-wrap items-baseline gap-2">

                        <span className="text-xl font-black text-white">
                          {precio(precioActual)}
                        </span>

                        {tieneOferta && (
                          <span className="text-xs text-slate-400 line-through">
                            {precio(precioReferencia)}
                          </span>
                        )}

                      </div>

                    </div>

                    <Link
                      href={`/producto/${destacada.id}`}
                      aria-label="Ver producto destacado"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#087BFF] text-white transition hover:bg-cyan-500"
                    >
                      <FiArrowRight size={19} />
                    </Link>

                  </div>

                </div>
              )}

            </div>

          </div>

          {/* CONFIANZA Y SERVICIO */}

          <div className="mx-auto grid w-full max-w-3xl grid-cols-2 gap-3 border-t border-white/10 py-3 pl-5 pr-[4.75rem] sm:gap-10 sm:px-8 sm:py-6">

            <div className="flex items-center gap-3">
              <FiShield className="shrink-0 text-cyan-400" size={22} />
              <div>
                <p className="text-xs font-bold text-white">Garantía</p>
                <p className="mt-1 hidden text-[10px] text-slate-400 sm:block">
                  Productos con respaldo
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <FiMessageCircle className="shrink-0 text-cyan-400" size={22} />
              <div>
                <p className="text-xs font-bold text-white">Asesoramiento</p>
                <p className="mt-1 hidden text-[10px] text-slate-400 sm:block">
                  Atención por WhatsApp
                </p>
              </div>
            </div>

          </div>

        </section>



        {/* CATEGORÍAS */}

        <section className="mb-16 mt-10 sm:mb-20 sm:mt-14">

          <div className="mb-7">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-blue-600">
              EXPLORA NUESTRO UNIVERSO
            </p>

            <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
              Encuentra lo que necesitas.
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Tecnología seleccionada para acompañarte.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

            {categorias.map((c) => {
              const Icon = c.Icon;

              return (
                <Link
                  key={c.nombre}
                  href={c.href}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5"
                >

                  <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-blue-50 transition group-hover:scale-125 group-hover:bg-cyan-50" />

                  <div className="relative z-10 flex items-start justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#06111F] text-cyan-400 transition group-hover:bg-blue-600 group-hover:text-white">
                      <Icon size={23} />
                    </span>

                    <span className="text-xs font-bold tracking-widest text-slate-300">
                      {c.numero}
                    </span>
                  </div>

                  <div className="relative z-10 mt-7">
                    <h3 className="text-lg font-extrabold text-slate-900">
                      {c.nombre}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {c.descripcion}
                    </p>

                    <div className="mt-5 flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-slate-400">
                        {c.detalle}
                      </span>

                      <FiArrowRight className="text-blue-600 transition group-hover:translate-x-1" />
                    </div>
                  </div>

                </Link>
              );
            })}

          </div>
        </section>

        {/* OFERTAS */}

        <Productos
          titulo="Ofertas especiales"
          subtitulo="Descubre productos con precios destacados."
          productos={ofs}
          enlace="/catalogo?oferta=1"
        />

        {/* MÁS VENDIDOS */}

        <Productos
          titulo="Los más vendidos"
          subtitulo="Productos destacados de nuestro catálogo."
          productos={mv}
          enlace="/catalogo?orden=vendidos"
        />

        {/* LLAMADA A LA ACCIÓN */}

        <section className="relative mb-12 overflow-hidden rounded-3xl bg-[#06111F] p-7 text-white sm:p-10">

          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-blue-600/20 blur-3xl" />

          <div className="relative z-10 flex flex-col justify-between gap-7 sm:flex-row sm:items-center">

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-400">
                TU PRÓXIMO EQUIPO COMIENZA AQUÍ
              </p>

              <h2 className="mt-3 text-xl font-black sm:text-2xl">
                Encuentra la tecnología ideal para ti.
              </h2>

              <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">
                Explora nuestro catálogo y recibe atención personalizada
                para elegir el producto que necesitas.
              </p>
            </div>

            <Link
              href="/catalogo"
              className="inline-flex shrink-0 items-center justify-center gap-3 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-blue-500"
            >
              Ver catálogo
              <FiArrowRight />
            </Link>

          </div>
        </section>

      </div>


    </main>
  );
}
