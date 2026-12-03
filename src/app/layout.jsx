import "./globals.css";
import Pie from "@/components/Pie";
import NavegacionMovil from "@/components/NavegacionMovil";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Vanaheim Tech | Portátiles, monitores y accesorios en Bolivia",
  description: "Compra portátiles, monitores y accesorios con garantía. Cotiza por mayor y cierra tu compra por WhatsApp.",
  openGraph: {
    title: "Vanaheim Tech",
    description: "Portátiles, monitores y accesorios con garantía. Atención por WhatsApp.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}<Pie /><NavegacionMovil /></body>
    </html>
  );
}
