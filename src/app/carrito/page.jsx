import Link from "next/link";

import {
  FiChevronRight,
  FiShoppingBag,
  FiShield,
  FiMessageCircle,
  FiCheckCircle,
} from "react-icons/fi";

import Cabecera from "@/components/Cabecera";
import { PedidoCarrito } from "@/components/Carrito";
import { obtenerConfig } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Mi carrito | Vanaheim Tech",
  description: "Revisa tus productos seleccionados y solicita tu pedido por WhatsApp.",
};

export default async function Carrito() {
  const cfg = await obtenerConfig();

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">

      <Cabecera />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* NAVEGACIÓN */}

        <nav className="mb-7 flex items-center gap-2 text-xs text-slate-400">
          <Link href="/" className="transition hover:text-blue-600">
            Inicio
          </Link>

          <FiChevronRight />

          <Link href="/catalogo" className="transition hover:text-blue-600">
            Catálogo
          </Link>

          <FiChevronRight />

          <span className="font-semibold text-slate-700">
            Mi carrito
          </span>
        </nav>

        {/* ENCABEZADO */}

        <section className="mb-8">
          <div className="flex items-center gap-3">

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
              <FiShoppingBag size={23} />
            </div>

            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                Mi carrito
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Revisa tu selección antes de solicitar tu pedido.
              </p>
            </div>

          </div>
        </section>

        {/* CONTENIDO */}

        <PedidoCarrito numero={cfg.whatsapp} />

        {/* INFORMACIÓN */}

        <section className="mt-10 grid gap-4 border-t border-slate-200 pt-7 sm:grid-cols-3">

          <div className="flex items-start gap-3">
            <FiShield className="mt-0.5 shrink-0 text-blue-600" size={20} />

            <div>
              <h2 className="text-xs font-bold text-slate-800">
                Productos con garantía
              </h2>

              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Consulta las condiciones de garantía de cada producto.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <FiMessageCircle className="mt-0.5 shrink-0 text-blue-600" size={20} />

            <div>
              <h2 className="text-xs font-bold text-slate-800">
                Atención personalizada
              </h2>

              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Gestiona tu solicitud directamente con nuestro equipo por WhatsApp.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <FiCheckCircle className="mt-0.5 shrink-0 text-blue-600" size={20} />

            <div>
              <h2 className="text-xs font-bold text-slate-800">
                Disponibilidad confirmada
              </h2>

              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Los precios y existencias se verifican al gestionar tu pedido.
              </p>
            </div>
          </div>

        </section>

        {/* VOLVER */}

        <div className="mt-8">
          <Link
            href="/catalogo"
            className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 transition hover:text-blue-800"
          >
            ← Seguir explorando productos
          </Link>
        </div>

      </div>

    </main>
  );
}
