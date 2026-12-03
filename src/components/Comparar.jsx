"use client";
import { useEffect, useState } from "react";

const K = "vh_cmp";
const leer = () => {
  try {
    const valor = JSON.parse(localStorage.getItem(K) || "[]");

    return Array.isArray(valor)
      ? [...new Set(
          valor.map(String).filter((x) => /^\d+$/.test(x))
        )].slice(-4)
      : [];
  } catch {
    return [];
  }
};
const guardar = (a) => {
  try { localStorage.setItem(K, JSON.stringify(a)); } catch {}
  window.dispatchEvent(new Event("vh_cmp"));
};
function useIds() {
  const [ids, setIds] = useState([]);
  useEffect(() => {
    const f = () => setIds(leer());
    f();
    window.addEventListener("vh_cmp", f);
    window.addEventListener("storage", f);

    return () => {
      window.removeEventListener("vh_cmp", f);
      window.removeEventListener("storage", f);
    };
  }, []);
  return ids;
}

export function BotonComparar({ id }) {
  const ids = useIds();
  const s = String(id);
  const on = ids.includes(s);
  return (
    <button
      type="button"
      onClick={() => guardar(on ? ids.filter((x) => x !== s) : [...ids, s].slice(-4))}
      className={`w-full rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
        on
          ? "border-blue-600 bg-blue-600 text-white"
          : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700"
      }`}
    >
      {on ? "✓ Comparando" : "Comparar"}
    </button>
  );
}

export function BarraComparar() {
  const ids = useIds();
  if (!ids.length) return null;
  return (
    <div className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] xl:bottom-0 inset-x-0 z-40 flex items-center justify-between gap-3 border-t border-slate-200 bg-white/95 p-3 text-sm text-slate-900 shadow-[0_-12px_35px_rgba(15,23,42,0.12)] backdrop-blur-xl sm:px-6">
      <span>{ids.length} para comparar</span>
      <div className="flex gap-2">
        <button type="button" onClick={() => guardar([])} className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-600 transition hover:bg-slate-100">Vaciar</button>
        <a href={`/comparar?ids=${ids.join(",")}`} className="rounded-xl bg-[#1E90FF] px-4 py-2 font-bold text-white transition hover:bg-blue-700">Comparar</a>
      </div>
    </div>
  );
}
