"use client";

import { useEffect, useRef, useState } from "react";
import { FiSearch, FiX } from "react-icons/fi";

export default function BuscadorMovil() {
  const [abierto, setAbierto] = useState(false);
  const input = useRef(null);

  useEffect(() => {
    if (!abierto) return;

    input.current?.focus();

    const alPulsar = (e) => {
      if (e.key === "Escape") setAbierto(false);
    };

    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [abierto]);

  return (
    <div className="xl:hidden">
      <button
        type="button"
        aria-label={abierto ? "Cerrar buscador" : "Abrir buscador"}
        aria-expanded={abierto}
        onClick={() => setAbierto((actual) => !actual)}
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white transition hover:border-cyan-400/50 hover:bg-cyan-400/10"
      >
        {abierto ? <FiX size={22} /> : <FiSearch size={20} />}
      </button>

      {abierto && (
        <form
          action="/catalogo"
          method="GET"
          role="search"
          className="absolute left-0 right-0 top-full z-50 border-t border-white/10 bg-[#06111F] px-4 pb-4 pt-3 shadow-2xl shadow-black/40 sm:px-6"
        >
          <div className="mx-auto flex max-w-7xl items-center rounded-xl border border-white/10 bg-white/[0.07] px-4 transition focus-within:border-cyan-400/60">
            <FiSearch className="shrink-0 text-slate-400" size={18} />
            <input
              ref={input}
              name="q"
              type="search"
              enterKeyHint="search"
              placeholder="Buscar productos..."
              aria-label="Buscar productos"
              className="w-full bg-transparent px-3 py-3 text-base text-white outline-none placeholder:text-slate-400"
            />
          </div>
        </form>
      )}
    </div>
  );
}
