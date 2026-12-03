"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { precio } from "@/lib/format";

const input =
  "w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30";

const panel =
  "rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-900/60 p-4 shadow-lg shadow-black/20";

const PENDING_SALE_KEY = "vh_admin_pending_sale_v1";

function solicitudPendienteValida(s) {
  if (!s || typeof s !== "object") return false;

  if (
    typeof s.request_id !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s.request_id)
  ) return false;

  if (
    !Array.isArray(s.items) ||
    s.items.length < 1 ||
    s.items.length > 50 ||
    typeof s.customer_name !== "string" ||
    typeof s.customer_phone !== "string"
  ) return false;

  const ids = new Set();

  return s.items.every((item) => {
    const id = Number(item?.product_id);
    const q = Number(item?.quantity);

    if (
      !Number.isInteger(id) || id < 1 ||
      !Number.isInteger(q) || q < 1 ||
      ids.has(id)
    ) return false;

    ids.add(id);
    return true;
  });
}

const precioVenta = (producto) =>
  Number(producto?.effective_price ?? producto?.price ?? 0);

function fecha(valor) {
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return "Fecha no disponible";

  return d.toLocaleString("es-BO", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function AdminVentas({ productos = [] }) {
  const router = useRouter();

  const [cliente, setCliente] = useState("");
  const [telefono, setTelefono] = useState("");
  const [buscar, setBuscar] = useState("");
  const [productoId, setProductoId] = useState("");
  const [cantidad, setCantidad] = useState("1");
  const [items, setItems] = useState([]);

  const [guardando, setGuardando] = useState(false);
  const [solicitudPendiente, setSolicitudPendiente] = useState(false);
  const [restaurandoSolicitud, setRestaurandoSolicitud] = useState(true);

  // Evita doble envío y conserva la clave para reintentos.
  const envioEnCurso = useRef(false);
  const requestIdRef = useRef(null);
  const [error, setError] = useState("");
  const [confirmacion, setConfirmacion] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PENDING_SALE_KEY);
      if (!raw) return;

      const guardada = JSON.parse(raw);

      if (!solicitudPendienteValida(guardada)) {
        localStorage.removeItem(PENDING_SALE_KEY);
        return;
      }

      requestIdRef.current = guardada.request_id;

      setCliente(guardada.customer_name);
      setTelefono(guardada.customer_phone);
      setItems(guardada.items.map((item) => ({
        product_id: Number(item.product_id),
        quantity: Number(item.quantity),
      })));

      setSolicitudPendiente(true);

    } catch {
      try {
        localStorage.removeItem(PENDING_SALE_KEY);
      } catch {}
    } finally {
      setRestaurandoSolicitud(false);
    }
  }, []);

  const [ventas, setVentas] = useState([]);
  const [cargandoHistorial, setCargandoHistorial] = useState(true);
  const [errorHistorial, setErrorHistorial] = useState("");

  const bloqueado =
    guardando || solicitudPendiente || restaurandoSolicitud;

  const disponibles = productos.filter(
    (p) => Number(p.stock) > 0
  );

  const encontrados = disponibles.filter((p) => {
    const texto = `${p.name} ${p.brand || ""}`.toLowerCase();
    return texto.includes(buscar.toLowerCase());
  }).slice(0, 60);

  const seleccionado = productos.find(
    (p) => String(p.id) === productoId
  );

  const detalleItems = items.map((item) => ({
    ...item,
    producto: productos.find(
      (p) => Number(p.id) === item.product_id
    ),
  })).filter((item) => item.producto);

  const total = detalleItems.reduce(
    (suma, item) =>
      suma + precioVenta(item.producto) * item.quantity,
    0
  );

  const cargarHistorial = useCallback(async () => {
    setCargandoHistorial(true);
    setErrorHistorial("");

    try {
      const r = await fetch("/api/admin/ventas", {
        cache: "no-store",
      });

      const data = await r.json().catch(() => ({}));

      if (!r.ok) {
        throw new Error(data.error || "No se pudo cargar el historial.");
      }

      setVentas(Array.isArray(data.ventas) ? data.ventas : []);
    } catch (e) {
      setErrorHistorial(e.message);
    } finally {
      setCargandoHistorial(false);
    }
  }, []);

  useEffect(() => {
    cargarHistorial();
  }, [cargarHistorial]);

  function agregarProducto() {
    setError("");
    setConfirmacion(null);

    if (!seleccionado) {
      setError("Selecciona un producto.");
      return;
    }

    const q = Number(cantidad);
    const stock = Number(seleccionado.stock);

    if (!Number.isInteger(q) || q < 1) {
      setError("Introduce una cantidad válida.");
      return;
    }

    const existente = items.find(
      (i) => i.product_id === Number(seleccionado.id)
    );

    if ((existente?.quantity || 0) + q > stock) {
      setError(`Stock disponible: ${stock} unidades.`);
      return;
    }

    if (existente) {
      setItems((prev) =>
        prev.map((i) =>
          i.product_id === Number(seleccionado.id)
            ? { ...i, quantity: i.quantity + q }
            : i
        )
      );
    } else {
      setItems((prev) => [
        ...prev,
        {
          product_id: Number(seleccionado.id),
          quantity: q,
        },
      ]);
    }

    setProductoId("");
    setCantidad("1");
    setBuscar("");
  }

  function cambiarCantidad(id, nueva) {
    const p = productos.find((x) => Number(x.id) === id);
    if (!p) return;

    const q = Number(nueva);

    if (!Number.isInteger(q) || q < 1 || q > Number(p.stock)) {
      return;
    }

    setItems((prev) =>
      prev.map((i) =>
        i.product_id === id
          ? { ...i, quantity: q }
          : i
      )
    );
  }

  function quitarProducto(id) {
    setItems((prev) =>
      prev.filter((i) => i.product_id !== id)
    );
  }

  async function registrar(e) {
    e.preventDefault();

    if (restaurandoSolicitud) return;

    if (envioEnCurso.current) return;

    setError("");
    setConfirmacion(null);

    if (!items.length) {
      setError("Agrega al menos un producto.");
      return;
    }

    if (!window.confirm(
      `¿Confirmas esta venta por ${precio(total)}? Se descontará el inventario.`
    )) {
      return;
    }

    const requestId =
      requestIdRef.current || crypto.randomUUID();

    requestIdRef.current = requestId;

    const solicitud = {
      request_id: requestId,
      customer_name: cliente.trim(),
      customer_phone: telefono.trim(),
      items: items.map(({ product_id, quantity }) => ({
        product_id,
        quantity,
      })),
    };

    try {
      localStorage.setItem(
        PENDING_SALE_KEY,
        JSON.stringify(solicitud)
      );
    } catch {
      requestIdRef.current = null;
      setError(
        "No se pudo guardar la solicitud en este navegador. La venta no fue enviada."
      );
      return;
    }

    envioEnCurso.current = true;
    setSolicitudPendiente(true);
    setGuardando(true);

    try {
      const r = await fetch("/api/admin/ventas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(solicitud),
      });

      const data = await r.json().catch(() => ({}));

      if (!r.ok) {
        // Estos errores indican que la venta no fue creada.
        if ([400, 409].includes(r.status)) {
          requestIdRef.current = null;
          setSolicitudPendiente(false);

          try {
            localStorage.removeItem(PENDING_SALE_KEY);
          } catch {}
        }

        throw new Error(
          data.error || "No se pudo registrar la venta."
        );
      }

      if (!data?.venta?.id) {
        throw new Error(
          "No se recibió la confirmación de la venta. Reintenta sin modificar el pedido."
        );
      }

      try {
        localStorage.removeItem(PENDING_SALE_KEY);
      } catch {}

      requestIdRef.current = null;
      setSolicitudPendiente(false);

      setConfirmacion(data.venta);
      setCliente("");
      setTelefono("");
      setItems([]);

      await cargarHistorial();
      router.refresh();

    } catch (e) {
      setError(e.message);

      // Conservar la misma clave si el resultado es incierto.
      if (requestIdRef.current) {
        setSolicitudPendiente(true);
      }

      router.refresh();

    } finally {
      envioEnCurso.current = false;
      setGuardando(false);
    }
  }

  return (
    <section className="space-y-6">

      <div>
        <h2 className="text-xl font-extrabold">
          Gestión de ventas
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Registra operaciones comerciales y consulta las ventas confirmadas.
        </p>
      </div>

      {confirmacion && (
        <div className="rounded-xl border border-emerald-800 bg-emerald-950/40 p-4">
          <p className="font-bold text-emerald-400">
            {confirmacion.replayed
              ? "Solicitud repetida: se recuperó la venta original."
              : "Venta registrada correctamente."}
          </p>
          <p className="mt-1 text-sm text-slate-300">
            Venta #{confirmacion.id} · Total: {precio(confirmacion.total)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            El inventario se actualizó correctamente.
          </p>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-800 bg-red-950/40 p-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={registrar} className={panel + " space-y-5"}>

        <div>
          <h3 className="text-lg font-bold">
            Registrar nueva venta
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Selecciona los productos y sus cantidades.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs text-slate-400">
            Cliente (opcional)
            <input
              className={input + " mt-1"}
              value={cliente}
              disabled={bloqueado}
              onChange={(e) => setCliente(e.target.value)}
              maxLength={120}
              placeholder="Nombre del cliente"
            />
          </label>

          <label className="block text-xs text-slate-400">
            Teléfono (opcional)
            <input
              className={input + " mt-1"}
              value={telefono}
              disabled={bloqueado}
              onChange={(e) => setTelefono(e.target.value)}
              maxLength={30}
              inputMode="tel"
              placeholder="Número de contacto"
            />
          </label>
        </div>

        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3">

          <h4 className="text-sm font-bold">
            Agregar productos
          </h4>

          <label className="block text-xs text-slate-400">
            Buscar producto
            <input
              className={input + " mt-1"}
              value={buscar}
              disabled={bloqueado}
              onChange={(e) => {
                setBuscar(e.target.value);
                setProductoId("");
              }}
              placeholder="Nombre o marca..."
            />
          </label>

          <label className="block text-xs text-slate-400">
            Producto disponible
            <select
              className={input + " mt-1"}
              value={productoId}
              disabled={bloqueado}
              onChange={(e) => setProductoId(e.target.value)}
            >
              <option value="">Seleccionar producto</option>
              {encontrados.map((p) => (
                <option key={p.id} value={String(p.id)}>
                  {p.name} · Stock: {p.stock} · {precio(precioVenta(p))}
                </option>
              ))}
            </select>
          </label>

          {disponibles.length === 0 && (
            <p className="text-xs text-amber-400">
              No hay productos con existencias disponibles.
            </p>
          )}

          {seleccionado && (
            <div className="rounded-lg bg-slate-900 p-3 text-xs">
              <p className="font-bold text-white">
                {seleccionado.name}
              </p>
              <p className="mt-1 text-slate-400">
                Precio: {precio(precioVenta(seleccionado))}
                {" · "}
                Stock: {seleccionado.stock}
              </p>
            </div>
          )}

          <div className="flex items-end gap-3">
            <label className="flex-1 text-xs text-slate-400">
              Cantidad
              <input
                className={input + " mt-1"}
                type="number"
                min="1"
                max={seleccionado?.stock || 1}
                value={cantidad}
                disabled={bloqueado}
                onChange={(e) => setCantidad(e.target.value)}
              />
            </label>

            <button
              type="button"
              onClick={agregarProducto}
              disabled={!seleccionado || bloqueado}
              className="rounded-xl bg-[#087BFF] px-5 py-3 text-sm font-bold text-white disabled:opacity-40"
            >
              + Agregar
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-bold">
            Productos de la venta ({items.length})
          </h4>

          {detalleItems.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-700 p-5 text-center text-sm text-slate-500">
              Todavía no agregaste productos.
            </p>
          ) : (
            detalleItems.map(({ product_id, quantity, producto }) => (
              <div
                key={product_id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">
                    {producto.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {precio(precioVenta(producto))} por unidad
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => cambiarCantidad(product_id, quantity - 1)}
                    disabled={bloqueado || quantity <= 1}
                    className="h-8 w-8 rounded-lg border border-slate-700 disabled:opacity-30"
                  >
                    −
                  </button>

                  <span className="min-w-6 text-center text-sm font-bold">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() => cambiarCantidad(product_id, quantity + 1)}
                    disabled={bloqueado || quantity >= Number(producto.stock)}
                    className="h-8 w-8 rounded-lg border border-slate-700 disabled:opacity-30"
                  >
                    +
                  </button>

                  <button
                    type="button"
                    onClick={() => quitarProducto(product_id)}
                    disabled={bloqueado}
                    className="ml-2 text-xs font-bold text-red-400"
                  >
                    Quitar
                  </button>
                </div>

                <p className="w-full text-right text-sm font-bold text-cyan-400 sm:w-auto">
                  {precio(precioVenta(producto) * quantity)}
                </p>
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-700 pt-4">
          <span className="text-sm font-semibold text-slate-400">
            Total de la venta
          </span>
          <span className="text-2xl font-black text-white">
            {precio(total)}
          </span>
        </div>

        <button
          type="submit"
          disabled={guardando || restaurandoSolicitud || items.length === 0}
          className="w-full rounded-xl bg-emerald-600 py-3.5 text-sm font-extrabold text-white transition hover:bg-emerald-700 disabled:opacity-40"
        >
          {guardando ? "Registrando venta..." : solicitudPendiente ? "Reintentar la misma venta" : "Confirmar y registrar venta"}
        </button>

        {solicitudPendiente && (
          <p className="rounded-lg bg-amber-950/40 p-3 text-xs text-amber-300">
            La confirmación está pendiente. Reintenta la misma venta sin modificar sus datos para evitar duplicaciones.
          </p>
        )}

        <p className="text-xs leading-relaxed text-slate-500">
          Al confirmar, el sistema registra la venta, actualiza las unidades vendidas y descuenta el inventario. Las solicitudes recibidas por WhatsApp no descuentan existencias automáticamente.
        </p>

      </form>

      <section className={panel}>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold">
              Historial de ventas
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Últimas 50 operaciones registradas.
            </p>
          </div>

          <button
            type="button"
            onClick={cargarHistorial}
            disabled={cargandoHistorial}
            className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold disabled:opacity-40"
          >
            {cargandoHistorial ? "Actualizando..." : "Actualizar"}
          </button>
        </div>

        {errorHistorial && (
          <p className="mt-4 rounded-lg bg-red-950/40 p-3 text-sm text-red-300">
            {errorHistorial}
          </p>
        )}

        {cargandoHistorial ? (
          <p className="py-8 text-center text-sm text-slate-400">
            Cargando historial...
          </p>
        ) : ventas.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Todavía no hay ventas registradas.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {ventas.map((v) => {
              const lineas = Array.isArray(v.items) ? v.items : [];

              return (
                <article
                  key={v.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/50 p-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold">
                        Venta #{v.id}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {fecha(v.created_at)}
                      </p>
                      <p className="mt-1 text-xs text-slate-300">
                        {v.customer_name || "Venta de mostrador"}
                      </p>
                      {v.customer_phone && (
                        <p className="text-xs text-slate-400">
                          {v.customer_phone}
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="text-base font-extrabold text-emerald-400">
                        {precio(v.total)}
                      </p>
                      <span className="text-[10px] font-semibold text-emerald-500">
                        Registrada
                      </span>
                    </div>
                  </div>

                  <details className="mt-3 border-t border-slate-800 pt-3">
                    <summary className="cursor-pointer text-xs font-semibold text-cyan-400">
                      Ver detalle ({lineas.length} productos)
                    </summary>

                    <div className="mt-3 space-y-2">
                      {lineas.map((item, index) => (
                        <div
                          key={index}
                          className="flex justify-between gap-3 text-xs"
                        >
                          <span className="text-slate-300">
                            {item.quantity} × {item.product_name}
                          </span>
                          <span className="shrink-0 text-slate-400">
                            {precio(item.subtotal)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </details>
                </article>
              );
            })}
          </div>
        )}

      </section>

    </section>
  );
}
