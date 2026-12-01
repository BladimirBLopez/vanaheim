import { obtenerConfig } from "@/lib/queries";
import { waLink } from "@/lib/format";

const REDES = [
  ["facebook", "Facebook"],
  ["instagram", "Instagram"],
  ["tiktok", "TikTok"],
];

export default async function Pie() {
  let c;
  try {
    c = await obtenerConfig();
  } catch {
    return null;
  }

  const redes = REDES.filter(([k]) => /^https?:\/\//i.test(c[k]));

  if (!c.whatsapp && !c.direccion && redes.length === 0) return null;

  return (
    <footer className="mt-16 bg-slate-950 px-5 pb-8 pt-12 text-slate-300 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <p className="text-2xl font-black tracking-tight text-white">
            VANAHEIM<span className="text-blue-500">.</span>
            <span className="ml-1 text-xs tracking-widest text-slate-400">TECH</span>
          </p>
          <p className="mt-4 max-w-xs text-sm leading-6 text-slate-400">
            Tecnología, rendimiento y soluciones para acompañarte en cada proyecto.
          </p>
        </div>

        <div>
          <h3 className="font-bold text-white">Explora</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm text-slate-400">
            <a href="/" className="transition hover:text-blue-400">Inicio</a>
            <a href="/catalogo" className="transition hover:text-blue-400">Catálogo</a>
            <a href="/carrito" className="transition hover:text-blue-400">Carrito</a>
          </div>
        </div>

        <div>
          <h3 className="font-bold text-white">Contáctanos</h3>
          {c.direccion && <p className="mt-4 text-sm text-slate-400">{c.direccion}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            {c.whatsapp && (
              <a href={waLink("Hola, quiero más información", c.whatsapp)} target="_blank" rel="noopener noreferrer" className="rounded-full border border-green-700/60 px-4 py-2 text-xs font-semibold text-green-400 transition hover:bg-green-900/20">
                WhatsApp
              </a>
            )}
            {redes.map(([k, nombre]) => (
              <a key={k} href={c[k]} target="_blank" rel="noopener noreferrer" className="rounded-full border border-slate-700 px-4 py-2 text-xs transition hover:border-blue-500 hover:text-blue-400">
                {nombre}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-7xl border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Vanaheim Tech. Todos los derechos reservados.
      </div>
    </footer>
  );
}
