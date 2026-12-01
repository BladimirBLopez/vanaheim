import { z } from "zod";

export const CATEGORIAS = ["Portátiles", "Monitores", "Accesorios"];

const texto = z.preprocess((v) => (v == null ? "" : String(v).trim()), z.string());
const vacioNull = (v) => (v === "" || v == null ? null : v);
const numOpc = z.preprocess(vacioNull, z.coerce.number().min(0).nullable());
const intOpc = z.preprocess(vacioNull, z.coerce.number().int("Sin decimales").min(0).nullable());

export const productoSchema = z.object({
  name: z.string().trim().min(2, "Nombre muy corto"),
  category: z.enum(CATEGORIAS, "Categoría inválida"),
  brand: texto,
  ram: intOpc,
  cpu: texto,
  inches: numOpc,
  price: z.coerce.number().int("Precio sin decimales").min(0, "Precio inválido"),
  old_price: intOpc,
  stock: z.coerce.number().int().min(0, "Stock inválido"),
  img: texto,
  video: texto,
  warranty: texto,
  specs: texto,
});
