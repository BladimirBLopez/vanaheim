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

// Validación para registrar ventas
const ventaItemSchema = z.object({
  product_id: z.coerce.number().int().positive("Producto inválido"),
  quantity: z.coerce.number().int().positive("Cantidad inválida").max(1000),
});

const campoVenta = (max) =>
  z.preprocess(
    (v) => (v == null ? "" : String(v).trim()),
    z.string().max(max)
  );

export const ventaSchema = z.object({
  request_id: z.string().uuid("Identificador de solicitud inválido"),
  customer_name: campoVenta(120),
  customer_phone: campoVenta(30),
  items: z.array(ventaItemSchema).min(1).max(50),
}).superRefine((data, ctx) => {
  const ids = new Set();

  data.items.forEach((item, index) => {
    if (ids.has(item.product_id)) {
      ctx.addIssue({
        code: "custom",
        path: ["items", index, "product_id"],
        message: "No repitas un producto",
      });
    }
    ids.add(item.product_id);
  });
});


// Validación de movimientos de inventario.
export const movimientoInventarioSchema = z.object({
  product_id: z.coerce.number().int().positive("Producto inválido"),
  movement_type: z.enum([
    "purchase",
    "return",
    "damage",
    "adjustment",
  ]),
  quantity: z.coerce.number()
    .int("La cantidad debe ser entera")
    .positive("La cantidad debe ser mayor que cero")
    .max(100000, "Cantidad demasiado elevada"),
  adjustment_direction: z.enum([
    "increase",
    "decrease",
  ]).default("increase"),
  note: z.preprocess(
    (v) => v == null ? "" : String(v).trim(),
    z.string().max(300)
  ),
});

// Validación de promociones comerciales
const objetivoPromocionSchema = z.object({
  product_id: z.number().int().positive().nullable().optional(),
  category: z.string().trim().min(1).max(80).nullable().optional(),
});

const fechaPromocion = z.string()
  .regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/,
    "Fecha y hora inválidas"
  )
  .refine(
    (v) => !Number.isNaN(new Date(v).getTime()),
    "Fecha inválida"
  );

export const promocionSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.preprocess(
    (v) => v == null ? "" : String(v).trim(),
    z.string().max(500)
  ),
  discount_type: z.enum(["percentage", "fixed"]),
  discount_value: z.coerce.number().positive(),
  scope: z.enum(["all", "category", "product"]),
  starts_at: fechaPromocion,
  ends_at: fechaPromocion,
  is_active: z.boolean().default(true),
  priority: z.coerce.number().int().min(-10000).max(10000).default(0),
  targets: z.array(objetivoPromocionSchema).max(100).default([]),
}).superRefine((d, ctx) => {
  if (d.discount_type === "percentage" && d.discount_value > 100) {
    ctx.addIssue({
      code: "custom",
      path: ["discount_value"],
      message: "El descuento porcentual no puede superar el 100%",
    });
  }

  if (new Date(d.ends_at) <= new Date(d.starts_at)) {
    ctx.addIssue({
      code: "custom",
      path: ["ends_at"],
      message: "La fecha final debe ser posterior a la inicial",
    });
  }

  if (d.scope === "all" && d.targets.length !== 0) {
    ctx.addIssue({
      code: "custom",
      path: ["targets"],
      message: "Una promoción general no necesita objetivos",
    });
  }

  if (
    d.scope === "category" &&
    (
      d.targets.length === 0 ||
      d.targets.some((t) => !t.category || t.product_id != null)
    )
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["targets"],
      message: "Selecciona al menos una categoría válida",
    });
  }

  if (
    d.scope === "product" &&
    (
      d.targets.length === 0 ||
      d.targets.some((t) => !t.product_id || t.category != null)
    )
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["targets"],
      message: "Selecciona al menos un producto válido",
    });
  }

  const claves = d.targets.map((t) =>
    d.scope === "product"
      ? `p-${t.product_id}`
      : `c-${t.category}`
  );

  if (new Set(claves).size !== claves.length) {
    ctx.addIssue({
      code: "custom",
      path: ["targets"],
      message: "No repitas productos o categorías",
    });
  }
});
