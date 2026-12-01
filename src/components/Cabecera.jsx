import Link from "next/link";
import { ContadorCarrito } from "./Carrito";
export default function Cabecera() {
  return (
    <header className="sticky top-0 z-30 -mx-4 -mt-4 mb-4 flex items-center justify-between border-b border-slate-800 bg-slate-950/90 px-4 py-3 backdrop-blur">
      <Link href="/" className="text-lg font-extrabold tracking-tight">Vanaheim<span className="text-sky-400"> Tech</span></Link>
      <nav className="flex gap-4">
        <Link href="/catalogo" className="text-sm text-sky-400">Catálogo</Link>
        <ContadorCarrito />
      </nav>
    </header>
  );
}
