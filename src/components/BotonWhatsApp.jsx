import { FaWhatsapp } from "react-icons/fa";

import { obtenerConfig } from "@/lib/queries";
import { waLink } from "@/lib/format";

export default async function BotonWhatsApp() {
  let whatsapp = "";

  try {
    const config = await obtenerConfig();
    whatsapp = config.whatsapp || "";
  } catch {}

  if (!whatsapp) return null;

  return (
    <a
      href={waLink("Hola, quiero información sobre VANAHEIM.", whatsapp)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom,0px))] right-4 z-[55] flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xl shadow-emerald-900/30 transition hover:scale-105 hover:bg-emerald-400 active:scale-95 xl:bottom-6 xl:right-6"
    >
      <FaWhatsapp size={30} />
    </a>
  );
}
