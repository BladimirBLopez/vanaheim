import { haySesion } from "@/lib/session";
import { listarProductos, obtenerConfig } from "@/lib/queries";
import { CATEGORIAS } from "@/lib/schemas";
import AdminLogin from "@/components/AdminLogin";
import AdminPanel from "@/components/AdminPanel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin · Vanaheim", robots: { index: false } };

export default async function Admin() {
  const ok = await haySesion();
  const config = ok ? await obtenerConfig() : null;
  const productos = ok ? JSON.parse(JSON.stringify(await listarProductos({ orden: "nuevos" }))) : [];
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 pb-20">
      {ok ? <AdminPanel productos={productos} categorias={[...CATEGORIAS]} config={config} /> : <AdminLogin />}
    </main>
  );
}
