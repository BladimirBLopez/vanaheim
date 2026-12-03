"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiSearch, FiX } from "react-icons/fi";

const sugerencias = [
  { href: "/catalogo?categoria=Port%C3%A1tiles", label: "Portátiles" },
  { href: "/catalogo?categoria=Monitores", label: "Monitores" },
  { href: "/catalogo?categoria=Accesorios", label: "Accesorios" },
  { href: "/catalogo?oferta=1", label: "Ofertas" },
];

export default function BuscadorMovil() {
  const [abierto, setAbierto] = useState(false);
  const input = useRef(null);
  const ruta = usePathname();

  const cerrar = () => setAbierto(false);

  const alternar = () => {
    if (!abierto) {
      window.dispatchEvent(new CustomEvent("vh-panel", { detail: "buscador" }));
    }
    setAbierto(!abierto);
  };

  useEffect(() => {
    setAbierto(false);
  }, [ruta]);

  useEffect(() => {
    const alAbrirOtro = (e) => {
      if (e.detail !== "buscador") setAbierto(false);
    };
    window.addEventListener("vh-panel", alAbrirOtro);
    return () => window.removeEventListener("vh-panel", alAbrirOtro);
  }, []);

  useEffect(() => {
    if (!abierto) return;

    input.current?.focus();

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
        aria-label={abierto ? "Cerrar buscador" : "Abrir buscador"}
        aria-expanded={abierto}
        onClick={alternar}
        className={`flex h-10 w-10 items-center justify-center rounded-xl border text-white transition ${
          abierto
            ? "border-cyan-400/60 bg-cyan-400/10"
            : "border-white/15 bg-white/[0.06] hover:border-cyan-400/50 hover:bg-cyan-400/10"
        }`}
      >
        {abierto ? <FiX size={22} /> : <FiSearch size={20} />}
      </button>

      {abierto && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Cerrar buscador"
            onClick={cerrar}
            className="absolute inset-x-0 top-full h-[100dvh] cursor-default bg-black/60"
          />

          <div className="absolute inset-x-0 top-full z-10 border-t border-white/10 bg-[#06111F] px-4 pb-5 pt-4 sm:px-6">
            <form
              action="/catalogo"
              method="GET"
              role="search"
              className="mx-auto max-w-3xl"
            >
              <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] p-1.5 pl-4 transition focus-within:border-cyan-400/70 focus-within:bg-white/[0.09]">
                <FiSearch className="shrink-0 text-slate-400" size={18} />

                <input
                  ref={input}
                  name="q"
                  type="search"
                  enterKeyHint="search"
                  autoComplete="off"
                  placeholder="Buscar productos..."
                  aria-label="Buscar productos"
                  className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-white outline-none placeholder:text-slate-500"
                />

                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-[#087BFF] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-500"
                >
                  Buscar
                </button>
              </div>
            </form>

            <div className="mx-auto mt-4 max-w-3xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                Explorar
              </p>

              <div className="mt-2 flex flex-wrap gap-2">
                {sugerencias.map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={cerrar}
                    className="rounded-full border border-white/15 px-3.5 py-2 text-xs font-semibold text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-300"
                  >
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
