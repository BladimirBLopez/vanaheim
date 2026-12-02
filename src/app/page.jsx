import Link from "next/link";
import { ofertas, masVendidos } from "@/lib/queries";
import { fotos, precio } from "@/lib/format";
import Cabecera from "@/components/Cabecera";
import Tarjeta from "@/components/Tarjeta";
import { BarraComparar } from "@/components/Comparar";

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
    <main className="min-h-screen overflow-hidden bg-[#F8FAFC] text-slate-900">

      <Cabecera />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* PORTADA PRINCIPAL */}

        <section className="relative isolate left-1/2 mt-0 w-screen -translate-x-1/2 overflow-hidden bg-[#06111F] text-white">

          <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center lg:grid-cols-[1.05fr_0.95fr]">

            {/* TEXTO */}
            <div className="px-5 pb-3 pt-7 sm:px-10 sm:pb-6 sm:pt-14 lg:col-start-1 lg:row-start-1 lg:px-14 lg:py-16">

              <h1 className="mt-0 max-w-xl text-[30px] font-black leading-[1.04] tracking-tight sm:text-5xl lg:text-[58px]">
                Tecnología que conecta{" "}
                <span className="bg-gradient-to-r from-[#49B5FF] to-[#00D4E8] bg-clip-text text-transparent">
                  tu futuro.
                </span>
              </h1>

              <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300 sm:mt-6 sm:text-base sm:leading-7">
                Portátiles, monitores y accesorios para trabajar, estudiar y crear.
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-8 sm:gap-3">

                <Link
                  href="/catalogo"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#087BFF] px-4 py-3 text-xs font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 sm:gap-3 sm:px-5 sm:py-3.5 sm:text-sm"
                >
                  Explorar catálogo
                  <FiArrowRight size={18} />
                </Link>

                <Link
                  href="/catalogo?oferta=1"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-xs font-bold text-white transition hover:border-cyan-400/50 hover:bg-white/5 sm:px-5 sm:py-3.5 sm:text-sm"
                >
                  Ver ofertas
                </Link>

              </div>

            </div>

            {/* PRODUCTO PROTAGONISTA */}
            <div className="relative flex min-h-0 flex-col items-center justify-center px-4 pb-5 pt-3 sm:min-h-[360px] lg:col-start-2 lg:row-start-1 lg:min-h-[570px] lg:px-8 lg:py-10">

              {imagen ? (
                <Link
                  href={`/producto/${destacada.id}`}
                  className="relative z-10 flex w-full items-center justify-center"
                >
                  <img
                    src={imagen}
                    alt={destacada.name}
                    fetchPriority="high"
                    className="max-h-[200px] w-full max-w-[390px] object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.35)] transition duration-500 hover:scale-105 sm:max-h-[360px] sm:max-w-[510px] lg:max-h-[490px]"
                  />
                </Link>
              ) : (
                <div className="relative z-10 flex flex-col items-center gap-5 text-center">
                  <FiMonitor size={130} className="text-cyan-400 drop-shadow-[0_0_35px_rgba(0,212,232,0.3)]" />
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
                    Tecnología para tu mundo
                  </p>
                </div>
              )}

              {/* TARJETA PRODUCTO */}
              {destacada && (
                <div className="relative z-20 mx-auto mt-[-8px] w-full max-w-[340px] rounded-2xl border border-white/15 bg-[#06111F]/95 p-3 shadow-xl backdrop-blur-xl sm:max-w-sm sm:p-4 lg:absolute lg:bottom-8 lg:left-8 lg:right-8 lg:mx-auto lg:mt-0 lg:w-auto">

                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-cyan-400">
                        {tieneOferta ? "Oferta destacada" : "Producto destacado"}
                      </p>

                      <p className="mt-1 truncate text-sm font-bold text-white">
                        {destacada.name}
                      </p>

                      <p className="mt-2 text-lg font-black text-white">
                        {precio(precioActual)}
                      </p>
                    </div>

                    <Link
                      href={`/producto/${destacada.id}`}
                      aria-label="Ver producto destacado"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white transition hover:bg-cyan-500"
                    >
                      <FiArrowRight size={19} />
                    </Link>
                  </div>

                  {tieneOferta && (
                    <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                      <span className="text-xs text-slate-400">
                        Antes: {precio(precioReferencia)}
                      </span>

                      <span className="rounded-full bg-red-500/15 px-3 py-1 text-[10px] font-bold text-red-300">
                        -{descuento}%
                      </span>
                    </div>
                  )}

                </div>
              )}

            </div>




          </div>

        <div className="mx-auto grid max-w-3xl grid-cols-2 gap-4 border-t border-white/10 px-5 py-5 sm:gap-10 sm:px-8 sm:py-6">

          <div className="flex items-center gap-3">
            <FiShield className="shrink-0 text-cyan-400" size={21} />
            <div>
              <p className="text-xs font-bold text-white">Garantía</p>
              <p className="mt-1 text-[10px] text-slate-400">Productos con respaldo</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <FiMessageCircle className="shrink-0 text-cyan-400" size={21} />
            <div>
              <p className="text-xs font-bold text-white">Asesoramiento</p>
              <p className="mt-1 text-[10px] text-slate-400">Atención por WhatsApp</p>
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

      <BarraComparar />

    </main>
  );
}
