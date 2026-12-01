import { z } from "zod";

export const CATEGORIAS = ["Portátiles", "Monitores", "Accesorios"];

const texto = z.preprocess((v) => (v == null ? "" : String(v).trim()), z.string());
const numOpc = z.preprocess(
  (v) => (v === "" || v == null ? null : v),
  z.coerce.number().min(0).nullable()
);

export const productoSchema = z.object({
  name: z.string().trim().min(2, "Nombre muy corto"),
  category: z.enum(CATEGORIAS, "Categoría inválida"),
  brand: texto,
  ram: texto,
  cpu: texto,
  inches: texto,
  price: z.coerce.number().min(0, "Precio inválido"),
  old_price: numOpc,
  stock: z.coerce.number().int().min(0, "Stock inválido"),
  img: texto,
  video: texto,
  warranty: texto,
  specs: texto,
});
