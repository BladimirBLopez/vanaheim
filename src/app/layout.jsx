import "./globals.css";
import Cabecera from "@/components/Cabecera";
import Pie from "@/components/Pie";
import BotonWhatsApp from "@/components/BotonWhatsApp";
import MarcoTienda from "@/components/MarcoTienda";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Vanaheim Tech | Portátiles, monitores y accesorios en Bolivia",
  description: "Compra portátiles, monitores y accesorios con garantía. Explora nuestro catálogo y solicita tu compra por WhatsApp.",
  openGraph: {
    title: "Vanaheim Tech",
    description: "Portátiles, monitores y accesorios con garantía. Atención por WhatsApp.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <MarcoTienda cabecera={<Cabecera />} pie={<Pie />} flotante={<BotonWhatsApp />}>
          {children}
        </MarcoTienda>
      </body>
    </html>
  );
}
