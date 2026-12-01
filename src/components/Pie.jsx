import { obtenerConfig } from "@/lib/queries";
import { waLink } from "@/lib/format";

const REDES = [["facebook", "Facebook"], ["instagram", "Instagram"], ["tiktok", "TikTok"]];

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
    <footer className="mt-8 bg-slate-950 border-t border-slate-800 px-4 py-6 pb-24 text-sm text-slate-400 space-y-2">
      <p className="text-lg font-extrabold text-slate-100">Vanaheim<span className="text-sky-400"> Tech</span></p>
      <p>Portátiles, monitores y accesorios con garantía.</p>
      {c.direccion && <p>{c.direccion}</p>}
      <div className="flex flex-wrap gap-3">
        {c.whatsapp && (
          <a href={waLink("Hola, quiero más información", c.whatsapp)} target="_blank" rel="noopener noreferrer" className="rounded-full border border-green-700 px-3 py-1 text-green-400">
            WhatsApp
          </a>
        )}
        {redes.map(([k, nombre]) => (
          <a key={k} href={c[k]} target="_blank" rel="noopener noreferrer" className="rounded-full border border-sky-800 px-3 py-1 text-sky-400">
            {nombre}
          </a>
        ))}
      </div>
      <p className="pt-2 text-xs text-slate-600">© {new Date().getFullYear()} Vanaheim Tech. Todos los derechos reservados.</p>
    </footer>
  );
}
