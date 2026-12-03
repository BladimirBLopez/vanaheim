"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FiMenu,
  FiX,
  FiSearch,
  FiHome,
  FiGrid,
  FiCpu,
  FiMonitor,
  FiHeadphones,
} from "react-icons/fi";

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

export default function MenuMovil() {
  const [abierto, setAbierto] = useState(false);

  const cerrar = () => setAbierto(false);

  return (
    <div className="xl:hidden">

      <button
        type="button"
        aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={abierto}
        aria-controls="vanaheim-menu-movil"
        onClick={() => setAbierto((actual) => !actual)}
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white transition hover:border-cyan-400/50 hover:bg-cyan-400/10"
      >
        {abierto ? <FiX size={22} /> : <FiMenu size={22} />}
      </button>

      {abierto && (
        <div
          id="vanaheim-menu-movil"
          className="absolute left-0 right-0 top-full z-50 border-t border-white/10 bg-[#0B1220] px-4 pb-5 pt-4 shadow-2xl shadow-black/40 sm:px-6"
        >

          <nav className="mx-auto grid max-w-7xl grid-cols-1 gap-2 sm:grid-cols-2">
            {enlaces.map(({ href, label, Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={cerrar}
                className="flex min-h-12 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 text-sm font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-white"
              >
                <Icon size={18} className="shrink-0 text-cyan-400" />
                {label}
              </Link>
            ))}
          </nav>

          <form
            action="/catalogo"
            method="GET"
            onSubmit={cerrar}
            className="mx-auto mt-4 flex max-w-7xl items-center rounded-xl border border-white/10 bg-white/[0.07] px-3 transition focus-within:border-cyan-400/60"
          >
            <FiSearch className="shrink-0 text-slate-400" size={19} />

            <input
              name="q"
              type="search"
              placeholder="Buscar portátiles, monitores..."
              aria-label="Buscar productos"
              className="w-full bg-transparent px-3 py-3.5 text-sm text-white outline-none placeholder:text-slate-400"
            />
          </form>

        </div>
      )}
    </div>
  );
}
