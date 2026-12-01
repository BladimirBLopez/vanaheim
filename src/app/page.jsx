import Link from "next/link";
import { ofertas, masVendidos } from "@/lib/queries";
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
    nombre: "Portátiles",
    descripcion: "Potencia para cada desafío",
    href: "/catalogo?categoria=Port%C3%A1tiles",
    icono: FiCpu,
  },
  {
    nombre: "Monitores",
    descripcion: "Una mejor forma de ver",
    href: "/catalogo?categoria=Monitores",
    icono: FiMonitor,
  },
  {
    nombre: "Accesorios",
    descripcion: "Completa tu experiencia",
    href: "/catalogo?categoria=Accesorios",
    icono: FiHeadphones,
  },
];

function Productos({ titulo, subtitulo, productos, enlace }) {
  if (!productos.length) return null;

  return (
    <section className="mb-16">
      <div className="mb-6 flex items-end justify-between gap-3">
        <div>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">
            VANAHEIM TECH
          </p>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            {titulo}
          </h2>
          <p className="mt-1 text-sm text-slate-500">{subtitulo}</p>
        </div>
        <Link href={enlace} className="flex shrink-0 items-center gap-1 text-xs font-bold text-blue-600 transition hover:gap-2 sm:text-sm">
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
  const [ofs, mv] = await Promise.all([ofertas(4), masVendidos(4)]);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <Cabecera />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <section className="relative mb-12 mt-6 overflow-hidden rounded-[28px] bg-slate-950 px-6 py-14 text-white sm:px-12 sm:py-20 lg:py-24">
          <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full bg-blue-600/30 blur-3xl" />
          <div className="absolute -bottom-40 right-1/4 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-blue-300">
              Tecnología para tu mundo
            </span>

            <h1 className="mt-6 text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Lleva tu experiencia tecnológica
              <span className="text-blue-400"> más lejos.</span>
            </h1>

            <p className="mt-5 max-w-lg text-sm leading-7 text-slate-300 sm:text-base">
              Descubre portátiles, monitores y accesorios de computación.
              Encuentra la tecnología que necesitas con atención personalizada.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/catalogo" className="inline-flex items-center gap-3 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500">
                Explorar catálogo <FiArrowRight />
              </Link>
              <Link href="/catalogo?oferta=1" className="rounded-xl border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10">
                Ver ofertas
              </Link>
            </div>
          </div>

          <div className="relative z-10 mt-12 grid max-w-xl grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
            <div>
              <FiShield className="mb-2 text-blue-400" size={21} />
              <p className="text-xs font-bold">Garantía</p>
              <p className="mt-1 text-[10px] text-slate-400">En tus productos</p>
            </div>
            <div>
              <FiMessageCircle className="mb-2 text-blue-400" size={21} />
              <p className="text-xs font-bold">Atención directa</p>
              <p className="mt-1 text-[10px] text-slate-400">Por WhatsApp</p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <FiMonitor className="mb-2 text-blue-400" size={21} />
              <p className="text-xs font-bold">Tecnología</p>
              <p className="mt-1 text-[10px] text-slate-400">Para cada necesidad</p>
            </div>
          </div>
        </section>

        <section className="mb-16">
          <div className="mb-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">
              Explora
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
              Encuentra lo que buscas
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {categorias.map((c) => {
              const Icon = c.icono;
              return (
                <Link key={c.nombre} href={c.href} className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">
                  <div>
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                      <Icon size={23} />
                    </span>
                    <h3 className="mt-4 font-extrabold">{c.nombre}</h3>
                    <p className="mt-1 text-xs text-slate-500">{c.descripcion}</p>
                  </div>
                  <FiArrowRight className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600" size={20} />
                </Link>
              );
            })}
          </div>
        </section>

        <Productos
          titulo="Ofertas especiales"
          subtitulo="Descubre productos con precios destacados."
          productos={ofs}
          enlace="/catalogo?oferta=1"
        />

        <Productos
          titulo="Los más vendidos"
          subtitulo="Productos destacados de nuestro catálogo."
          productos={mv}
          enlace="/catalogo?orden=vendidos"
        />

        <section className="mb-12 rounded-2xl border border-blue-100 bg-blue-50 p-6 sm:flex sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-blue-600">
              ¿Necesitas ayuda?
            </p>
            <h2 className="mt-2 text-xl font-black text-slate-900">
              Encuentra la tecnología ideal para ti.
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Explora nuestro catálogo y consulta disponibilidad.
            </p>
          </div>
          <Link href="/catalogo" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 sm:mt-0">
            Ver catálogo <FiArrowRight />
          </Link>
        </section>
      </div>

      <BarraComparar />
    </main>
  );
}
