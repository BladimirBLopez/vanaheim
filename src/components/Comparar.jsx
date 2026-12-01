"use client";
import { useEffect, useState } from "react";

const K = "vh_cmp";
const leer = () => {
  try { return JSON.parse(localStorage.getItem(K) || "[]"); } catch { return []; }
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
    return () => window.removeEventListener("vh_cmp", f);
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
      className={`w-full rounded-lg py-1.5 text-xs border ${on ? "bg-sky-600 border-sky-600" : "border-slate-600 text-slate-300"}`}
    >
      {on ? "✓ Comparando" : "Comparar"}
    </button>
  );
}

export function BarraComparar() {
  const ids = useIds();
  if (!ids.length) return null;
  return (
    <div className="fixed bottom-0 inset-x-0 bg-slate-900 border-t border-slate-700 p-3 flex items-center justify-between gap-3 text-sm">
      <span>{ids.length} para comparar</span>
      <div className="flex gap-2">
        <button type="button" onClick={() => guardar([])} className="px-3 py-1.5 rounded-lg border border-slate-600">Vaciar</button>
        <a href={`/comparar?ids=${ids.join(",")}`} className="px-3 py-1.5 rounded-lg bg-sky-600 font-semibold">Comparar</a>
      </div>
    </div>
  );
}
