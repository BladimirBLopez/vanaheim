"use client";

import { usePathname } from "next/navigation";
import NavegacionMovil from "./NavegacionMovil";

export default function MarcoTienda({ children, cabecera, pie, flotante }) {
  const ruta = usePathname() || "/";

  if (ruta === "/admin" || ruta.startsWith("/admin/")) {
    return <>{children}</>;
  }

  return (
    <div className="vh-public-shell">
      {cabecera}
      {children}
      {pie}
      <NavegacionMovil />
      {flotante}
    </div>
  );
}
