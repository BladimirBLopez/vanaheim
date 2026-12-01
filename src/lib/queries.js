import { sql } from "@/lib/db";

export const UMBRAL_STOCK = 3;

export const CLAVES_CONFIG = ["whatsapp", "direccion", "facebook", "instagram", "tiktok"];

export async function obtenerConfig() {
  const filas = await sql`SELECT clave, valor FROM config`;
  const c = Object.fromEntries(CLAVES_CONFIG.map((k) => [k, ""]));
  for (const f of filas) if (f.clave in c) c[f.clave] = f.valor;
  return c;
}

export async function guardarConfig(d) {
  for (const k of CLAVES_CONFIG) {
    await sql`INSERT INTO config (clave, valor) VALUES (${k}, ${d[k] ?? ""})
      ON CONFLICT (clave) DO UPDATE SET valor = EXCLUDED.valor`;
  }
  return obtenerConfig();
}

const ORDEN = {
  nuevos: "created_at DESC",
  precio_asc: "price::numeric ASC",
  precio_desc: "price::numeric DESC",
  vendidos: "sold DESC",
};

export async function listarProductos(f = {}) {
  const w = [];
  const p = [];
  const add = (cond, v) => {
    p.push(v);
    const n = p.length;
    w.push(cond.replaceAll("?", () => "$" + n));
  };
  if (f.categoria) add("category = ?", f.categoria);
  if (f.marca) add("brand = ?", f.marca);
  if (f.ram && !isNaN(f.ram)) add("ram = ?", Number(f.ram));
  if (f.cpu) add("cpu ILIKE ?", `%${f.cpu}%`);
  if (f.pulgadas && !isNaN(f.pulgadas)) add("inches = ?", Number(f.pulgadas));
  if (f.min && !isNaN(f.min)) add("price::numeric >= ?", Number(f.min));
  if (f.max && !isNaN(f.max)) add("price::numeric <= ?", Number(f.max));
  if (f.q) add("(name ILIKE ? OR brand ILIKE ?)", `%${f.q}%`);
  if (f.oferta) w.push("old_price IS NOT NULL AND old_price::numeric > price::numeric");
  const orden = ORDEN[f.orden] || ORDEN.nuevos;
  const where = w.length ? "WHERE " + w.join(" AND ") : "";
  return sql.query(`SELECT * FROM products ${where} ORDER BY ${orden} LIMIT 200`, p);
}

export async function obtenerProducto(id) {
  const r = await sql`SELECT * FROM products WHERE id = ${id}`;
  return r[0] || null;
}

export const productosPorIds = (ids) =>
  sql.query("SELECT * FROM products WHERE id::text = ANY($1)", [ids.map(String)]);

export async function opcionesFiltros() {
  const [m, r, i, x] = await Promise.all([
    sql`SELECT DISTINCT brand AS v FROM products WHERE brand IS NOT NULL ORDER BY 1`,
    sql`SELECT DISTINCT ram AS v FROM products WHERE ram IS NOT NULL ORDER BY ram`,
    sql`SELECT DISTINCT inches AS v FROM products WHERE inches IS NOT NULL ORDER BY inches`,
    sql`SELECT MIN(price) AS min, MAX(price) AS max FROM products`,
  ]);
  const lim = (a) => a.map((o) => o.v).filter((v) => v !== "");
  return { marcas: lim(m), rams: lim(r), pulgadas: lim(i).map(Number), min: x[0]?.min, max: x[0]?.max };
}

export const ofertas = (n = 8) => sql`
  SELECT * FROM products
  WHERE old_price IS NOT NULL AND old_price::numeric > price::numeric AND stock > 0
  ORDER BY (old_price::numeric - price::numeric) DESC LIMIT ${n}`;

export const masVendidos = (n = 8) =>
  sql`SELECT * FROM products WHERE stock > 0 ORDER BY sold DESC LIMIT ${n}`;

export const accesoriosSugeridos = (id, n = 4) => sql`
  SELECT * FROM products
  WHERE category = 'Accesorios' AND id::text <> ${String(id)} AND stock > 0
  ORDER BY sold DESC LIMIT ${n}`;

export const stockBajo = (u = UMBRAL_STOCK) =>
  sql`SELECT id, name, stock FROM products WHERE stock <= ${u} ORDER BY stock ASC, name`;

export async function crearProducto(d) {
  const r = await sql`
    INSERT INTO products (name, category, brand, ram, cpu, inches, price, old_price, stock, img, video, warranty, specs)
    VALUES (${d.name}, ${d.category}, ${d.brand}, ${d.ram}, ${d.cpu}, ${d.inches}, ${d.price}, ${d.old_price}, ${d.stock}, ${d.img}, ${d.video}, ${d.warranty}, ${d.specs})
    RETURNING *`;
  return r[0];
}

export async function actualizarProducto(id, d) {
  const r = await sql`
    UPDATE products SET name = ${d.name}, category = ${d.category}, brand = ${d.brand}, ram = ${d.ram},
      cpu = ${d.cpu}, inches = ${d.inches}, price = ${d.price}, old_price = ${d.old_price}, stock = ${d.stock},
      img = ${d.img}, video = ${d.video}, warranty = ${d.warranty}, specs = ${d.specs}
    WHERE id = ${id} RETURNING *`;
  return r[0] || null;
}

export async function borrarProducto(id) {
  const [, r] = await sql.transaction([
    sql`DELETE FROM reviews WHERE product_id = ${id}`,
    sql`DELETE FROM products WHERE id = ${id} RETURNING id`,
  ]);
  return r.length > 0;
}
