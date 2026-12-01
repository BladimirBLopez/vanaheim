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
  FiCheckCircle,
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

  const destacada = ofs[0] || mv[0] || null;
  const imagen = destacada ? fotos(destacada.img)[0] : null;

  const tieneOferta = destacada &&
    destacada.old_price != null &&
    Number(destacada.old_price) > Number(destacada.price);

  const descuento = tieneOferta
    ? Math.round(
        (1 - Number(destacada.price) / Number(destacada.old_price)) * 100
      )
    : 0;

  return (
    <main className="min-h-screen overflow-hidden bg-[#F8FAFC] text-slate-900">

      <Cabecera />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* PORTADA PRINCIPAL */}

        <section className="relative isolate mt-5 overflow-hidden rounded-[28px] border border-[#173653] bg-[#06111F] text-white shadow-2xl shadow-slate-900/10 sm:mt-7 sm:rounded-[36px]">

          {/* ILUMINACIÓN */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_45%,rgba(8,123,255,0.25),transparent_45%),radial-gradient(ellipse_at_15%_100%,rgba(0,212,232,0.12),transparent_45%)]" />

          <div className="relative z-10 grid items-center lg:grid-cols-[1.05fr_0.95fr]">

            {/* TEXTO */}
            <div className="px-6 pb-8 pt-12 sm:px-10 sm:pb-10 sm:pt-16 lg:px-14 lg:py-20">

              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-4 py-2">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-cyan-300">
                  VANAHEIM IMPORT & EXPORT
                </span>
              </div>

              <h1 className="mt-7 max-w-xl text-[38px] font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-[58px]">
                Tecnología que conecta{" "}
                <span className="bg-gradient-to-r from-[#49B5FF] to-[#00D4E8] bg-clip-text text-transparent">
                  tu futuro.
                </span>
              </h1>

              <p className="mt-6 max-w-lg text-sm leading-7 text-slate-300 sm:text-base">
                Descubre portátiles, monitores y accesorios de
                computación. Encuentra el equipo ideal para trabajar,
                estudiar, crear y llevar tus ideas más lejos.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">

                <Link
                  href="/catalogo"
                  className="inline-flex items-center gap-3 rounded-xl bg-[#087BFF] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500"
                >
                  Explorar catálogo
                  <FiArrowRight size={18} />
                </Link>

                <Link
                  href="/catalogo?oferta=1"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3.5 text-sm font-bold text-white transition hover:border-cyan-400/50 hover:bg-white/5"
                >
                  Ver ofertas
                </Link>

              </div>

              {/* BENEFICIOS */}
              <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-5 border-t border-white/10 pt-7 sm:grid-cols-3">

                <div>
                  <FiShield className="mb-2 text-cyan-400" size={21} />
                  <p className="text-xs font-bold text-white">
                    Garantía
                  </p>
                  <p className="mt-1 text-[10px] text-slate-400">
                    Productos con respaldo
                  </p>
                </div>

                <div>
                  <FiMessageCircle className="mb-2 text-cyan-400" size={21} />
                  <p className="text-xs font-bold text-white">
                    Atención directa
                  </p>
                  <p className="mt-1 text-[10px] text-slate-400">
                    Asesoramiento por WhatsApp
                  </p>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <FiCheckCircle className="mb-2 text-cyan-400" size={21} />
                  <p className="text-xs font-bold text-white">
                    Confianza
                  </p>
                  <p className="mt-1 text-[10px] text-slate-400">
                    Atención personalizada
                  </p>
                </div>

              </div>
            </div>

            {/* PRODUCTO PROTAGONISTA */}
            <div className="relative flex min-h-[330px] items-center justify-center px-5 pb-24 sm:min-h-[430px] lg:min-h-[570px] lg:px-8 lg:py-10">

              <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-300/20 bg-blue-500/10 shadow-[0_0_100px_rgba(8,123,255,0.20)] sm:h-80 sm:w-80" />

              <div className="pointer-events-none absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/10 blur-3xl" />

              {imagen ? (
                <Link
                  href={`/producto/${destacada.id}`}
                  className="relative z-10 flex h-full w-full items-center justify-center"
                >
                  <img
                    src={imagen}
                    alt={destacada.name}
                    fetchPriority="high"
                    className="max-h-[340px] w-full max-w-[510px] object-contain drop-shadow-[0_25px_35px_rgba(0,0,0,0.45)] transition duration-500 hover:scale-105 sm:max-h-[430px] lg:max-h-[490px]"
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
                <div className="absolute bottom-5 left-4 right-4 z-20 mx-auto max-w-sm rounded-2xl border border-white/15 bg-[#081B2D]/90 p-4 shadow-xl backdrop-blur-xl sm:bottom-8 sm:left-auto sm:right-8">

                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-cyan-400">
                        {tieneOferta ? "Oferta destacada" : "Producto destacado"}
                      </p>

                      <p className="mt-1 truncate text-sm font-bold text-white">
                        {destacada.name}
                      </p>

                      <p className="mt-2 text-lg font-black text-white">
                        {precio(destacada.price)}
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
                        Antes: {precio(destacada.old_price)}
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
        </section>

        {/* CATEGORÍAS */}

        <section className="mb-16 mt-16 sm:mb-20 sm:mt-20">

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
