import Link from "next/link";
import { FiShoppingBag, FiArrowRight } from "react-icons/fi";
import { ContadorCarrito } from "./Carrito";

export default function Cabecera() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
            <FiShoppingBag size={21} />
          </span>
          <span className="text-xl font-black tracking-tight text-slate-900">
            VANAHEIM<span className="text-blue-600">.</span>
            <span className="ml-1 text-xs font-semibold tracking-widest text-slate-400">TECH</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <Link href="/" className="text-sm font-semibold text-slate-700 transition hover:text-blue-600">
            Inicio
          </Link>
          <Link href="/catalogo" className="text-sm font-semibold text-slate-700 transition hover:text-blue-600">
            Catálogo
          </Link>
          <Link href="/catalogo?categoria=Port%C3%A1tiles" className="text-sm font-semibold text-slate-700 transition hover:text-blue-600">
            Portátiles
          </Link>
          <Link href="/catalogo?categoria=Monitores" className="text-sm font-semibold text-slate-700 transition hover:text-blue-600">
            Monitores
          </Link>
          <Link href="/catalogo?categoria=Accesorios" className="text-sm font-semibold text-slate-700 transition hover:text-blue-600">
            Accesorios
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/catalogo" className="hidden items-center gap-2 rounded-full bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-600 sm:flex">
            Explorar <FiArrowRight />
          </Link>
          <ContadorCarrito />
        </div>
      </div>

      <div className="flex items-center justify-center gap-6 border-t border-slate-100 py-2.5 md:hidden">
        <Link href="/" className="text-xs font-semibold text-slate-600">Inicio</Link>
        <Link href="/catalogo" className="text-xs font-semibold text-slate-600">Catálogo</Link>
        <Link href="/catalogo?categoria=Port%C3%A1tiles" className="text-xs font-semibold text-slate-600">Portátiles</Link>
        <Link href="/catalogo?categoria=Monitores" className="text-xs font-semibold text-slate-600">Monitores</Link>
      </div>
    </header>
  );
}
