import Link from "next/link";
import {
  FiHome,
  FiGrid,
  FiMonitor,
  FiSearch,
  FiMessageCircle,
  FiCpu,
  FiHeadphones,
} from "react-icons/fi";

import { ContadorCarrito } from "./Carrito";
import MenuMovil from "./MenuMovil";
import { obtenerConfig } from "@/lib/queries";
import { waLink } from "@/lib/format";

const enlaces = [
  { href: "/", label: "Inicio", Icon: FiHome },
  { href: "/catalogo", label: "Catálogo", Icon: FiGrid },
  {
    href: "/catalogo?categoria=Port%C3%A1tiles",
    label: "Portátiles",
    Icon: FiCpu,
  },
  {
    href: "/catalogo?categoria=Monitores",
    label: "Monitores",
    Icon: FiMonitor,
  },
  {
    href: "/catalogo?categoria=Accesorios",
    label: "Accesorios",
    Icon: FiHeadphones,
  },
  { href: "/comparar", label: "Comparar", Icon: FiGrid },
];

export default async function Cabecera() {
  let whatsapp = "";

  try {
    const config = await obtenerConfig();
    whatsapp = config.whatsapp || "";
  } catch {}

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#05070B]/95 text-white shadow-[0_8px_30px_rgba(2,8,23,0.18)] backdrop-blur-xl">

      <div className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">

        {/* IDENTIDAD */}

        <Link
          href="/"
          aria-label="VANAHEIM - Inicio"
          className="flex shrink-0 items-center gap-2.5"
        >
          <img
            src="/images/vanaheim_isotipo_original_transparente.png"
            alt="Isotipo VANAHEIM"
            width="52"
            height="52"
            className="h-11 w-11 object-contain sm:h-12 sm:w-12"
          />

          <span className="flex flex-col">
            <span className="text-base font-black tracking-[0.12em] text-white sm:text-xl">
              VANAHEIM
            </span>
            <span className="mt-0.5 whitespace-nowrap text-[7px] font-bold tracking-[0.13em] text-cyan-400 sm:text-[8px]">
              IMPORT & EXPORT S.R.L.
            </span>
          </span>
        </Link>

        {/* NAVEGACIÓN ESCRITORIO */}

        <nav className="hidden items-center gap-0.5 xl:flex">
          {enlaces.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2 rounded-full px-2.5 py-2.5 text-[11px] font-semibold text-slate-300 transition hover:bg-cyan-400/10 hover:text-cyan-300"
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
        </nav>

        {/* BUSCADOR ESCRITORIO */}

        <form
          action="/catalogo"
          method="GET"
          className="hidden max-w-[220px] flex-1 items-center rounded-full border border-white/10 bg-white/[0.07] px-4 transition focus-within:border-cyan-400/60 2xl:flex"
        >
          <FiSearch className="shrink-0 text-slate-400" size={18} />
          <input
            name="q"
            type="search"
            placeholder="Buscar productos..."
            aria-label="Buscar productos"
            className="w-full bg-transparent px-3 py-3 text-xs text-white outline-none placeholder:text-slate-400"
          />
        </form>

        {/* ACCIONES */}

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">

          {whatsapp && (
            <a
              href={waLink(
                "Hola, quiero información sobre VANAHEIM.",
                whatsapp
              )}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Contactar por WhatsApp"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-500"
            >
              <FiMessageCircle size={19} />
            </a>
          )}

          <ContadorCarrito />

          <MenuMovil />

        </div>
      </div>
    </header>
  );
}
