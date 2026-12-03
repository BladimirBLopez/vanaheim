"use client";

import { useState } from "react";
import { FiSliders, FiChevronDown } from "react-icons/fi";

export default function FiltrosCatalogo({ children }) {
  const [abierto, setAbierto] = useState(false);

  return (
    <aside className="rounded-xl border border-slate-200 bg-white p-4">
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls="filtros-catalogo"
        onClick={() => setAbierto(!abierto)}
        className="flex w-full items-center justify-between text-sm font-bold lg:hidden"
      >
        <span className="flex items-center gap-2">
          <FiSliders /> Filtros y orden
        </span>
        <FiChevronDown className={abierto ? "rotate-180" : ""} />
      </button>

      <div id="filtros-catalogo"
        className={`${abierto ? "mt-4 block" : "hidden"} lg:mt-0 lg:block`}>
        {children}
      </div>
    </aside>
  );
}
