 "use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const panel =
  "rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-900/60 p-4 shadow-lg shadow-black/20";

const input =
  "w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30";

const ETIQUETAS = {
  initial: "Stock inicial",
  purchase: "Compra / entrada",
  return: "Devolución",
  sale: "Venta confirmada",
  adjustment: "Ajuste manual",
  damage: "Producto dañado",
  other: "Otro movimiento",
};

function fecha(valor) {
  const d = new Date(valor);

  if (Number.isNaN(d.getTime())) {
    return "Fecha no disponible";
  }

  return d.toLocaleString("es-BO", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function AdminInventario({ productos = [] }) {
  const router = useRouter();

  const [productoId, setProductoId] = useState(
    productos[0] ? String(productos[0].id) : ""
  );

  const [tipo, setTipo] = useState("purchase");
  const [direccion, setDireccion] = useState("increase");
  const [cantidad, setCantidad] = useState("1");
  const [nota, setNota] = useState("");

  const [filtro, setFiltro] = useState("");
  const [busqueda, setBusqueda] = useState("");

  const [movimientos, setMovimientos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const seleccionado = productos.find(
    (p) => String(p.id) === productoId
  );

  const stockTotal = productos.reduce(
    (s, p) => s + Math.max(0, Number(p.stock) || 0),
    0
  );

  const stockBajo = productos.filter(
    (p) => Number(p.stock) <= 3
  ).length;

  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");

    try {
      const params = new URLSearchParams({
        limit: "100",
      });

      if (filtro) params.set("tipo", filtro);

      const r = await fetch(
        `/api/admin/inventario?${params}`,
        { cache: "no-store" }
      );

      const data = await r.json().catch(() => ({}));

      if (!r.ok) {
        throw new Error(
          data.error || "No se pudo cargar el historial."
        );
      }

      setMovimientos(
        Array.isArray(data.movimientos)
          ? data.movimientos
          : []
      );

    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, [filtro]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function registrar(e) {
    e.preventDefault();
    setError("");
    setMensaje("");

    if (!seleccionado) {
      setError("Selecciona un producto.");
      return;
    }

    const q = Number(cantidad);

    if (!Number.isInteger(q) || q < 1 || q > 100000) {
      setError("Introduce una cantidad válida.");
      return;
    }

    const accion =
      tipo === "purchase" ? "ingresar" :
      tipo === "return" ? "devolver" :
      tipo === "damage" ? "retirar por daño" :
      direccion === "increase" ? "aumentar" :
      "disminuir";

    if (!window.confirm(
      `¿Confirmas ${accion} ${q} unidades de ${seleccionado.name}?`
    )) {
      return;
    }

    setGuardando(true);

    try {
      const r = await fetch("/api/admin/inventario", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product_id: Number(productoId),
          movement_type: tipo,
          quantity: q,
          adjustment_direction: direccion,
          note: nota.trim(),
        }),
      });

      const data = await r.json().catch(() => ({}));

      if (!r.ok) {
        throw new Error(
          data.error || "No se pudo registrar el movimiento."
        );
      }

      setMensaje("Movimiento registrado correctamente.");
      setCantidad("1");
      setNota("");

      await cargar();
      router.refresh();

    } catch (e) {
      setError(e.message);
    } finally {
      setGuardando(false);
    }
  }

  const visibles = movimientos.filter((m) =>
    `${m.product_name || ""} ${m.current_product_name || ""}`
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  );

  return (
    <section className="space-y-6">

      <header>
        <h2 className="text-xl font-extrabold text-white">
          Gestión de inventario
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Control de existencias, entradas, salidas y movimientos.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

        <div className={panel}>
          <p className="text-xs text-slate-400">
            Productos registrados
          </p>
          <p className="mt-2 text-3xl font-black text-white">
            {productos.length}
          </p>
        </div>

        <div className={panel}>
          <p className="text-xs text-slate-400">
            Unidades disponibles
          </p>
          <p className="mt-2 text-3xl font-black text-emerald-400">
            {stockTotal}
          </p>
        </div>

        <div className={panel + " col-span-2 sm:col-span-1"}>
          <p className="text-xs text-slate-400">
            Productos con stock bajo
          </p>
          <p className="mt-2 text-3xl font-black text-amber-400">
            {stockBajo}
          </p>
        </div>

      </div>

      {mensaje && (
        <div className="rounded-xl border border-emerald-800 bg-emerald-950/40 p-3 text-sm text-emerald-300">
          {mensaje}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-800 bg-red-950/40 p-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={registrar} className={panel + " space-y-4"}>

        <div>
          <h3 className="text-lg font-bold text-white">
            Registrar movimiento
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Selecciona el producto y registra la operación.
          </p>
        </div>

        <label className="block text-xs text-slate-400">
          Producto
          <select
            className={input + " mt-1"}
            value={productoId}
            onChange={(e) => setProductoId(e.target.value)}
            required
          >
            <option value="">Seleccionar producto</option>
            {productos.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.name} · Stock: {p.stock}
              </option>
            ))}
          </select>
        </label>

        {seleccionado && (
          <div className="rounded-xl bg-slate-950 p-3 text-sm">
            <p className="font-bold text-white">
              {seleccionado.name}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Existencias actuales: {seleccionado.stock}
            </p>
          </div>
        )}

        <label className="block text-xs text-slate-400">
          Tipo de movimiento
          <select
            className={input + " mt-1"}
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
          >
            <option value="purchase">Compra / entrada</option>
            <option value="return">Devolución de cliente</option>
            <option value="damage">Producto dañado</option>
            <option value="adjustment">Ajuste manual</option>
          </select>
        </label>

        {tipo === "adjustment" && (
          <label className="block text-xs text-slate-400">
            Dirección del ajuste
            <select
              className={input + " mt-1"}
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
            >
              <option value="increase">Aumentar existencias</option>
              <option value="decrease">Disminuir existencias</option>
            </select>
          </label>
        )}

        <label className="block text-xs text-slate-400">
          Cantidad de unidades
          <input
            className={input + " mt-1"}
            type="number"
            min="1"
            max="100000"
            step="1"
            required
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
          />
        </label>

        <label className="block text-xs text-slate-400">
          Observación
          <textarea
            className={input + " mt-1"}
            rows={3}
            maxLength={300}
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            placeholder="Factura, proveedor, motivo o referencia..."
          />
        </label>

        <button
          type="submit"
          disabled={guardando || productos.length === 0}
          className="w-full rounded-xl bg-[#087BFF] py-3.5 text-sm font-extrabold text-white hover:bg-blue-500 disabled:opacity-40"
        >
          {guardando ? "Registrando..." : "Registrar movimiento"}
        </button>

        <p className="text-xs leading-relaxed text-slate-500">
          Las ventas confirmadas se registran automáticamente.
          Las solicitudes por WhatsApp no modifican el inventario.
        </p>

      </form>

      <section className={panel}>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-white">
              Historial de inventario
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Últimos 100 movimientos registrados.
            </p>
          </div>

          <button
            type="button"
            onClick={cargar}
            disabled={cargando}
            className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-40"
          >
            {cargando ? "Actualizando..." : "Actualizar"}
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">

          <input
            className={input}
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar producto..."
          />

          <select
            className={input}
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
          >
            <option value="">Todos los movimientos</option>
            <option value="initial">Stock inicial</option>
            <option value="purchase">Compras</option>
            <option value="return">Devoluciones</option>
            <option value="sale">Ventas</option>
            <option value="adjustment">Ajustes</option>
            <option value="damage">Productos dañados</option>
            <option value="other">Otros</option>
          </select>

        </div>

        {cargando ? (
          <p className="py-8 text-center text-sm text-slate-400">
            Cargando historial...
          </p>
        ) : visibles.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No hay movimientos para mostrar.
          </p>
        ) : (
          <div className="mt-4 space-y-3">

            {visibles.map((m) => {
              const q = Number(m.quantity);

              return (
                <article
                  key={m.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 p-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">

                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white">
                        {m.current_product_name ||
                          m.product_name ||
                          `Producto #${m.product_id || "eliminado"}`}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {ETIQUETAS[m.movement_type] || m.movement_type}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {fecha(m.created_at)}
                      </p>
                    </div>

                    <p className={`text-lg font-black ${
                      q > 0 ? "text-emerald-400" : "text-red-400"
                    }`}>
                      {q > 0 ? "+" : ""}{q}
                    </p>

                  </div>

                  <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-slate-800 pt-3 text-xs">

                    <span className="text-slate-400">
                      Stock: {m.previous_stock} → {m.new_stock}
                    </span>

                    {m.sale_id && (
                      <span className="text-cyan-400">
                        Venta #{m.sale_id}
                      </span>
                    )}

                  </div>

                  {m.note && (
                    <p className="mt-2 text-xs text-slate-500">
                      {m.note}
                    </p>
                  )}

                </article>
              );
            })}

          </div>
        )}

      </section>

    </section>
  );
}
