import Cabecera from "@/components/Cabecera";
import { PedidoCarrito } from "@/components/Carrito";
import { obtenerConfig } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "Carrito · Vanaheim Tech" };

export default async function Carrito() {
  const cfg = await obtenerConfig();
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 pb-20">
      <Cabecera />
      <h1 className="text-xl font-bold mb-3">Tu carrito</h1>
      <PedidoCarrito numero={cfg.whatsapp} />
    </main>
  );
}
