import Link from "next/link";
export default function Cabecera() {
  return (
    <header className="flex items-center justify-between mb-4">
      <Link href="/" className="text-lg font-bold">Vanaheim Tech</Link>
      <nav className="flex gap-4">
        <Link href="/catalogo" className="text-sm text-sky-400">Catálogo</Link>
        <Link href="/carrito" className="text-sm text-sky-400">Carrito</Link>
      </nav>
    </header>
  );
}
