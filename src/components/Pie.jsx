import Link from "next/link";
import { obtenerConfig } from "@/lib/queries";
import { waLink } from "@/lib/format";

const REDES = [
  ["facebook", "Facebook"],
  ["instagram", "Instagram"],
  ["tiktok", "TikTok"],
];

export default async function Pie() {
  let c = {
    whatsapp: "",
    direccion: "",
    facebook: "",
    instagram: "",
    tiktok: "",
  };

  try {
    c = { ...c, ...(await obtenerConfig()) };
  } catch {}

  const redes = REDES.filter(([k]) =>
    /^https?:\/\//i.test(c[k] || "")
  );

  return (
    <footer className="mt-16 border-t border-cyan-400/15 bg-[#06111F] px-5 pb-8 pt-12 text-slate-300 sm:px-8">

      <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 lg:grid-cols-3">

        {/* MARCA */}
        <div>
          <img
            src="/images/vanaheim_logo_original_transparente.png"
            alt="VANAHEIM Import & Export S.R.L."
            className="h-28 w-28 object-contain"
          />

          <p className="mt-3 max-w-xs text-sm leading-6 text-slate-400">
            Tecnología que conecta tu futuro. Portátiles, monitores y
            accesorios para acompañarte en cada proyecto.
          </p>
        </div>

        {/* NAVEGACIÓN */}
        <div>
          <h3 className="font-bold text-white">
            Explora VANAHEIM
          </h3>

          <div className="mt-4 flex flex-col gap-3 text-sm text-slate-400">
            <Link href="/" className="transition hover:text-cyan-400">
              Inicio
            </Link>

            <Link href="/catalogo" className="transition hover:text-cyan-400">
              Catálogo
            </Link>

            <Link href="/comparar" className="transition hover:text-cyan-400">
              Comparar productos
            </Link>

            <Link href="/carrito" className="transition hover:text-cyan-400">
              Mi carrito
            </Link>
          </div>
        </div>

        {/* CONTACTO */}
        <div>
          <h3 className="font-bold text-white">
            Contáctanos
          </h3>

          {c.direccion && (
            <p className="mt-4 text-sm text-slate-400">
              {c.direccion}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {c.whatsapp && (
              <a
                href={waLink("Hola, quiero más información sobre VANAHEIM.", c.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-emerald-700/60 px-4 py-2 text-xs font-semibold text-emerald-400 transition hover:bg-emerald-900/20"
              >
                WhatsApp
              </a>
            )}

            {redes.map(([k, nombre]) => (
              <a
                key={k}
                href={c[k]}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-slate-700 px-4 py-2 text-xs transition hover:border-cyan-400 hover:text-cyan-400"
              >
                {nombre}
              </a>
            ))}
          </div>
        </div>

      </div>

      <div className="mx-auto mt-12 max-w-7xl border-t border-white/10 pt-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} VANAHEIM Import & Export S.R.L.
        Todos los derechos reservados.
      </div>

    </footer>
  );
}
