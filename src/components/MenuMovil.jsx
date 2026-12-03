"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FiMenu,
  FiX,
  FiCpu,
  FiMonitor,
  FiHeadphones,
} from "react-icons/fi";

const enlaces = [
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



        </div>
      )}
    </div>
  );
}
