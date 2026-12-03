"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiMenu,
  FiX,
  FiGrid,
  FiTag,
  FiCpu,
  FiMonitor,
  FiHeadphones,
} from "react-icons/fi";

const enlaces = [
  { href: "/catalogo", label: "Todo el catálogo", Icon: FiGrid },
  { href: "/catalogo?oferta=1", label: "Ofertas", Icon: FiTag },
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
  const ruta = usePathname();

  const cerrar = () => setAbierto(false);

  const alternar = () => {
    if (!abierto) {
      window.dispatchEvent(new CustomEvent("vh-panel", { detail: "menu" }));
    }
    setAbierto(!abierto);
  };

  useEffect(() => {
    setAbierto(false);
  }, [ruta]);

  useEffect(() => {
    const alAbrirOtro = (e) => {
      if (e.detail !== "menu") setAbierto(false);
    };
    window.addEventListener("vh-panel", alAbrirOtro);
    return () => window.removeEventListener("vh-panel", alAbrirOtro);
  }, []);

  useEffect(() => {
    if (!abierto) return;

    const alPulsar = (e) => {
      if (e.key === "Escape") setAbierto(false);
    };
    window.addEventListener("keydown", alPulsar);

    const previo = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", alPulsar);
      document.body.style.overflow = previo;
    };
  }, [abierto]);

  return (
    <div className="xl:hidden">
      <button
        type="button"
        aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={abierto}
        aria-controls="vanaheim-menu-movil"
        onClick={alternar}
        className={`flex h-10 w-10 items-center justify-center rounded-xl border text-white transition ${
          abierto
            ? "border-cyan-400/60 bg-cyan-400/10"
            : "border-white/15 bg-white/[0.06] hover:border-cyan-400/50 hover:bg-cyan-400/10"
        }`}
      >
        {abierto ? <FiX size={22} /> : <FiMenu size={22} />}
      </button>

      {abierto && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Cerrar menú"
            onClick={cerrar}
            className="absolute inset-x-0 top-full h-[100dvh] cursor-default bg-black/60"
          />

          <div
            id="vanaheim-menu-movil"
            className="absolute inset-x-0 top-full z-10 border-t border-white/10 bg-[#06111F] px-4 pb-5 pt-4 sm:px-6"
          >
            <nav className="mx-auto grid max-w-3xl grid-cols-1 gap-2 sm:grid-cols-2">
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
        </>
      )}
    </div>
  );
}
