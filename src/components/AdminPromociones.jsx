"use client";

import { useCallback, useEffect, useState } from "react";
import { precio } from "@/lib/format";

const input =
  "w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30";

const panel =
  "rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-900/60 p-4 shadow-lg shadow-black/20";

function fechaLocal(date = new Date()) {
  const d = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );
  return d.toISOString().slice(0, 16);
}

function fechaTexto(value) {
  if (!value) return "No disponible";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;

  return d.toLocaleString("es-BO", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function nuevoFormulario() {
  return {
    name: "",
    description: "",
    discount_type: "percentage",
    discount_value: "",
    scope: "all",
    starts_at: fechaLocal(),
    ends_at: fechaLocal(
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    ),
    is_active: true,
    priority: 0,
    targets: [],
  };
}

const ESTADOS = {
  vigente: {
    nombre: "Vigente",
    clase: "bg-emerald-500/15 text-emerald-400",
  },
  programada: {
    nombre: "Programada",
    clase: "bg-blue-500/15 text-cyan-400",
  },
  finalizada: {
    nombre: "Finalizada",
    clase: "bg-slate-700 text-slate-300",
  },
  inactiva: {
    nombre: "Inactiva",
    clase: "bg-red-500/15 text-red-400",
  },
};

export default function AdminPromociones({
  productos = [],
  categorias = [],
}) {
  const [promociones, setPromociones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [form, setForm] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [accionId, setAccionId] = useState(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");

    try {
      const r = await fetch("/api/admin/promociones", {
        cache: "no-store",
      });

      const data = await r.json().catch(() => ({}));

      if (!r.ok) {
        throw new Error(
          data.error || "No se pudieron cargar las promociones."
        );
      }

      setPromociones(
        Array.isArray(data.promociones) ? data.promociones : []
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const vigentes = promociones.filter(
    (p) => p.status === "vigente"
  ).length;

  const programadas = promociones.filter(
    (p) => p.status === "programada"
  ).length;

  function nueva() {
    setError("");
    setMensaje("");
    setBusqueda("");
    setForm(nuevoFormulario());
  }

  function editar(p) {
    setError("");
    setMensaje("");
    setBusqueda("");

    setForm({
      id: p.id,
      name: p.name || "",
      description: p.description || "",
      discount_type: p.discount_type,
      discount_value: String(p.discount_value),
      scope: p.scope,
      starts_at: p.starts_at_local || fechaLocal(new Date(p.starts_at)),
      ends_at: p.ends_at_local || fechaLocal(new Date(p.ends_at)),
      is_active: p.is_active,
      priority: p.priority ?? 0,
      targets: Array.isArray(p.targets)
        ? p.targets.map((t) => ({
            product_id:
              t.product_id == null ? null : Number(t.product_id),
            category: t.category ?? null,
          }))
        : [],
    });
  }

  function cambiarCampo(campo, valor) {
    setForm((prev) => ({
      ...prev,
      [campo]: valor,
    }));
  }

  function cambiarAlcance(scope) {
    setForm((prev) => ({
      ...prev,
      scope,
      targets: [],
    }));
  }

  function alternarCategoria(category) {
    setForm((prev) => {
      const existe = prev.targets.some(
        (t) => t.category === category
      );

      return {
        ...prev,
        targets: existe
          ? prev.targets.filter(
              (t) => t.category !== category
            )
          : [
              ...prev.targets,
              { product_id: null, category },
            ],
      };
    });
  }

  function alternarProducto(id) {
    setForm((prev) => {
      const existe = prev.targets.some(
        (t) => Number(t.product_id) === Number(id)
      );

      return {
        ...prev,
        targets: existe
          ? prev.targets.filter(
              (t) => Number(t.product_id) !== Number(id)
            )
          : [
              ...prev.targets,
              {
                product_id: Number(id),
                category: null,
              },
            ],
      };
    });
  }

  async function guardar(e) {
    e.preventDefault();
    setError("");
    setMensaje("");

    if (
      new Date(form.ends_at).getTime() <=
      new Date(form.starts_at).getTime()
    ) {
      setError("La fecha final debe ser posterior a la inicial.");
      return;
    }

    if (
      form.discount_type === "percentage" &&
      Number(form.discount_value) > 100
    ) {
      setError("El descuento no puede superar el 100%.");
      return;
    }

    if (
      form.scope !== "all" &&
      form.targets.length === 0
    ) {
      setError("Selecciona al menos un objetivo.");
      return;
    }

    const payload = {
      ...form,
      name: form.name.trim(),
      description: form.description.trim(),
      discount_value: Number(form.discount_value),
      priority: Number(form.priority),
      targets: form.scope === "all" ? [] : form.targets,
    };

    setGuardando(true);

    try {
      const r = await fetch(
        form.id
          ? `/api/admin/promociones/${form.id}`
          : "/api/admin/promociones",
        {
          method: form.id ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await r.json().catch(() => ({}));

      if (!r.ok) {
        throw new Error(
          data.error || "No se pudo guardar la promoción."
        );
      }

      setForm(null);
      setMensaje(
        form.id
          ? "Promoción actualizada correctamente."
          : "Promoción creada correctamente."
      );

      await cargar();
    } catch (e) {
      setError(e.message);
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarEstado(p) {
    setError("");
    setMensaje("");
    setAccionId(p.id);

    try {
      const r = await fetch(
        `/api/admin/promociones/${p.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            is_active: !p.is_active,
          }),
        }
      );

      const data = await r.json().catch(() => ({}));

      if (!r.ok) {
        throw new Error(
          data.error || "No se pudo cambiar el estado."
        );
      }

      await cargar();
    } catch (e) {
      setError(e.message);
    } finally {
      setAccionId(null);
    }
  }

  const productosFiltrados = productos.filter((p) =>
    `${p.name} ${p.brand || ""}`
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  );

  function objetivoTexto(p) {
    if (p.scope === "all") return "Toda la tienda";

    if (p.scope === "category") {
      return (p.targets || [])
        .map((t) => t.category)
        .filter(Boolean)
        .join(", ");
    }

    return (p.targets || [])
      .map((t) => t.product_name || `Producto #${t.product_id}`)
      .filter(Boolean)
      .join(", ");
  }

  function descuentoTexto(p) {
    return p.discount_type === "percentage"
      ? `${Number(p.discount_value)}% de descuento`
      : `${precio(p.discount_value)} de descuento`;
  }

  return (
    <section className="space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-white">
            Gestión de promociones
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Administra descuentos y campañas comerciales.
          </p>
        </div>

        {!form && (
          <button
            type="button"
            onClick={nueva}
            className="rounded-xl bg-[#087BFF] px-4 py-3 text-sm font-bold text-white hover:bg-blue-500"
          >
            + Nueva promoción
          </button>
        )}
      </header>

      {!form && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

          <div className={panel}>
            <p className="text-xs text-slate-400">
              Total registradas
            </p>
            <p className="mt-2 text-3xl font-black text-white">
              {promociones.length}
            </p>
          </div>

          <div className={panel}>
            <p className="text-xs text-slate-400">
              Vigentes
            </p>
            <p className="mt-2 text-3xl font-black text-emerald-400">
              {vigentes}
            </p>
          </div>

          <div className={panel + " col-span-2 sm:col-span-1"}>
            <p className="text-xs text-slate-400">
              Programadas
            </p>
            <p className="mt-2 text-3xl font-black text-cyan-400">
              {programadas}
            </p>
          </div>

        </div>
      )}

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

      {form ? (
        <form onSubmit={guardar} className={panel + " space-y-5"}>

          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-white">
                {form.id ? "Editar promoción" : "Nueva promoción"}
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Configura las condiciones del descuento.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setForm(null)}
              className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold"
            >
              Cerrar
            </button>
          </div>

          <label className="block text-xs text-slate-400">
            Nombre de la promoción
            <input
              className={input + " mt-1"}
              value={form.name}
              onChange={(e) =>
                cambiarCampo("name", e.target.value)
              }
              minLength={2}
              maxLength={120}
              required
              placeholder="Ej. Descuento de temporada"
            />
          </label>

          <label className="block text-xs text-slate-400">
            Descripción
            <textarea
              className={input + " mt-1"}
              rows={3}
              maxLength={500}
              value={form.description}
              onChange={(e) =>
                cambiarCampo("description", e.target.value)
              }
              placeholder="Detalles de la promoción..."
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">

            <label className="block text-xs text-slate-400">
              Tipo de descuento
              <select
                className={input + " mt-1"}
                value={form.discount_type}
                onChange={(e) =>
                  cambiarCampo("discount_type", e.target.value)
                }
              >
                <option value="percentage">Porcentaje (%)</option>
                <option value="fixed">Importe fijo (Bs)</option>
              </select>
            </label>

            <label className="block text-xs text-slate-400">
              Valor del descuento
              <input
                className={input + " mt-1"}
                type="number"
                min="0.01"
                max={
                  form.discount_type === "percentage"
                    ? "100"
                    : undefined
                }
                step="any"
                required
                value={form.discount_value}
                onChange={(e) =>
                  cambiarCampo("discount_value", e.target.value)
                }
                placeholder={
                  form.discount_type === "percentage"
                    ? "Ej. 15"
                    : "Ej. 100"
                }
              />
            </label>

          </div>

          <label className="block text-xs text-slate-400">
            Aplicar promoción a
            <select
              className={input + " mt-1"}
              value={form.scope}
              onChange={(e) => cambiarAlcance(e.target.value)}
            >
              <option value="all">Toda la tienda</option>
              <option value="category">Categorías específicas</option>
              <option value="product">Productos específicos</option>
            </select>
          </label>

          {form.scope === "category" && (
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <p className="mb-3 text-sm font-bold text-white">
                Seleccionar categorías
              </p>

              <div className="space-y-3">
                {categorias.map((c) => (
                  <label
                    key={c}
                    className="flex items-center gap-3 text-sm text-slate-300"
                  >
                    <input
                      type="checkbox"
                      checked={form.targets.some(
                        (t) => t.category === c
                      )}
                      onChange={() => alternarCategoria(c)}
                      className="h-4 w-4 accent-blue-600"
                    />
                    {c}
                  </label>
                ))}
              </div>
            </div>
          )}

          {form.scope === "product" && (
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">

              <p className="text-sm font-bold text-white">
                Seleccionar productos
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Seleccionados: {form.targets.length}
              </p>

              <input
                className={input + " mt-3"}
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por nombre o marca..."
              />

              <div className="mt-3 max-h-64 space-y-3 overflow-y-auto">
                {productosFiltrados.map((p) => (
                  <label
                    key={p.id}
                    className="flex items-center gap-3 border-b border-slate-800 pb-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={form.targets.some(
                        (t) =>
                          Number(t.product_id) === Number(p.id)
                      )}
                      onChange={() => alternarProducto(p.id)}
                      className="h-4 w-4 accent-blue-600"
                    />

                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-white">
                        {p.name}
                      </span>
                      <span className="text-xs text-slate-500">
                        {p.brand || p.category} · {precio(p.price)}
                      </span>
                    </span>
                  </label>
                ))}

                {productosFiltrados.length === 0 && (
                  <p className="py-4 text-center text-xs text-slate-500">
                    No se encontraron productos.
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">

            <label className="block text-xs text-slate-400">
              Fecha y hora de inicio
              <input
                className={input + " mt-1"}
                type="datetime-local"
                required
                value={form.starts_at}
                onChange={(e) =>
                  cambiarCampo("starts_at", e.target.value)
                }
              />
            </label>

            <label className="block text-xs text-slate-400">
              Fecha y hora de finalización
              <input
                className={input + " mt-1"}
                type="datetime-local"
                required
                value={form.ends_at}
                onChange={(e) =>
                  cambiarCampo("ends_at", e.target.value)
                }
              />
            </label>

          </div>

          <label className="block text-xs text-slate-400">
            Prioridad
            <input
              className={input + " mt-1"}
              type="number"
              step="1"
              min="-10000"
              max="10000"
              value={form.priority}
              onChange={(e) =>
                cambiarCampo("priority", e.target.value)
              }
            />
            <span className="mt-1 block text-[10px] text-slate-500">
              Las prioridades mayores tienen preferencia entre promociones aplicables.
            </span>
          </label>

          <label className="flex items-center gap-3 rounded-xl border border-slate-800 p-3 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) =>
                cambiarCampo("is_active", e.target.checked)
              }
              className="h-4 w-4 accent-blue-600"
            />
            Activar esta promoción
          </label>

          <div className="flex gap-3 border-t border-slate-800 pt-4">

            <button
              type="button"
              onClick={() => setForm(null)}
              className="flex-1 rounded-xl border border-slate-700 py-3 text-sm font-bold text-slate-300"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={guardando}
              className="flex-1 rounded-xl bg-[#087BFF] py-3 text-sm font-bold text-white hover:bg-blue-500 disabled:opacity-40"
            >
              {guardando ? "Guardando..." : "Guardar promoción"}
            </button>

          </div>

        </form>
      ) : (

        <section className={panel}>

          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-white">
                Promociones registradas
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Consulta y administra tus campañas.
              </p>
            </div>

            <button
              type="button"
              onClick={cargar}
              disabled={cargando}
              className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold disabled:opacity-40"
            >
              {cargando ? "Cargando..." : "Actualizar"}
            </button>
          </div>

          {cargando ? (
            <p className="py-10 text-center text-sm text-slate-400">
              Cargando promociones...
            </p>
          ) : promociones.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-semibold text-slate-300">
                Todavía no hay promociones.
              </p>
              <p className="mt-2 text-xs text-slate-500">
                Crea tu primera campaña comercial.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-3">

              {promociones.map((p) => {
                const estado =
                  ESTADOS[p.status] || ESTADOS.inactiva;

                return (
                  <article
                    key={p.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                  >

                    <div className="flex flex-wrap items-start justify-between gap-3">

                      <div className="min-w-0 flex-1">

                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-bold text-white">
                            {p.name}
                          </h4>

                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${estado.clase}`}
                          >
                            {estado.nombre}
                          </span>
                        </div>

                        <p className="mt-2 text-lg font-black text-cyan-400">
                          {descuentoTexto(p)}
                        </p>

                        {p.description && (
                          <p className="mt-1 text-xs text-slate-400">
                            {p.description}
                          </p>
                        )}

                      </div>

                      <span className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-bold text-slate-300">
                        Prioridad {p.priority}
                      </span>

                    </div>

                    <div className="mt-4 space-y-2 border-t border-slate-800 pt-3 text-xs">

                      <p className="text-slate-300">
                        <span className="text-slate-500">Alcance: </span>
                        {objetivoTexto(p)}
                      </p>

                      <p className="text-slate-400">
                        Inicio: {fechaTexto(p.starts_at)}
                      </p>

                      <p className="text-slate-400">
                        Finaliza: {fechaTexto(p.ends_at)}
                      </p>

                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">

                      <button
                        type="button"
                        onClick={() => editar(p)}
                        className="flex-1 rounded-lg border border-slate-700 px-3 py-2.5 text-xs font-bold text-slate-300 hover:bg-slate-800"
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        onClick={() => cambiarEstado(p)}
                        disabled={accionId === p.id}
                        className={`flex-1 rounded-lg px-3 py-2.5 text-xs font-bold disabled:opacity-40 ${
                          p.is_active
                            ? "border border-red-900 text-red-400 hover:bg-red-950"
                            : "bg-emerald-700 text-white hover:bg-emerald-600"
                        }`}
                      >
                        {accionId === p.id
                          ? "Actualizando..."
                          : p.is_active
                            ? "Desactivar"
                            : "Activar"}
                      </button>

                    </div>

                  </article>
                );
              })}

            </div>
          )}

        </section>
      )}

    </section>
  );
}
