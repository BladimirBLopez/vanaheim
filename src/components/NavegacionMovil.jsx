"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiHome,
  FiGrid,
  FiShoppingBag,
} from "react-icons/fi";

import { useCarrito } from "./Carrito";

const enlaces = [
  { href: "/", label: "Inicio", Icon: FiHome },
  { href: "/catalogo", label: "Catálogo", Icon: FiGrid },
  { href: "/carrito", label: "Carrito", Icon: FiShoppingBag },
];

export default function NavegacionMovil() {
  const pathname = usePathname() || "/";
  const c = useCarrito();

  if (pathname.startsWith("/admin")) return null;

  const cantidad = c
    ? Object.values(c).reduce((total, q) => total + q, 0)
    : 0;

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-[60] grid grid-cols-3 border-t border-cyan-400/15 bg-[#06111F]/95 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(2,8,23,0.20)] backdrop-blur-xl xl:hidden"
    >
      {enlaces.map(({ href, label, Icon }) => {
        const activo = href === "/"
          ? pathname === "/"
          : pathname.startsWith(href) ||
              (href === "/catalogo" &&
               pathname.startsWith("/producto/"));

        return (
          <Link
            key={href}
            href={href}
            aria-current={activo ? "page" : undefined}
            className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[10px] font-bold transition ${
              activo
                ? "bg-cyan-400/10 text-cyan-300"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <span className="relative">
              <Icon size={21} strokeWidth={activo ? 2.5 : 2} />

              {href === "/carrito" && cantidad > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#087BFF] px-1 text-[9px] font-extrabold text-white">
                  {cantidad}
                </span>
              )}
            </span>

            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
