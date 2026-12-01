"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { precio, fotos, waLink } from "@/lib/format";

const KEY = "vh_cart";
const leer = () => {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) || "{}");
    return c && typeof c === "object" && !Array.isArray(c) ? c : {};
  } catch {
    return {};
  }
};
const guardar = (c) => {
  try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {}
  window.dispatchEvent(new Event("vh-cart"));
};
const poner = (id, q) => {
  const a = leer();
  if (q <= 0) delete a[id];
  else a[id] = q;
  guardar(a);
};

function useCarrito() {
  const [c, setC] = useState(null);
  useEffect(() => {
    const f = () => setC(leer());
    f();
    window.addEventListener("vh-cart", f);
    return () => window.removeEventListener("vh-cart", f);
  }, []);
  return c;
}

export function ContadorCarrito() {
  const c = useCarrito();
  const n = c ? Object.values(c).reduce((t, q) => t + Number(q || 0), 0) : 0;
  return (
    <Link href="/carrito" className="text-sm text-sky-400">
      Carrito
      {n > 0 && <span className="ml-1 rounded-full bg-sky-600 px-1.5 py-0.5 text-xs text-white">{n}</span>}
    </Link>
  );
}

export function BotonCarrito({ id, agotado }) {
  const c = useCarrito();
  const n = (c && c[id]) || 0;
  if (agotado) return null;
  return (
    <div className="space-y-2">
      <button type="button" onClick={() => poner(id, (leer()[id] || 0) + 1)} className="block w-full text-center rounded-lg bg-sky-600 py-3 font-semibold">
        Agregar al carrito
      </button>
      {n > 0 && (
        <Link href="/carrito" className="block text-center rounded-lg border border-sky-600 py-2 text-sm text-sky-300">
          Ver carrito ({n})
        </Link>
      )}
    </div>
  );
}

export function PedidoCarrito({ numero }) {
  const c = useCarrito();
  const [prods, setProds] = useState({});
  const clave = c ? Object.keys(c).join(",") : "";
  useEffect(() => {
    let vivo = true;
    (async () => {
      const r = {};
      for (const id of clave ? clave.split(",") : []) {
        try {
          const x = await fetch(`/api/productos/${id}`);
          if (x.ok) r[id] = await x.json();
        } catch {}
      }
      if (vivo) setProds(r);
    })();
    return () => { vivo = false; };
  }, [clave]);

  if (c === null) return <p className="text-slate-400">Cargando...</p>;
  if (!clave) return (
    <div>
      <p className="text-slate-400">Tu carrito está vacío.</p>
      <Link href="/catalogo" className="text-sm text-sky-400">Ver catálogo</Link>
    </div>
  );
  const items = Object.keys(c).filter((id) => prods[id]).map((id) => {
    const p = prods[id];
    const stock = Number(p.stock);
    return { id, p, ok: stock > 0, stock, qty: stock > 0 ? Math.min(c[id], stock) : 0 };
  });
  const total = items.reduce((t, i) => t + i.qty * Number(i.p.price), 0);
  const msg = `Hola, quiero pedir:\n${items.filter((i) => i.qty > 0).map((i) => `- ${i.qty} x ${i.p.name} (${precio(i.p.price)} c/u)`).join("\n")}\nTotal: ${precio(total)}`;
  return (
    <div className="space-y-3">
      {items.map(({ id, p, ok, stock, qty }) => (
        <div key={id} className="flex items-center gap-3 rounded-2xl bg-slate-900 border border-slate-800 p-3">
          {fotos(p.img)[0] ? <img src={fotos(p.img)[0]} alt="" className="h-20 w-20 shrink-0 object-cover rounded-xl bg-slate-800" /> : <div className="h-20 w-20 shrink-0 rounded-xl bg-slate-800" />}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{p.name}</p>
            <p className="text-xs text-slate-400">{precio(p.price)}{!ok && " · Agotado"}</p>
            {ok && (
              <div className="mt-1 flex items-center gap-2">
                <button type="button" onClick={() => poner(id, qty - 1)} className="w-7 h-7 rounded border border-slate-600">-</button>
                <span className="text-sm">{qty}</span>
                <button type="button" disabled={qty >= stock} onClick={() => poner(id, qty + 1)} className="w-7 h-7 rounded border border-slate-600 disabled:opacity-40">+</button>
              </div>
            )}
          </div>
          <button type="button" onClick={() => poner(id, 0)} className="text-xs px-2 py-1 rounded border border-red-700 text-red-400">Quitar</button>
        </div>
      ))}
      <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <span className="text-slate-400">Total</span>
        <span className="text-2xl font-extrabold">{precio(total)}</span>
      </div>
      {!numero ? (
        <p className="text-sm text-slate-400">El pedido por WhatsApp no está disponible por ahora.</p>
      ) : total > 0 ? (
        <a href={waLink(msg, numero)} target="_blank" rel="noopener noreferrer" className="block text-center rounded-lg bg-green-600 py-3 font-semibold shadow-lg shadow-green-900/40">
          Pedir por WhatsApp
        </a>
      ) : null}
    </div>
  );
}
