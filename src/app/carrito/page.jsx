import Link from "next/link";

import {
  FiChevronRight,
  FiShoppingBag,
} from "react-icons/fi";

import { PedidoCarrito } from "@/components/Carrito";
import { obtenerConfig } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Mi carrito | Vanaheim Tech",
  description: "Revisa tus productos seleccionados y solicita tu pedido por WhatsApp.",
};

export default async function Carrito() {
  let cfg = { whatsapp: "" };
  try {
    cfg = await obtenerConfig();
  } catch {}

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">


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

      </div>

    </main>
  );
}
